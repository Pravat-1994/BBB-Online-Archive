import { useCallback, useEffect, useRef, useState } from 'react'
import { useDemoStore } from '../stores/demoStore'

export interface AsyncState<T> {
  data: T | undefined
  error: Error | undefined
  loading: boolean
  reload: () => void
}

/**
 * Runs an async loader whenever `deps` change and ignores stale responses.
 * Keeps the previous data while reloading so lists don't flash empty.
 */
export function useAsync<T>(loader: () => Promise<T>, deps: unknown[]): AsyncState<T> {
  const [data, setData] = useState<T>()
  const [error, setError] = useState<Error>()
  const [loading, setLoading] = useState(true)
  const [tick, setTick] = useState(0)
  // Reload when the Demo controls "Data" switch changes (no effect in production).
  const dataState = useDemoStore((s) => s.dataState)
  const seq = useRef(0)
  const loaderRef = useRef(loader)
  useEffect(() => {
    loaderRef.current = loader
  })

  useEffect(() => {
    const id = ++seq.current
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reflect the start of a load
    setLoading(true)
    setError(undefined)
    loaderRef.current().then(
      (d) => {
        if (id !== seq.current) return
        setData(d)
        setLoading(false)
      },
      (e: unknown) => {
        if (id !== seq.current) return
        setError(e instanceof Error ? e : new Error(String(e)))
        setLoading(false)
      },
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick, dataState])

  const reload = useCallback(() => setTick((t) => t + 1), [])
  return { data, error, loading, reload }
}
