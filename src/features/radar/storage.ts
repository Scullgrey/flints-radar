import { createMMKV } from 'react-native-mmkv'

const storage = createMMKV({ id: 'flints-radar' })

export function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = storage.getString(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function saveJson(key: string, value: unknown) {
  try {
    storage.set(key, JSON.stringify(value))
  } catch {}
}