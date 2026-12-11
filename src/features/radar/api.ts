import type { Settings } from './store'

// Адрес нашего посредника. Он не секретный: ключ CoinGecko хранится только на сервере.
const API = 'https://flints-proxy.focusadv117.workers.dev/api/v3'

// Стартовый набор известных токенов Solana, чтобы колода не была пустой
const SEED_MINTS = [
  'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN', // JUP
  'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263', // BONK
  'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm', // WIF
  'jtojtomepa8beP8AuQc6eXt5FriJwfFMwQx2v2f9mCL', // JTO
  'HZ1JovNiVvGrGNiiYvEozEVgZ58xaU3RKwX8eACQBCt3', // PYTH
  '4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R', // RAY
  'orcaEKTdK7LKz57vaAYr9QeNsVEPfiu6QeMU1kektZE', // ORCA
  '6p6xgHyF7AeE6TZkSmFsko444wqoP15icUSqi2jfGiPN', // TRUMP
]

export type Token = {
  mint: string
  symbol: string
  name: string
  icon?: string
  price: number
  change1h: number
  change24h: number
  volume1h: number
  volume24h: number
  liquidity: number
  marketCap: number
  anomaly: number
  pairAddress: string
}

async function getJson(path: string) {
  const r = await fetch(API + path)
  if (!r.ok) throw new Error(`HTTP ${r.status}`)
  return r.json()
}

const num = (v: any) => {
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}

function poolToToken(pool: any, tokens: Record<string, any>): Token | null {
  const a = pool?.attributes
  if (!a) return null
  const baseId: string | undefined = pool.relationships?.base_token?.data?.id
  const tok = baseId ? tokens[baseId]?.attributes : undefined
  const mint: string | undefined = tok?.address ?? baseId?.replace('solana_', '')
  const price = num(a.base_token_price_usd)
  if (!mint || !price) return null
  const v1 = num(a.volume_usd?.h1)
  const v24 = num(a.volume_usd?.h24)
  const avgHour = v24 / 24
  const image: string | undefined = tok?.image_url
  const fallbackName = String(a.name ?? '?').split(' / ')[0]
  return {
    mint,
    symbol: tok?.symbol ?? fallbackName,
    name: tok?.name ?? fallbackName,
    icon: image && !image.includes('missing') ? image : undefined,
    price,
    change1h: num(a.price_change_percentage?.h1),
    change24h: num(a.price_change_percentage?.h24),
    volume1h: v1,
    volume24h: v24,
    liquidity: num(a.reserve_in_usd),
    marketCap: num(a.market_cap_usd) || num(a.fdv_usd),
    anomaly: avgHour > 0 ? v1 / avgHour : 0,
    pairAddress: a.address,
  }
}

function indexIncluded(included: any[] | undefined, type: string) {
  const map: Record<string, any> = {}
  for (const it of included ?? []) if (it.type === type) map[it.id] = it
  return map
}

// Ищем токены: самые торгуемые и трендовые пулы Solana по данным CoinGecko
export async function discoverMints(): Promise<string[]> {
  const paths = [
    '/onchain/networks/solana/pools?page=1&sort=h24_volume_usd_desc&include=base_token',
    '/onchain/networks/solana/pools?page=2&sort=h24_volume_usd_desc&include=base_token',
    '/onchain/networks/solana/trending_pools?include=base_token&duration=1h',
  ]
  const res = await Promise.allSettled(paths.map(getJson))
  const set = new Set<string>(SEED_MINTS)
  for (const r of res) {
    if (r.status !== 'fulfilled') continue
    const tokens = indexIncluded(r.value?.included, 'token')
    for (const pool of r.value?.data ?? []) {
      const t = poolToToken(pool, tokens)
      if (t) set.add(t.mint)
    }
  }
  return [...set].slice(0, 60)
}

// Данные по списку токенов: цена, объём, изменение, капитализация
export async function fetchTokens(mints: string[]): Promise<Token[]> {
  if (mints.length === 0) return []
  const chunks: string[][] = []
  for (let i = 0; i < mints.length; i += 30) chunks.push(mints.slice(i, i + 30))
  const results = await Promise.all(
    chunks.map((c) =>
      getJson(`/onchain/networks/solana/tokens/multi/${c.join(',')}?include=top_pools`).catch(() => null),
    ),
  )
  const out: Token[] = []
  for (const r of results) {
    if (!r) continue
    const pools = indexIncluded(r.included, 'pool')
    for (const tk of r.data ?? []) {
      const poolId: string | undefined = tk.relationships?.top_pools?.data?.[0]?.id
      const pool = poolId ? pools[poolId] : undefined
      if (!pool) continue
      const a = tk.attributes ?? {}
      const t = poolToToken(
        { ...pool, relationships: { base_token: { data: { id: tk.id } } } },
        { [tk.id]: tk },
      )
      if (!t) continue
      t.symbol = a.symbol ?? t.symbol
      t.name = a.name ?? t.name
      t.mint = a.address ?? t.mint
      const img: string | undefined = a.image_url
      t.icon = img && !img.includes('missing') ? img : t.icon
      out.push(t)
    }
  }
  return out
}

const WSOL = 'So11111111111111111111111111111111111111112'

const isStable = (t: Token) => t.price > 0.97 && t.price < 1.03 && Math.abs(t.change24h) < 2

export function selectRadar(tokens: Token[], s: Settings): Token[] {
  const clean = tokens.filter((t) => t.mint !== WSOL && !isStable(t))
  const strict = clean
    .filter((t) => t.volume24h >= s.minVolume && t.liquidity >= s.minVolume && t.anomaly >= s.anomaly)
    .sort((a, b) => b.anomaly - a.anomaly)
    .slice(0, s.maxCards)
  if (strict.length > 0) return strict

  // Запасной вариант: если сильных аномалий нет, показываем самые «горячие» токены
  return clean
    .filter((t) => t.volume24h >= 100_000 && t.liquidity >= 100_000)
    .sort((a, b) => b.anomaly - a.anomaly)
    .slice(0, s.maxCards)
}

// 24h min/max из часовых свечей CoinGecko
export async function fetchRange(pair: string): Promise<{ min: number; max: number } | null> {
  if (!pair) return null
  try {
    const j = await getJson(`/onchain/networks/solana/pools/${pair}/ohlcv/hour?aggregate=1&limit=24`)
    const list = j?.data?.attributes?.ohlcv_list as number[][] | undefined
    if (!list?.length) return null
    return {
      min: Math.min(...list.map((c) => c[3])),
      max: Math.max(...list.map((c) => c[2])),
    }
  } catch {
    return null
  }
}