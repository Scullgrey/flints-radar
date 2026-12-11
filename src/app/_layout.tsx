import '../global.css'

import Ionicons from '@expo/vector-icons/Ionicons'
import { useStore } from '@nanostores/react'
import { Tabs } from 'expo-router/js-tabs'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { AppProviders } from '@/features/core/data-access/app-providers'
import { FiltersSheet } from '@/features/radar/filters-sheet'
import { $radarCount, $saved } from '@/features/radar/store'
import { C } from '@/features/radar/theme'

export default function Layout() {
  return (
    <AppProviders>
      <AppTabs />
      <FiltersSheet />
    </AppProviders>
  )
}

function AppTabs() {
  const radarCount = useStore($radarCount)
  const savedCount = useStore($saved).length
  const insets = useSafeAreaInsets()

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: C.bg },
        tabBarActiveTintColor: C.cyan,
        tabBarActiveBackgroundColor: '#0E2A3A',
        tabBarHideOnKeyboard: true,
        tabBarInactiveTintColor: C.muted,
        tabBarLabelStyle: { fontSize: 14, fontWeight: '700' },
        tabBarStyle: {
          backgroundColor: C.bg,
          borderTopColor: C.cyan,
          borderTopWidth: 1,
          height: 68 + insets.bottom,
          paddingBottom: insets.bottom,
        },
      }}
    >
      <Tabs.Screen
        name="(wallet)/index"
        options={{
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons color={color as string} name={focused ? 'radio' : 'radio-outline'} size={size + 2} />
          ),
          title: `Radar (${radarCount})`,
        }}
      />
      <Tabs.Screen
        name="(wallet)/saved"
        options={{
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons color={color as string} name={focused ? 'bookmark' : 'bookmark-outline'} size={size + 2} />
          ),
          title: `Saved (${savedCount})`,
        }}
      />
      <Tabs.Screen
        name="(wallet)/wallet"
        options={{
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons color={color as string} name={focused ? 'wallet' : 'wallet-outline'} size={size + 2} />
          ),
          title: 'Wallet',
        }}
      />
    </Tabs>
  )
}