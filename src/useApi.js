import { useCallback, useEffect, useState } from 'react'

// Loads data with `load(key, signal)` and reloads whenever `key` changes.
// The previous data stays visible while the next request is running.
export default function useApi(load, key) {
  const [state, setState] = useState({ data: null, error: null, loading: true })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setState((s) => ({ ...s, error: null, loading: true }))
    load(key, controller.signal).then(
      (data) => { if (!controller.signal.aborted) setState({ data, error: null, loading: false }) },
      (err) => { if (!controller.signal.aborted) setState((s) => ({ ...s, error: err.message, loading: false })) },
    )
    return () => controller.abort()
  }, [load, key, attempt])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])
  return { ...state, retry }
}
