'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'

const NAV_STATE_KEY = '__navIdx'
const MAX_NAV_KEY = '__maxNavIdx'

interface UseNavigationHistoryReturn {
  canGoBack: boolean
  canGoForward: boolean
  goBack: () => void
  goForward: () => void
  refresh: () => Promise<void>
  isRefreshing: boolean
}

export function useNavigationHistory(): UseNavigationHistoryReturn {
  const router = useRouter()
  const pathname = usePathname()
  const [canGoForward, setCanGoForward] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)

  // Initialize/update navigation index on mount and path change
  useEffect(() => {
    const currentState = window.history.state
    let currentIdx = currentState?.[NAV_STATE_KEY]
    let maxIdx = parseInt(sessionStorage.getItem(MAX_NAV_KEY) || '0', 10)

    // If no index, this is a new navigation
    if (currentIdx === undefined) {
      currentIdx = maxIdx + 1
      maxIdx = currentIdx

      // Update history state with index
      window.history.replaceState({ ...currentState, [NAV_STATE_KEY]: currentIdx }, '')
      sessionStorage.setItem(MAX_NAV_KEY, String(maxIdx))
    }

    // Can go forward if current index < max index
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing forward navigation state with browser history API (external system)
    setCanGoForward(currentIdx < maxIdx)
  }, [pathname])

  // Listen for popstate (back/forward browser buttons)
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      const currentIdx = event.state?.[NAV_STATE_KEY] || 0
      const maxIdx = parseInt(sessionStorage.getItem(MAX_NAV_KEY) || '0', 10)
      setCanGoForward(currentIdx < maxIdx)
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const goBack = useCallback(() => {
    router.back()
  }, [router])

  const goForward = useCallback(() => {
    window.history.forward()
  }, [])

  const refresh = useCallback(async () => {
    setIsRefreshing(true)

    // SessionStorage für alle DataGrid-States löschen
    const keys = Object.keys(sessionStorage)
    keys.forEach((key) => {
      if (key.startsWith('datagrid-session-')) {
        sessionStorage.removeItem(key)
      }
    })

    // Grid-relevante URL-Parameter entfernen
    const url = new URL(window.location.href)
    const paramsToRemove: string[] = []

    url.searchParams.forEach((_, key) => {
      // Standard Grid-Parameter und Filter (f_*) entfernen
      if (['page', 'size', 'sort', 'dir', 'q'].includes(key) || key.startsWith('f_')) {
        paramsToRemove.push(key)
      }
      // Auch prefixed Parameter entfernen (z.B. p_page, p_sort)
      if (
        key.includes('_page') ||
        key.includes('_size') ||
        key.includes('_sort') ||
        key.includes('_dir') ||
        key.includes('_q') ||
        key.includes('_f_')
      ) {
        paramsToRemove.push(key)
      }
    })

    paramsToRemove.forEach((key) => url.searchParams.delete(key))

    // Hard Refresh - forciert kompletten Page Reload
    // Dies ist notwendig weil:
    // 1. router.replace() macht Soft Navigation (States bleiben)
    // 2. useUnifiedSearchGrid.searchFilters wird nur beim Mount rekonstruiert
    // 3. hasInitializedRef blockiert weitere Synchronisierung
    window.location.assign(url.toString())

    // Note: Code nach location.href wird nicht ausgeführt (Page unloads)
  }, [])

  return {
    canGoBack: true, // Browser always supports back
    canGoForward,
    goBack,
    goForward,
    refresh,
    isRefreshing
  }
}
