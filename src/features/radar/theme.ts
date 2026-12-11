export const C = {
  bg: '#0B1220',
  card: '#101A2C',
  cardBorder: '#1E3A5F',
  panel: '#14213A',
  line: '#22314D',
  cyan: '#22D3EE',
  amber: '#F59E0B',
  green: '#34D399',
  greenBg: '#0F3A2E',
  red: '#F87171',
  text: '#F1F5F9',
  muted: '#94A3B8',
}

export const usd = (n: number) =>
  n >= 1e9
    ? `$${(n / 1e9).toFixed(2)}B`
    : n >= 1e6
      ? `$${(n / 1e6).toFixed(1)}M`
      : n >= 1e3
        ? `$${(n / 1e3).toFixed(1)}K`
        : `$${n.toFixed(2)}`

export const price = (n: number) =>
  n >= 1 ? `$${n.toFixed(2)}` : n >= 0.01 ? `$${n.toFixed(4)}` : `$${n.toPrecision(3)}`

export const pct = (n: number) => `${n >= 0 ? '+' : ''}${n.toFixed(1)}%`