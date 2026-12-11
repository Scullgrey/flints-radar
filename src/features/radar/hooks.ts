import { useCallback, useEffect, useState } from 'react'

import { discoverMints, fetchRange, fetchTokens, type Token } from './api'

export function useRadarData() {
  const [tokens, setTokens] = useState<Token[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [updatedAt, setUpdatedAt] = useState<number | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const mints = await discoverMints()
      setTokens(await fetchTokens(mints))
      setUpdatedAt(Date.now())
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Network error')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
    const id = setInterval(load, 120_000)
    return () => clearInterval(id)
  }, [load])

  return { tokens, loading, error, updatedAt, reload: load }
}

export function useQuotes(mints: string[]) {
  const [quotes, setQuotes] = useState<Record<string, Token>>({})
  const key = mints.join(',')

  useEffect(() => {
    if (!key) {
      setQuotes({})
      return
    }
    let alive = true
    const run = async () => {
      try {
        const t = await fetchTokens(key.split(','))
        if (alive) setQuotes(Object.fromEntries(t.map((x) => [x.mint, x])))
      } catch {}
    }
    run()
    const id = setInterval(run, 60_000)
    return () => {
      alive = false
      clearInterval(id)
    }
  }, [key])

  return quotes
}

export function useRange(token: Token) {
  const [range, setRange] = useState<{ min: number; max: number } | null>(null)

  useEffect(() => {
    let alive = true
    setRange(null)
    fetchRange(token.pairAddress).then((r) => alive && setRange(r))
    return () => {
      alive = false
    }
  }, [token.pairAddress])

  const base = range ?? { min: token.price * 0.95, max: token.price * 1.05 }
  return {
    min: Math.min(base.min, token.price),
    max: Math.max(base.max, token.price),
  }
}