import { Ionicons } from '@expo/vector-icons'
import { Image, Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { $filtersOpen } from './store'
import { C } from './theme'

export function Header() {
  const insets = useSafeAreaInsets()
  return (
    <View style={[s.header, { paddingTop: insets.top + 10 }]}>
      <View style={s.logo}>
               <Image
          source={require('../../../assets/images/logo.png')}
          style={{ width: '100%', height: '100%', borderRadius: 999 }}
          resizeMode="cover"
        />
      </View>
      <Text style={s.title}>FLINT'S RADAR</Text>
      <View style={s.badge}>
        <Text style={s.badgeText}>SOLANA</Text>
      </View>
      <View style={{ flex: 1 }} />
      <Pressable onPress={() => $filtersOpen.set(true)} hitSlop={12}>
        <Ionicons name="settings-outline" size={26} color={C.muted} />
      </Pressable>
    </View>
  )
}

export function ActionButton({
  label,
  icon,
  onPress,
  disabled,
  danger,
}: {
  label: string
  icon: keyof typeof Ionicons.glyphMap
  onPress: () => void
  disabled?: boolean
  danger?: boolean
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[s.action, disabled && { opacity: 0.4 }]}
    >
      <Ionicons name={icon} size={20} color={danger ? C.red : C.muted} />
      <Text style={s.actionText}>{label}</Text>
    </Pressable>
  )
}

const s = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: C.line,
    backgroundColor: C.bg,
  },
  logo: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: C.cyan,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.panel,
  },
  title: { color: C.text, fontSize: 20, fontWeight: '800' },
  badge: {
    borderWidth: 1,
    borderColor: C.cyan,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: { color: C.cyan, fontSize: 12, fontWeight: '700' },
  action: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.panel,
  },
  actionText: { color: C.text, fontSize: 16, fontWeight: '600' },
})