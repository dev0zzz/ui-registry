'use client'

import { useEffect, useState } from 'react'

export type Environment = {
  name: string
  color: string
  sidebarColor: string
} | null

// Convert to a hook that can be used by other components
export const useEnvironment = (): Environment => {
  const [environment, setEnvironment] = useState<Environment>(null)

  useEffect(() => {
    const hostname = window.location.hostname

    if (hostname.includes('intranetdocker.azurewebsites.net') || hostname.includes('intranet-test.spiral.at')) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- detecting environment from window.location (external browser API)
      setEnvironment({
        name: 'STAGING',
        color: '#f59e0b', // Amber color for banner
        sidebarColor: 'rgba(28, 205, 205, 0.8)' // Subtle color for sidebar
      })
    } else if (hostname === 'localhost' || hostname === '127.0.0.1') {
      setEnvironment({
        name: 'LOCAL DEV',
        color: '#3b82f6', // Blue color for banner
        sidebarColor: 'rgba(229, 141, 0, 0.8)' // Subtle color for sidebar
      })
    } else {
      // Production environment or undefined - return null
      setEnvironment(null)
    }
  }, [])

  return environment
}
