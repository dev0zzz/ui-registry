import { useState, useEffect, useCallback, useRef, useMemo } from 'react'

/**
 * Type-safe localStorage hook with automatic serialization/deserialization.
 * Provides error handling, SSR safety, and cross-tab synchronization.
 *
 * @param key - The localStorage key
 * @param initialValue - The initial value if no stored value exists
 * @param options - Optional serializer and error handling options
 * @returns [storedValue, setValue, removeValue]
 *
 * @example
 * ```tsx
 * const [theme, setTheme, removeTheme] = useLocalStorage('theme', 'light')
 * ```
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  options?: {
    serializer?: {
      parse: (value: string) => T
      stringify: (value: T) => string
    }
    errorOnParseFailure?: boolean
  }
): [T, (value: T | ((prev: T) => T)) => void, () => void] {

  const serializer = useMemo(() => options?.serializer || {
    parse: JSON.parse,
    stringify: JSON.stringify
  }, [options?.serializer])

  const keyRef = useRef(key)

  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return initialValue
    }

    try {
      const item = window.localStorage.getItem(key)
      if (item === null) {
        return initialValue
      }
      return serializer.parse(item)
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error)

      if (options?.errorOnParseFailure) {
        throw error
      }

      return initialValue
    }
  })

  const setValue = useCallback((value: T | ((prev: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value
      setStoredValue(valueToStore)

      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, serializer.stringify(valueToStore))

        window.dispatchEvent(new CustomEvent('local-storage', {
          detail: { key, newValue: valueToStore }
        }))
      }
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error)

      if (options?.errorOnParseFailure) {
        throw error
      }
    }
  }, [key, serializer, storedValue, options?.errorOnParseFailure])

  const removeValue = useCallback(() => {
    try {
      setStoredValue(initialValue)

      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(key)

        window.dispatchEvent(new CustomEvent('local-storage', {
          detail: { key, newValue: undefined }
        }))
      }
    } catch (error) {
      console.error(`Error removing localStorage key "${key}":`, error)
    }
  }, [key, initialValue])

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent | CustomEvent) => {
      if ('key' in e && e.key !== key) return
      if ('detail' in e && e.detail.key !== key) return

      try {
        let newValue: T

        if ('detail' in e) {
          newValue = e.detail.newValue !== undefined ? e.detail.newValue : initialValue
        } else {
          const item = e.newValue
          newValue = item ? serializer.parse(item) : initialValue
        }

        setStoredValue(newValue)
      } catch (error) {
        console.warn(`Error parsing localStorage change for key "${key}":`, error)

        if (!options?.errorOnParseFailure) {
          setStoredValue(initialValue)
        }
      }
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('storage', handleStorageChange)
      window.addEventListener('local-storage', handleStorageChange as EventListener)

      return () => {
        window.removeEventListener('storage', handleStorageChange)
        window.removeEventListener('local-storage', handleStorageChange as EventListener)
      }
    }
  }, [key, serializer, initialValue, options?.errorOnParseFailure])

  useEffect(() => {
    if (keyRef.current !== key) {
      keyRef.current = key

      if (typeof window !== 'undefined') {
        try {
          const item = window.localStorage.getItem(key)
          const newValue = item ? serializer.parse(item) : initialValue
          setStoredValue(newValue)
        } catch (error) {
          console.warn(`Error reading new localStorage key "${key}":`, error)
          if (!options?.errorOnParseFailure) {
            setStoredValue(initialValue)
          }
        }
      }
    }
  }, [key, serializer, initialValue, options?.errorOnParseFailure])

  return [storedValue, setValue, removeValue]
}
