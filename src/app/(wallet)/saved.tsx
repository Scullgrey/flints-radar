import { useStore } from '@nanostores/react'
import { useMemo, useState } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'

import type { Token } from '@/features/radar/api'
import { useQuotes } from '@/features/radar/hooks'
import { $saved, removeToken } from '@/features/radar/store'
import { C } from '@/features/radar/theme'
import { TokenCard } from '@/features/radar/token-card'
import { ActionButton, Header } from '@/features/radar/ui'

export default function SavedScreen() {
  const saved = useStore($saved)
  const [index, setIndex] = useState(0)
  const mints = useMemo(() => saved.map((x) => x.mint), [saved])
  const quotes = useQuotes(mints)

  const i = saved.length ? index % saved.length : 0
  const item = saved[i]
  const live = item ? quotes[item.mint] : undefined

  // Пока котировка не загрузилась, показываем карточку по цене сохранения
  const token: Token | undefined = item
    ? (live ?? {
        mint: item.mint,
        symbol: item.symbol,
        name: item.name,
        icon: item.icon,
        price: item.savedPrice,
        change1h: 0,
        change24h: 0,
        volume1h: 0,
        volume24h: 0,
        liquidity: 0,
        marketCap: 0,
        anomaly: 0,
        pairAddress: '',
      })
    : undefined

  return (
    <View style={s.root}>
      <Header />
      <ScrollView contentContainerStyle={s.content}>
        <Text style={s.sub}>
          Saved Tokens · Card {saved.length ? i + 1 : 0} of {saved.length}
        </Text>

        {!item || !token ? (
          <Text style={s.empty}>Nothing saved yet. Tap Save on a Radar card.</Text>
        ) : (
          <>
            <TokenCard token={token} saved={item} />
            <View style={s.actions}>
              <ActionButton
                label="Remove"
                icon="trash-outline"
                danger
                onPress={() => {
                  removeToken(item.mint)
                  setIndex(0)
                }}
              />
              <ActionButton
                label="Next Card"
                icon="arrow-forward-outline"
                disabled={saved.length < 2}
                onPress={() => setIndex(i + 1)}
              />
            </View>
          </>
        )}
      </ScrollView>
    </View>
  )
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  content: { padding: 16, paddingBottom: 32 },
  sub: { color: C.muted, textAlign: 'center', marginBottom: 14, fontSize: 15 },
  actions: { flexDirection: 'row', gap: 12, marginTop: 18 },
  empty: { color: C.muted, textAlign: 'center', marginTop: 60, fontSize: 16 },
})