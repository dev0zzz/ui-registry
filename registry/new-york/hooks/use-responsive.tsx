'use client'

import { useEffect, useState } from 'react'

interface ResponsiveState {
  isMobile: boolean
  isDesktop: boolean
}

/**
 * Custom hook to detect screen size and determine responsive behavior
 * @returns Object containing isMobile and isDesktop boolean flags
 */
export const useResponsive = (): ResponsiveState => {
  const [isMobile, setIsMobile] = useState<boolean>(false)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 1023px)')

    setIsMobile(mediaQuery.matches)

    const handler = (e: MediaQueryListEvent): void => setIsMobile(e.matches)

    mediaQuery.addEventListener('change', handler)

    return (): void => mediaQuery.removeEventListener('change', handler)
  }, [])

  return { isMobile, isDesktop: !isMobile }
}
