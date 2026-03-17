'use client'

import { useEffect, useState } from 'react'

interface ResponsiveState {
  isMobile: boolean
  isDesktop: boolean
}

/**
 * Custom hook to detect screen size and determine responsive behavior
 * @returns {Object} Object containing isMobile and isDesktop boolean flags
 */
export const useResponsive = (): ResponsiveState => {
  const [isMobile, setIsMobile] = useState<boolean>(false)

  useEffect(() => {
    // Desktop breakpoint: >= 1024px (Tailwind 'lg')
    const mediaQuery = window.matchMedia('(max-width: 1023px)')

    // Set initial value
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing with browser matchMedia API (external system)
    setIsMobile(mediaQuery.matches)

    // Handler for media query changes
    const handler = (e: MediaQueryListEvent): void => setIsMobile(e.matches)

    // Add event listener
    mediaQuery.addEventListener('change', handler)

    // Cleanup
    return (): void => mediaQuery.removeEventListener('change', handler)
  }, [])

  return { isMobile, isDesktop: !isMobile }
}
