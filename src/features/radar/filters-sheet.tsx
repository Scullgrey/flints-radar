import { Ionicons } from '@expo/vector-icons'
import { useStore } from '@nanostores/react'
import { useEffect, useState } from 'react'
import { Modal, Pressable, StyleSheet, Switch, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { $filtersOpen, $settings, DEFAULT_SETTINGS, setSettings, type Settings } from './store'
import { C } from './theme'

function Group<T extends number>({
  title,
  hint,
  options,
  value,
  onChange,
}: {
  title: string
  hint: string
  options: { v: T; label: string }[]
  value: T
  onChange: (v: T) => void
}) {
  return (
    <View style={{ marginTop: 18 }}>
      <Text style={s.title}>{title}</Text>
      <Text style={s.hint}>{hint}</Text>
      <View style={s.chips}>
        {options.map((o) => {
          const on = o.v === value
          return (
            <Pressable key={o.v} onPress={() => onChange(o.v)} style={[s.chip, on && s.chipOn]}>
              {on && <Ionicons name="checkmark" size={16} color={C.cyan} />}
              <Text style={{ color: C.text, fontWeight: '600' }}>{o.label}</Text>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}

export function FiltersSheet() {
  const open = useStore($filtersOpen)
  const current = useStore($settings)
  const [draft, setDraft] = useState<Settings>(current)
  const insets = useSafeAreaInsets()

  useEffect(() => {
    if (open) setDraft(current)
  }, [open, current])

  const close = () => $filtersOpen.set(false)

  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={close}>
      <Pressable style={s.backdrop} onPress={close} />
      <View style={[s.sheet, { paddingBottom: insets.bottom + 16 }]}>
        <View style={s.handle} />
        <View style={s.head}>
          <Ionicons name="settings-outline" size={24} color={C.muted} />
          <Text style={s.headText}>FILTERS & SETTINGS</Text>
          <Pressable onPress={close} style={s.close}>
            <Ionicons name="close" size={22} color={C.muted} />
          </Pressable>
        </View>

        <Group
          title="VOLUME ANOMALY THRESHOLD"
          hint="Only show tokens with volume surge above average"
          value={draft.anomaly}
          onChange={(v) => setDraft({ ...draft, anomaly: v })}
          options={[
                        { v: 1.5, label: '1.5x' },
            { v: 2, label: '2x' },
            { v: 3, label: '3x (Default)' },
            { v: 5, label: '5x' },
            { v: 10, label: '10x' },
          ]}
        />
        <Group
          title="MINIMUM 24H VOLUME & LIQUIDITY"
          hint="Filter out low-liquidity and newly created pools"
          value={draft.minVolume}
          onChange={(v) => setDraft({ ...draft, minVolume: v })}
          options={[
            { v: 100_000, label: '>$100K' },
{ v: 500_000, label: '>$500K' },
{ v: 1_000_000, label: '>$1M' },
            { v: 5_000_000, label: '>$5M (Recommended)' },
            { v: 20_000_000, label: '>$20M' },
          ]}
        />
        <Group
          title="MAX CARDS IN DECK"
          hint="Limit cards per session to keep lists focused"
          value={draft.maxCards}
          onChange={(v) => setDraft({ ...draft, maxCards: v })}
          options={[
            { v: 5, label: '5 cards' },
            { v: 10, label: '10 cards (Default)' },
            { v: 20, label: '20 cards' },
          ]}
        />

        <Text style={[s.title, { marginTop: 18 }]}>NOTIFICATIONS</Text>
        <View style={s.switchRow}>
          <Text style={{ color: C.muted, flex: 1 }}>Push alerts for extreme surges (&gt;10x)</Text>
          <Switch
            value={draft.pushExtreme}
            onValueChange={(v) => setDraft({ ...draft, pushExtreme: v })}
            trackColor={{ true: C.cyan, false: C.line }}
          />
        </View>

        <Pressable
          style={s.apply}
          onPress={() => {
            setSettings(draft)
            close()
          }}
        >
          <Text style={s.applyText}>Apply & Update Radar</Text>
        </Pressable>
        <Pressable onPress={() => setDraft(DEFAULT_SETTINGS)}>
          <Text style={s.reset}>Reset to Defaults</Text>
        </Pressable>
      </View>
    </Modal>
  )
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' },
  sheet: {
    backgroundColor: C.bg,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderColor: C.line,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  handle: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: C.line },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 16 },
  headText: { color: C.text, fontSize: 22, fontWeight: '800', flex: 1 },
  close: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { color: C.text, fontSize: 16, fontWeight: '800' },
  hint: { color: C.muted, marginTop: 2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.panel,
  },
  chipOn: { borderColor: C.cyan, backgroundColor: '#12304A' },
  switchRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  apply: {
    height: 56,
    borderRadius: 16,
    backgroundColor: C.cyan,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
  },
  applyText: { color: '#06202B', fontSize: 18, fontWeight: '800' },
  reset: { color: C.muted, textAlign: 'center', marginTop: 14, fontSize: 16 },
})