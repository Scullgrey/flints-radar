import { useStore } from '@nanostores/react'
import { useEffect, useMemo, useState } from 'react'
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native'

import { selectRadar } from '@/features/radar/api'
import { useRadarData } from '@/features/radar/hooks'
import { $radarCount, $saved, $settings, saveToken } from '@/features/radar/store'
import { C } from '@/features/radar/theme'
import { TokenCard } from '@/features/radar/token-card'
import { ActionButton, Header } from '@/features/radar/ui'

function ago(ts: number | null) {
  if (!ts) return '—'
  const m = Math.floor((Date.now() - ts) / 60000)
  return m < 1 ? 'just now' : `${m} min ago`
}

export default function RadarScreen() {
  const { tokens, loading, error, updatedAt, reload } = useRadarData()
  const settings = useStore($settings)
  const saved = useStore($saved)
  const [skipped, setSkipped] = useState<string[]>([])
  const [, tick] = useState(0)

  useEffect(() => {
    const id = setInterval(() => tick((n) => n + 1), 30_000)
    return () => clearInterval(id)
  }, [])

  const deck = useMemo(
    () =>
      selectRadar(tokens, settings).filter(
        (t) => !skipped.includes(t.mint) && !saved.some((x) => x.mint === t.mint),
      ),
    [tokens, settings, skipped, saved],
  )

  useEffect(() => {
    $radarCount.set(deck.length)
  }, [deck.length])

  const top = deck[0]

  return (
    <View style={s.root}>
      <Header />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={s.content}
        refreshControl={<RefreshControl refreshing={loading && !!top} onRefresh={reload} tintColor={C.cyan} />}
      >
        <Text style={s.sub}>
          Updated: {ago(updatedAt)} · Card {top ? 1 : 0} of {deck.length}
        </Text>

        {loading && !top && <ActivityIndicator color={C.cyan} size="large" style={{ marginTop: 60 }} />}
        {error && !top && <Text style={s.empty}>Network error: {error}{'\n'}Pull to retry.</Text>}
        {!loading && !error && !top && (
          <View>
            <Text style={s.empty}>
              No tokens match your filters right now. Lower the anomaly threshold or minimum volume in
              settings.
            </Text>
            {skipped.length > 0 && (
              <View style={{ marginTop: 16, flexDirection: 'row' }}>
                <ActionButton label="Show skipped" icon="refresh" onPress={() => setSkipped([])} />
              </View>
            )}
          </View>
        )}

        {top && <TokenCard token={top} />}
      </ScrollView>
            {top && <Text style={s.source}>Data by CoinGecko</Text>}

      {top && (
        <View style={s.actions}>
          <ActionButton
            label="Skip"
            icon="arrow-back-outline"
            onPress={() => setSkipped((p) => [...p, top.mint])}
          />
          <ActionButton
            label="Save"
            icon="bookmark-outline"
            onPress={() =>
              saveToken({
                mint: top.mint,
                symbol: top.symbol,
                name: top.name,
                icon: top.icon,
                savedPrice: top.price,
                savedAt: Date.now(),
              })
            }
          />
        </View>
      )}
    </View>
  )
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  content: { padding: 16, paddingBottom: 16 },
  sub: { color: C.muted, textAlign: 'center', marginBottom: 14, fontSize: 15 },
  actions: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
    backgroundColor: C.bg,
  },
  empty: { color: C.muted, textAlign: 'center', marginTop: 50, fontSize: 16, lineHeight: 24 },
    source: { color: C.muted, fontSize: 12, textAlign: 'center', paddingTop: 8 },
})