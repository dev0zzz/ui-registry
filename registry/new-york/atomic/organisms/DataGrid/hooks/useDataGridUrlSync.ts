'use client'

import { useCallback, useMemo, useRef } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import type { DataGridSortState, DataGridFilterValues, SortDirection } from '../types'

// ============================================
// Types
// ============================================

export interface UseDataGridUrlSyncOptions {
  /** Prefix for URL parameters (to avoid collisions with other grids) */
  prefix?: string
  /** Debounce delay for URL updates (ms) */
  debounceMs?: number
  /** Enable/disable URL sync */
  enabled?: boolean
  /** Default values */
  defaults?: {
    page?: number
    pageSize?: number
    sortColumn?: string
    sortDirection?: SortDirection
  }
}

export interface DataGridUrlState {
  page: number
  pageSize: number
  search: string
  sort: DataGridSortState
  filters: DataGridFilterValues
}

export interface UseDataGridUrlSyncReturn {
  /** Current state from URL */
  state: DataGridUrlState
  /** Update page in URL */
  setPage: (page: number) => void
  /** Update page size in URL */
  setPageSize: (pageSize: number) => void
  /** Update search in URL */
  setSearch: (search: string) => void
  /** Update sort in URL */
  setSort: (sort: DataGridSortState) => void
  /** Update a single filter in URL */
  setFilter: (id: string, value: string | boolean | undefined) => void
  /** Update all filters in URL */
  setFilters: (filters: DataGridFilterValues) => void
  /** Clear all URL parameters */
  clearAll: () => void
  /** Get URL with current state (for sharing) */
  getShareableUrl: () => string
}

// ============================================
// URL Parameter Names
// ============================================

const getParamNames = (prefix: string) => ({
  page: prefix ? `${prefix}_page` : 'page',
  pageSize: prefix ? `${prefix}_size` : 'size',
  search: prefix ? `${prefix}_q` : 'q',
  sortColumn: prefix ? `${prefix}_sort` : 'sort',
  sortDir: prefix ? `${prefix}_dir` : 'dir',
  filterPrefix: prefix ? `${prefix}_f_` : 'f_'
})

// ============================================
// Hook
// ============================================

