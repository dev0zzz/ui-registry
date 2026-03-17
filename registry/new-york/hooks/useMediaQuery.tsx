import { useEffect, useState } from 'react'

/**
 * Custom hook to detect media query matches
 * @param query - Media query string (e.g., '(min-width: 1280px)')
 * @returns boolean indicating if the media query matches
 */
export const useMediaQuery = (query: string): boolean => {
  const [matches, setMatches] = useState<boolean>(false)

  useEffect(() => {
    // SSR safety check
    if (typeof window === 'undefined') {
      return
    }

    const mediaQuery = window.matchMedia(query)

    // Set initial value
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing with browser matchMedia API (external system)
    setMatches(mediaQuery.matches)

    // Handler for changes
    const handleChange = (event: MediaQueryListEvent): void => {
      setMatches(event.matches)
    }

    // Add listener
    mediaQuery.addEventListener('change', handleChange)

    // Cleanup
    return () => {
      mediaQuery.removeEventListener('change', handleChange)
    }
  }, [query])

  return matches
}
