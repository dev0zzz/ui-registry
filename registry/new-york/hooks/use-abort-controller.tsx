import { useCallback, useRef } from 'react'

interface UseAbortControllerOutput {
  getSignal: () => AbortSignal
  abort: () => void
}

export const useAbortController = (): UseAbortControllerOutput => {
  const abortControllerRef = useRef<AbortController | null>(null)

  const getSignal = useCallback(() => {
    if (!abortControllerRef.current) {
      abortControllerRef.current = new AbortController()
    }
    return abortControllerRef.current.signal
  }, [])

  const abort = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = new AbortController()
    }
  }, [])

  return { getSignal, abort }
}
