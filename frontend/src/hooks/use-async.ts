import { useCallback, useEffect, useState } from 'react'

export type AsyncState<T> =
  | { status: 'loading' }
  | { status: 'error'; retry: () => void }
  | { status: 'ready'; data: T }

/** Loads data on mount. `load` must be a stable function reference. */
export function useAsync<T>(load: () => Promise<T>): AsyncState<T> {
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<{ status: 'loading' | 'error' } | { status: 'ready'; data: T }>({
    status: 'loading',
  })
  const retry = useCallback(() => {
    setState({ status: 'loading' })
    setAttempt((n) => n + 1)
  }, [])

  useEffect(() => {
    let active = true
    load().then(
      (data) => active && setState({ status: 'ready', data }),
      () => active && setState({ status: 'error' }),
    )
    return () => {
      active = false
    }
  }, [load, attempt])

  return state.status === 'ready' ? state : state.status === 'error' ? { status: 'error', retry } : { status: 'loading' }
}
