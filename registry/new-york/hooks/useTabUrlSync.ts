'use client'

import { useCallback, useEffect, useState } from 'react'

// ============================================
// Inline URL Utilities
// ============================================

function getUrlParam(name: string): string | null {
  const urlParams = new URLSearchParams(window.location.search)
  return urlParams.get(name)
}

function setUrlParam(key: string, value: string): void {
  const query = new URLSearchParams(window.location.search)
  if (value === '') query.delete(key)
  else query.set(key, value)
  history.replaceState(null, '', `${window.location.pathname}?${query.toString()}`)
}

// ============================================
// Types
// ============================================

export interface TabDefinition {
  id: string
}

export interface UseTabUrlSyncOptions {
  /**
   * Array of visible tabs with at least an `id` property.
   * When provided, validates activeTab against this array.
   */
  tabs?: TabDefinition[]

  /** Default tab ID for uncontrolled mode. */
  defaultTab?: string

  /**
   * URL parameter name for tab state.
   * @default 'activeTab'
   */
  tabUrlParam?: string

  /** Controlled active tab value. */
  controlledActiveTab?: string

  /**
   * Callback when tab changes (user-initiated via handleTabChange).
   * NOT called for programmatic changes via setActiveTab.
   */
  onTabChange?: (tabId: string) => void

  /**
   * Whether to enable URL synchronization.
   * @default true
   */
  enableUrlSync?: boolean
}

export interface UseTabUrlSyncReturn {
  /** Currently active tab ID */
  activeTab: string

  /**
   * Handler for user-initiated tab changes.
   * Updates internal state, URL, and calls onTabChange callback.
   */
  handleTabChange: (tabId: string) => void

  /**
   * Programmatic tab change (for validation corrections).
   * Updates internal state and URL, but does NOT call onTabChange.
   */
  setActiveTab: (tabId: string) => void
}

// ============================================
// Hook
// ============================================

/**
 * Hook for managing tab state with URL synchronization.
 *
 * Features:
 * - Supports controlled and uncontrolled modes
 * - Persists active tab in URL parameter
 * - Optional tab validation when tabs array is provided
 * - Initializes from URL on mount
 * - Separates user-initiated changes (handleTabChange) from programmatic changes (setActiveTab)
 *
 * @example
 * ```tsx
 * const { activeTab, handleTabChange } = useTabUrlSync({
 *   tabs: visibleTabs,
 *   defaultTab: 'overview',
 *   onTabChange: (tabId) => console.log('Tab changed:', tabId),
 * })
 * ```
 */
export function useTabUrlSync({
  tabs = [],
  defaultTab,
  tabUrlParam = 'activeTab',
  controlledActiveTab,
  onTabChange,
  enableUrlSync = true,
}: UseTabUrlSyncOptions): UseTabUrlSyncReturn {
  const [internalActiveTab, setInternalActiveTab] = useState<string>(() => {
    if (defaultTab) return defaultTab
    if (typeof window !== 'undefined' && enableUrlSync) {
      return getUrlParam(tabUrlParam) || ''
    }
    return ''
  })

  const activeTab = controlledActiveTab ?? internalActiveTab

  // Tab validation
  useEffect(() => {
    if (tabs.length === 0) return

    const urlTab = typeof window !== 'undefined' && enableUrlSync
      ? getUrlParam(tabUrlParam)
      : null
    const firstTab = tabs[0]?.id ?? ''

    const isActiveTabValid = activeTab && tabs.some(t => t.id === activeTab)
    const isUrlTabValid = urlTab && tabs.some(t => t.id === urlTab)

    const targetTab = isUrlTabValid ? urlTab : (isActiveTabValid ? activeTab : firstTab)

    if (targetTab !== activeTab) {
      setInternalActiveTab(targetTab)
      if (typeof window !== 'undefined' && enableUrlSync) {
        setUrlParam(tabUrlParam, targetTab)
      }
    }
  }, [tabs, activeTab, tabUrlParam, enableUrlSync])

  const setActiveTab = useCallback((tabId: string) => {
    setInternalActiveTab(tabId)
    if (typeof window !== 'undefined' && enableUrlSync) {
      setUrlParam(tabUrlParam, tabId)
    }
  }, [tabUrlParam, enableUrlSync])

  const handleTabChange = useCallback((tabId: string) => {
    setActiveTab(tabId)
    onTabChange?.(tabId)
  }, [setActiveTab, onTabChange])

  return {
    activeTab,
    handleTabChange,
    setActiveTab,
  }
}
