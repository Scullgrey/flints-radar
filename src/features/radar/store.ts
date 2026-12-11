import { atom } from 'nanostores'

import { loadJson, saveJson } from './storage'

export type Settings = {
  anomaly: number
  minVolume: number
  maxCards: number
  pushExtreme: boolean
}

export const DEFAULT_SETTINGS: Settings = {
  anomaly: 2,
  minVolume: 5_000_00,
  maxCards: 10,
  pushExtreme: true,
}

export type SavedToken = {
  mint: string
  symbol: string
  name: string
  icon?: string
  savedPrice: number
  savedAt: number
}

export const $settings = atom<Settings>({ ...DEFAULT_SETTINGS, ...loadJson<Partial<Settings>>('settings', {}) })
export const $saved = atom<SavedToken[]>(loadJson<SavedToken[]>('saved', []))
export const $filtersOpen = atom(false)
export const $radarCount = atom(0)

export function setSettings(s: Settings) {
  $settings.set(s)
  saveJson('settings', s)
}

export function saveToken(t: SavedToken) {
  if ($saved.get().some((x) => x.mint === t.mint)) return
  const next = [t, ...$saved.get()]
  $saved.set(next)
  saveJson('saved', next)
}

export function removeToken(mint: string) {
  const next = $saved.get().filter((x) => x.mint !== mint)
  $saved.set(next)
  saveJson('saved', next)
}