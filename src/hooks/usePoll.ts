import { useCallback, useEffect, useRef, useState } from 'react'

export function usePoll<T>(
  loader: (signal: AbortSignal) => Promise<T>,
  intervalMs?: number,
) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const alive = useRef(true)
  const loaderRef = useRef(loader)
  loaderRef.current = loader

  const load = useCallback(async (background: boolean) => {
    const ctrl = new AbortController()
    if (!background) setLoading(true)
    try {
      const result = await loaderRef.current(ctrl.signal)
      if (!alive.current) return
      setData(result)
      setError(null)
    } catch (err) {
      if (!alive.current) return
      if ((err as Error).name === 'AbortError') return
      setError(err instanceof Error ? err.message : 'Ошибка')
    } finally {
      if (alive.current && !background) setLoading(false)
    }
  }, [])

  useEffect(() => {
    alive.current = true
    void load(false)
    return () => {
      alive.current = false
    }
  }, [load])

  useEffect(() => {
    if (!intervalMs) return

    const tick = () => {
      if (document.visibilityState !== 'visible') return
      void load(true)
    }

    const id = window.setInterval(tick, intervalMs)
    const onVis = () => {
      if (document.visibilityState === 'visible') void load(true)
    }
    document.addEventListener('visibilitychange', onVis)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [intervalMs, load])

  return {
    data,
    error,
    loading,
    reload: () => load(false),
    setData,
  }
}
