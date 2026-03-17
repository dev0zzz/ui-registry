'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { DataGridSortState, DataGridFilterValues, SortDirection } from '../types'

// ============================================
// Types
// ============================================

export interface UseDataGridSessionSyncOptions {
  /** Unique grid identifier for storage key */
  gridId: string
  /** Enable/disable session sync */
  enabled?: boolean
  /** Default values */
  defaults?: {
    page?: number
    pageSize?: number
    sortColumn?: string
    sortDirection?: SortDirection
  }
}

export interface DataGridSessionState {
  page: number
  pageSize: number
  search: string
  sort: DataGridSortState
  filters: DataGridFilterValues
}

export interface UseDataGridSessionSyncReturn {
  /** Current state from session storage */
  state: DataGridSessionState
  /** Whether state has been loaded from storage */
  isHydrated: boolean
  /** Update page */
  setPage: (page: number) => void
  /** Update page size */
  setPageSize: (pageSize: number) => void
  /** Update search */
  setSearch: (search: string) => void
  /** Update sort */
  setSort: (sort: DataGridSortState) => void
  /** Update a single filter */
  setFilter: (id: string, value: string | boolean | undefined) => void
  /** Update all filters */
  setFilters: (filters: DataGridFilterValues) => void
  /** Clear all state */
  clearAll: () => void
}

// ============================================
// Storage Helpers
// ============================================

const STORAGE_PREFIX = 'datagrid-session-'

function getStorageKey(gridId: string): string {
  return `${STORAGE_PREFIX}${gridId}`
}

function saveToSession(key: string, state: DataGridSessionState): void {
  try {
    sessionStorage.setItem(key, JSON.stringify(state))
  } catch (error) {
    console.error('Error saving to sessionStorage:', error)
  }
}

function loadFromSession(key: string): DataGridSessionState | null {
  try {
    const item = sessionStorage.getItem(key)
    if (item) {
      return JSON.parse(item) as DataGridSessionState
    }
    return null
  } catch (error) {
    console.error('Error loading from sessionStorage:', error)
    return null
  }
}

// ============================================
// Hook
// ============================================

export function useDataGridSessionSync(options: UseDataGridSessionSyncOptions): UseDataGridSessionSyncReturn {
  const { gridId, enabled = true, defaults = {} } = options

  const storageKey = useMemo(() => getStorageKey(gridId), [gridId])
  const isInitialMount = useRef(true)
  const [isHydrated, setIsHydrated] = useState(false)

  // Create default state
  const defaultState: DataGridSessionState = useMemo(
    () => ({
      page: defaults.page ?? 1,
      pageSize: defaults.pageSize ?? 100,
      search: '',
      sort: {
        column: defaults.sortColumn ?? null,
        direction: defaults.sortDirection ?? 'asc'
      },
      filters: {}
    }),
    [defaults.page, defaults.pageSize, defaults.sortColumn, defaults.sortDirection]
  )

  // State
  const [state, setState] = useState<DataGridSessionState>(defaultState)

  // ============================================
  // Load from session storage on mount
  // ============================================

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- marking hydration complete when session sync is disabled
      setIsHydrated(true)
      return
    }

    const savedState = loadFromSession(storageKey)
    if (savedState) {
      setState(savedState)
    }
    setIsHydrated(true)
  }, [enabled, storageKey])

  // ============================================
  // Save to session storage on state change
  // ============================================

  useEffect(() => {
    // Skip initial mount to prevent overwriting loaded state
    if (isInitialMount.current) {
      isInitialMount.current = false
      return
    }

    if (!enabled || !isHydrated || typeof window === 'undefined') {
      return
    }

    saveToSession(storageKey, state)
  }, [enabled, isHydrated, storageKey, state])

  // ============================================
  // Action handlers
  // ============================================

  const setPage = useCallback((page: number) => {
    setState((prev) => ({ ...prev, page }))
  }, [])

  const setPageSize = useCallback((pageSize: number) => {
    setState((prev) => ({ ...prev, pageSize, page: 1 }))
  }, [])

  const setSearch = useCallback((search: string) => {
    setState((prev) => ({ ...prev, search, page: 1 }))
  }, [])

  const setSort = useCallback((sort: DataGridSortState) => {
    setState((prev) => ({ ...prev, sort }))
  }, [])

  const setFilter = useCallback((id: string, value: string | boolean | undefined) => {
    setState((prev) => {
      const newFilters = { ...prev.filters }
      if (value === undefined || value === '') {
        delete newFilters[id]
      } else {
        newFilters[id] = value
      }
      return { ...prev, filters: newFilters, page: 1 }
    })
  }, [])

  const setFilters = useCallback((filters: DataGridFilterValues) => {
    setState((prev) => ({ ...prev, filters, page: 1 }))
  }, [])

  const clearAll = useCallback(() => {
    setState(defaultState)
    if (enabled && typeof window !== 'undefined') {
      try {
        sessionStorage.removeItem(storageKey)
      } catch (error) {
        console.error('Error clearing sessionStorage:', error)
      }
    }
  }, [defaultState, enabled, storageKey])

  return {
    state,
    isHydrated,
    setPage,
    setPageSize,
    setSearch,
    setSort,
    setFilter,
    setFilters,
    clearAll
  }
}