export function useDataGridUrlSync(options: UseDataGridUrlSyncOptions = {}): UseDataGridUrlSyncReturn {
  const { prefix = '', debounceMs = 150, enabled = true, defaults = {} } = options

  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const paramNames = useMemo(() => getParamNames(prefix), [prefix])

  // ============================================
  // Parse state from URL
  // ============================================

  const state = useMemo<DataGridUrlState>(() => {
    if (!enabled) {
      return {
        page: defaults.page ?? 1,
        pageSize: defaults.pageSize ?? 100,
        search: '',
        sort: {
          column: defaults.sortColumn ?? null,
          direction: defaults.sortDirection ?? 'asc'
        },
        filters: {}
      }
    }

    // Parse page
    const pageParam = searchParams.get(paramNames.page)
    const page = pageParam ? parseInt(pageParam, 10) : (defaults.page ?? 1)

    // Parse page size
    const pageSizeParam = searchParams.get(paramNames.pageSize)
    const pageSize = pageSizeParam ? parseInt(pageSizeParam, 10) : (defaults.pageSize ?? 100)

    // Parse search
    const search = searchParams.get(paramNames.search) ?? ''

    // Parse sort
    const sortColumn = searchParams.get(paramNames.sortColumn) ?? defaults.sortColumn ?? null
    const sortDir = searchParams.get(paramNames.sortDir) as SortDirection | null
    const sort: DataGridSortState = {
      column: sortColumn,
      direction: sortDir ?? defaults.sortDirection ?? 'asc'
    }

    // Parse filters
    const filters: DataGridFilterValues = {}
    searchParams.forEach((value, key) => {
      if (key.startsWith(paramNames.filterPrefix)) {
        const filterId = key.slice(paramNames.filterPrefix.length)
        // Handle boolean filters
        if (value === 'true') {
          filters[filterId] = true
        } else if (value === 'false') {
          filters[filterId] = false
        } else {
          filters[filterId] = value
        }
      }
    })

    return { page, pageSize, search, sort, filters }
  }, [searchParams, paramNames, enabled, defaults])

  // ============================================
  // Update URL
  // ============================================

  const updateUrl = useCallback(
    (
      updates: Partial<{
        page: number
        pageSize: number
        search: string
        sort: DataGridSortState
        filters: DataGridFilterValues
      }>
    ) => {
      if (!enabled) return

      const params = new URLSearchParams(searchParams.toString())

      // Update page
      if (updates.page !== undefined) {
        if (updates.page > 1) {
          params.set(paramNames.page, String(updates.page))
        } else {
          params.delete(paramNames.page)
        }
      }

      // Update page size
      if (updates.pageSize !== undefined) {
        if (updates.pageSize !== (defaults.pageSize ?? 100)) {
          params.set(paramNames.pageSize, String(updates.pageSize))
        } else {
          params.delete(paramNames.pageSize)
        }
      }

      // Update search
      if (updates.search !== undefined) {
        if (updates.search) {
          params.set(paramNames.search, updates.search)
        } else {
          params.delete(paramNames.search)
        }
      }

      // Update sort
      if (updates.sort !== undefined) {
        if (updates.sort.column) {
          params.set(paramNames.sortColumn, updates.sort.column)
          params.set(paramNames.sortDir, updates.sort.direction)
        } else {
          params.delete(paramNames.sortColumn)
          params.delete(paramNames.sortDir)
        }
      }

      // Update filters
      if (updates.filters !== undefined) {
        // First, remove all existing filter params
        const keysToDelete: string[] = []
        params.forEach((_, key) => {
          if (key.startsWith(paramNames.filterPrefix)) {
            keysToDelete.push(key)
          }
        })
        keysToDelete.forEach((key) => params.delete(key))

        // Then add new filter params
        Object.entries(updates.filters).forEach(([id, value]) => {
          if (value !== undefined && value !== '') {
            params.set(`${paramNames.filterPrefix}${id}`, String(value))
          }
        })
      }

      // Build new URL
      const newUrl = params.toString() ? `${pathname}?${params.toString()}` : pathname

      // Use replace to avoid adding to history for every keystroke
      router.replace(newUrl, { scroll: false })
    },
    [enabled, searchParams, paramNames, pathname, router, defaults.pageSize]
  )

  // ============================================
  // Debounced URL update for search
  // ============================================

  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const debouncedUpdateUrl = useCallback(
    (updates: Parameters<typeof updateUrl>[0]) => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current)
      }
      debounceTimeoutRef.current = setTimeout(() => {
        updateUrl(updates)
      }, debounceMs)
    },
    [updateUrl, debounceMs]
  )

  // ============================================
  // Action handlers
  // ============================================

  const setPage = useCallback(
    (page: number) => {
      updateUrl({ page })
    },
    [updateUrl]
  )

  const setPageSize = useCallback(
    (pageSize: number) => {
      updateUrl({ pageSize, page: 1 }) // Reset to first page when changing page size
    },
    [updateUrl]
  )

  const setSearch = useCallback(
    (search: string) => {
      debouncedUpdateUrl({ search, page: 1 }) // Reset to first page when searching
    },
    [debouncedUpdateUrl]
  )

  const setSort = useCallback(
    (sort: DataGridSortState) => {
      updateUrl({ sort })
    },
    [updateUrl]
  )

  const setFilter = useCallback(
    (id: string, value: string | boolean | undefined) => {
      const newFilters = { ...state.filters }
      if (value === undefined || value === '') {
        delete newFilters[id]
      } else {
        newFilters[id] = value
      }
      updateUrl({ filters: newFilters, page: 1 }) // Reset to first page when filtering
    },
    [state.filters, updateUrl]
  )

  const setFilters = useCallback(
    (filters: DataGridFilterValues) => {
      updateUrl({ filters, page: 1 }) // Reset to first page when filtering
    },
    [updateUrl]
  )

  const clearAll = useCallback(() => {
    updateUrl({
      page: 1,
      pageSize: defaults.pageSize ?? 100,
      search: '',
      sort: { column: null, direction: 'asc' },
      filters: {}
    })
  }, [updateUrl, defaults.pageSize])

  const getShareableUrl = useCallback(() => {
    if (typeof window === 'undefined') return ''
    return window.location.href
  }, [])

  return {
    state,
    setPage,
    setPageSize,
    setSearch,
    setSort,
    setFilter,
    setFilters,
    clearAll,
    getShareableUrl
  }
}
