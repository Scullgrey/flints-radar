import { Ionicons } from '@expo/vector-icons'
import { Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native'

import type { Token } from './api'
import { useRange } from './hooks'
import type { SavedToken } from './store'
import { C, pct, price, usd } from './theme'

function Change({ label, value }: { label: string; value: number }) {
  const up = value >= 0
  return (
    <View style={[s.pill, { backgroundColor: up ? C.greenBg : '#3A1620' }]}>
      <Text style={{ color: up ? C.green : C.red, fontWeight: '700', fontSize: 13 }}>
        {up ? '▲' : '▼'} {pct(value)} ({label})
      </Text>
    </View>
  )
}

export function TokenCard({ token, saved }: { token: Token; saved?: SavedToken }) {
  const { min, max } = useRange(token)
  const pos = max > min ? Math.min(1, Math.max(0, (token.price - min) / (max - min))) : 0.5
  const sinceSaved = saved ? ((token.price - saved.savedPrice) / saved.savedPrice) * 100 : 0
  const glow = saved ? C.cyan : C.amber
    const avg = `${token.anomaly.toFixed(1)}x ${token.anomaly >= 1 ? 'above' : 'of'} average`
  const title = token.anomaly >= 2 ? 'VOLUME ANOMALY' : 'ACTIVE VOLUME'

  return (
    <View>
      <View style={[s.stack, { marginHorizontal: 28, opacity: 0.35 }]} />
      <View style={[s.stack, { marginHorizontal: 14, opacity: 0.6, marginTop: -2 }]} />
      <View
        style={[
          s.card,
          { borderColor: saved ? C.cyan : '#7A5A2A', shadowColor: glow },
        ]}
      >
        <View style={s.row}>
          {token.icon ? (
            <Image source={{ uri: token.icon }} style={s.icon} />
          ) : (
            <View style={[s.icon, { backgroundColor: C.panel }]} />
          )}
          <View style={{ flex: 1 }}>
            <Text style={s.name} numberOfLines={1}>
              {token.name.toUpperCase()} <Text style={{ color: C.muted }}>({token.symbol})</Text>
            </Text>
            <Text style={s.price}>{price(token.price)}</Text>
          </View>
        </View>

        <View style={[s.row, { flexWrap: 'wrap', marginTop: 10 }]}>
          <Change label="1h" value={token.change1h} />
          <Change label="24h" value={token.change24h} />
        </View>

        {saved ? (
          <>
            <View style={[s.banner, { borderColor: C.cyan, backgroundColor: '#0E2A3A' }]}>
              <Ionicons name="bookmark" size={16} color={C.cyan} />
              <Text style={{ color: C.cyan, fontWeight: '800', fontSize: 14, flex: 1 }}>
                SAVED AT {price(saved.savedPrice)} ({sinceSaved >= 0 ? '▲' : '▼'} {pct(sinceSaved)} SINCE SAVED)
              </Text>
            </View>
            <View style={[s.row, { marginTop: 10, gap: 6 }]}>
              <Ionicons name="flash" size={14} color={C.muted} />
              <Text style={{ color: C.muted, fontSize: 14 }}>Volume Anomaly: {avg}</Text>
            </View>
          </>
        ) : (
          <View style={[s.banner, { borderColor: C.amber, backgroundColor: '#2A2010' }]}>
            <Ionicons name="flash-outline" size={20} color={C.amber} />
            <Text style={{ color: C.amber, fontWeight: '800', fontSize: 15, flex: 1 }}>
              {title}: {avg}
            </Text>
          </View>
        )}

        <Text style={s.label}>
          1h Volume: <Text style={s.value}>{usd(token.volume1h)}</Text> ({avg})
        </Text>

        <View style={s.hr} />
        <Text style={s.label}>24h Range:</Text>
        <View style={s.rangeRow}>
          <Text style={s.label}>
            Min <Text style={s.value}>{price(min)}</Text>
          </Text>
          <View style={s.track}>
            <View style={[s.fill, { width: `${pos * 100}%` }]} />
            <View style={[s.dot, { left: `${pos * 100}%` }]} />
          </View>
          <Text style={s.label}>
            Max <Text style={s.value}>{price(max)}</Text>
          </Text>
        </View>
        <View style={s.hr} />

        <View style={[s.row, { justifyContent: 'space-between' }]}>
          <Text style={s.label}>
            24h Volume: <Text style={s.value}>{usd(token.volume24h)}</Text>
          </Text>
          <View style={s.vline} />
          <Text style={s.label}>
            Market Cap: <Text style={s.value}>{usd(token.marketCap)}</Text>
          </Text>
        </View>

        <Pressable
          style={s.swap}
                    onPress={() => Linking.openURL(`https://jup.ag/swap?sell=So11111111111111111111111111111111111111112&buy=${token.mint}`)}
        >
          <Ionicons name="repeat" size={22} color={C.text} />
          <Text style={s.swapText}>Swap on Jupiter</Text>
        </Pressable>
                {saved ? <Text style={s.source}>Data by CoinGecko</Text> : null}
      </View>
    </View>
  )
}

const s = StyleSheet.create({
  stack: {
    height: 12,
    backgroundColor: C.card,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: C.cardBorder,
  },
  card: {
    backgroundColor: C.card,
    borderRadius: 22,
    borderWidth: 1.5,
    padding: 18,
    shadowOpacity: 0.55,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 0 },
    elevation: 14,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  icon: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: C.panel,
    borderWidth: 1,
    borderColor: C.line,
  },
  name: { color: C.text, fontSize: 21, fontWeight: '800' },
  price: { color: C.text, fontSize: 28, fontWeight: '800', marginTop: 2 },
  pill: { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6 },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    marginTop: 14,
  },
  label: { color: C.muted, fontSize: 14, marginTop: 8 },
  value: { color: C.text, fontWeight: '700' },
  hr: { height: 1, backgroundColor: C.line, marginTop: 12 },
  rangeRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  track: { flex: 1, height: 6, borderRadius: 3, backgroundColor: C.line, justifyContent: 'center', marginTop: 8 },
  fill: { height: 6, borderRadius: 3, backgroundColor: C.cyan },
  dot: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    marginLeft: -8,
    backgroundColor: C.amber,
    shadowColor: C.amber,
    shadowOpacity: 0.9,
    shadowRadius: 6,
    elevation: 6,
  },
  vline: { width: 1, height: 18, backgroundColor: C.line, marginTop: 8 },
  swap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    height: 54,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: C.cyan,
    borderRightColor: C.amber,
    backgroundColor: '#12304A',
    marginTop: 16,
  },
  swapText: { color: C.text, fontSize: 18, fontWeight: '700' },
    source: { color: C.muted, fontSize: 12, textAlign: 'center', marginTop: 10 },
})