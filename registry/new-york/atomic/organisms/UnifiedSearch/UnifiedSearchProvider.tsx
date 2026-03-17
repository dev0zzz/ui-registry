'use client'

import * as React from 'react'
import { createContext, useContext, useCallback, useState, useEffect } from 'react'
import type { SearchFilter, SearchResult } from './config/types'

interface UnifiedSearchContextValue {
  isCommandOpen: boolean
  openCommand: () => void
  closeCommand: () => void
  toggleCommand: () => void
  globalFilters: SearchFilter[]
  setGlobalFilters: React.Dispatch<React.SetStateAction<SearchFilter[]>>
  lastSelectedResult: SearchResult | null
  setLastSelectedResult: (result: SearchResult | null) => void
}

const UnifiedSearchContext = createContext<UnifiedSearchContextValue | null>(null)

export function useUnifiedSearchContext(): UnifiedSearchContextValue {
  const context = useContext(UnifiedSearchContext)
  if (!context) {
    throw new Error('useUnifiedSearchContext must be used within UnifiedSearchProvider')
  }
  return context
}

interface UnifiedSearchProviderProps {
  children: React.ReactNode
  defaultPreset?: string
  disableShortcut?: boolean
}

export function UnifiedSearchProvider({
  children,
  disableShortcut = false
}: UnifiedSearchProviderProps): React.ReactElement {
  const [isCommandOpen, setIsCommandOpen] = useState(false)
  const [globalFilters, setGlobalFilters] = useState<SearchFilter[]>([])
  const [lastSelectedResult, setLastSelectedResult] = useState<SearchResult | null>(null)

  const openCommand = useCallback(() => setIsCommandOpen(true), [])
  const closeCommand = useCallback(() => setIsCommandOpen(false), [])
  const toggleCommand = useCallback(() => setIsCommandOpen((prev) => !prev), [])

  useEffect(() => {
    if (disableShortcut) return

    function handleKeyDown(e: KeyboardEvent): void {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        toggleCommand()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [disableShortcut, toggleCommand])

  const value: UnifiedSearchContextValue = {
    isCommandOpen,
    openCommand,
    closeCommand,
    toggleCommand,
    globalFilters,
    setGlobalFilters,
    lastSelectedResult,
    setLastSelectedResult
  }

  return <UnifiedSearchContext.Provider value={value}>{children}</UnifiedSearchContext.Provider>
}

export function useUnifiedSearchContextSafe(): UnifiedSearchContextValue | null {
  return useContext(UnifiedSearchContext)
}
