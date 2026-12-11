import { useQuery } from '@tanstack/react-query'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { useState } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native'

import { C } from '@/features/radar/theme'

export default function WalletScreen() {
  const { account, chain, client, connect, disconnect } = useMobileWallet()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const balance = useQuery({
    enabled: !!account,
    queryFn: async () => {
      const res = await client.rpc.getBalance(account!.address).send()
      return Number(res.value) / 1e9
    },
    queryKey: ['balance', chain, account?.address],
  })

  async function onPress() {
    setBusy(true)
    setError('')
    try {
      if (account) await disconnect()
      else await connect()
    } catch (e) {
      setError('Подключение отменено или не удалось')
      console.error(e)
    } finally {
      setBusy(false)
    }
  }

  const addr = account ? `${account.address.slice(0, 4)}…${account.address.slice(-4)}` : ''

  return (
    <View style={s.root}>
      <Text style={s.title}>Wallet</Text>

      {account ? (
        <View style={s.card}>
          <Text style={s.label}>Адрес</Text>
          <Text style={s.value}>{addr}</Text>
          <Text style={s.label}>Сеть</Text>
          <Text style={s.value}>{String(chain)}</Text>
          <Text style={s.label}>Баланс</Text>
          {balance.isLoading ? (
            <ActivityIndicator color={C.cyan} />
          ) : (
            <Text style={s.value}>{balance.data !== undefined ? `${balance.data.toFixed(4)} SOL` : '—'}</Text>
          )}
        </View>
      ) : (
        <Text style={s.hint}>Подключи кошелёк, чтобы свапать токены через Jupiter.</Text>
      )}

      <Pressable disabled={busy} onPress={onPress} style={s.btn}>
        {busy ? <ActivityIndicator color={C.bg} /> : <Text style={s.btnText}>{account ? 'Отключить' : 'Подключить кошелёк'}</Text>}
      </Pressable>

      {error ? <Text style={s.error}>{error}</Text> : null}
    </View>
  )
}

const s = StyleSheet.create({
  btn: { alignItems: 'center', backgroundColor: C.cyan, borderRadius: 12, marginTop: 20, padding: 16 },
  btnText: { color: C.bg, fontSize: 16, fontWeight: '700' },
  card: { borderColor: C.cyan, borderRadius: 12, borderWidth: 1, gap: 4, padding: 16 },
  error: { color: '#FF6B6B', marginTop: 12 },
  hint: { color: C.muted, fontSize: 15 },
  label: { color: C.muted, fontSize: 13, marginTop: 8 },
  root: { backgroundColor: C.bg, flex: 1, padding: 20, paddingTop: 60 },
  title: { color: '#FFFFFF', fontSize: 26, fontWeight: '800', marginBottom: 20 },
  value: { color: '#FFFFFF', fontSize: 18, fontWeight: '600' },
})