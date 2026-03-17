import { useCallback, useRef } from 'react'
interface IOutput {
  getSignal: () => AbortSignal
  abort: () => void
}
export const useAbortController = (): IOutput => {
  const abortControllerRef = useRef<AbortController | null>(null)

  // Get the current signal or create a new AbortController
  const getSignal = useCallback(() => {
    if (!abortControllerRef.current) {
      abortControllerRef.current = new AbortController()
    }
    return abortControllerRef.current.signal
  }, [])

  // Abort and reset the controller
  const abort = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = new AbortController() // Reset
    }
  }, [])

  return { getSignal, abort }
}
