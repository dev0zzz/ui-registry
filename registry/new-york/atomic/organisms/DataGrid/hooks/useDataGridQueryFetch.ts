'use client'

import { useState, useCallback, useRef, useEffect, useMemo } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { QUERY_CONFIG } from '@/config/queryConfig'
import type {
  GridFetchFn,
  GridFetchParams,
  GridFetchResult,
  DataGridSortState,
  DataGridFilterValues,
  DataGridRowBase
} from '../types'

// ============================================
// Session Storage Helpers
// ============================================

const SESSION_STORAGE_PREFIX = 'datagrid-session-'

interface SessionState {
  page: number
  pageSize: number
  search: string
  sort: DataGridSortState
  filters: DataGridFilterValues
}

function loadSessionState(gridId: string): SessionState | null {
  if (typeof window === 'undefined') return null
  try {
    const item = sessionStorage.getItem(`${SESSION_STORAGE_PREFIX}${gridId}`)
    if (item) {
      const state = JSON.parse(item) as SessionState
      // Migrate old page sizes (30, 50) to undefined so the hook default is used
      if (state.pageSize !== 0 && state.pageSize !== 100) {
        state.pageSize = undefined as unknown as number
      }
      return state
    }
    return null
  } catch {
    return null
  }
}

function saveSessionState(gridId: string, state: SessionState): void {
  if (typeof window === 'undefined') return
  try {
    sessionStorage.setItem(`${SESSION_STORAGE_PREFIX}${gridId}`, JSON.stringify(state))
  } catch {
    // Ignore storage errors
  }
}

// ============================================
// Debounce Hook
// ============================================

function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs)
    return () => clearTimeout(timer)
  }, [value, delayMs])

  return debounced
}

// ============================================
// Types
// ============================================

export interface UseDataGridFetchOptions<T extends DataGridRowBase> {
  /** Server-side data fetching function */
  fetchData: GridFetchFn<T>
  /** Initial page (1-based) */
  initialPage?: number
  /** Initial page size */
  initialPageSize?: number
  /** Initial sort state */
  initialSort?: DataGridSortState
  /** Initial filter values */
  initialFilters?: DataGridFilterValues
  /** Initial search query */
  initialSearch?: string
  /** Debounce delay for search text changes in ms */
  debounceMs?: number
  /** Auto-fetch on mount */
  autoFetch?: boolean
  /**
   * Enable client-side sorting mode.
   * When true, all data is loaded at once (pageSize=9999) and sort params are NOT sent to the backend.
   * The DataGrid will then handle sorting and pagination client-side.
   */
  clientSideSort?: boolean
  /**
   * Session storage sync configuration.
   * When enabled, filter/sort/page state persists across page refreshes within the session.
   */
  sessionSync?: {
    /** Enable session sync */
    enabled: boolean
    /** Unique grid identifier for storage key */
    gridId: string
  }
}

export interface UseDataGridFetchReturn<T extends DataGridRowBase> {
  /** Fetched data rows */
  data: T[]
  /** Total number of items */
  totalItems: number
  /** Loading state */
  isLoading: boolean
  /** Whether a debounced fetch is pending (waiting to fire) */
  isPending: boolean
  /** Whether the first fetch has completed (used to prevent showing empty state during initial load) */
  hasFetchedOnce: boolean
  /** Whether full data is being loaded in the background (progressive enrichment Phase 2) */
  isEnriching: boolean
  /** Optional metadata from search (e.g., Meilisearch highlights) */
  meta?: GridFetchResult<T>['meta']
  /** Error state */
  error: Error | null
  /** Current page (1-based) */
  page: number
  /** Current page size */
  pageSize: number
  /** Current sort state */
  sortState: DataGridSortState
  /** Current filter values */
  filterValues: DataGridFilterValues
  /** Current search query */
  searchValue: string
  /** Whether client-side sort mode is enabled */
  clientSideSort: boolean
  /** Set page */
  setPage: (page: number) => void
  /** Set page size */
  setPageSize: (pageSize: number) => void
  /** Set sort state */
  setSortState: (sort: DataGridSortState) => void
  /** Set filter values - supports functional updates */
  setFilterValues: (filters: DataGridFilterValues | ((prev: DataGridFilterValues) => DataGridFilterValues)) => void
  /** Set search value */
  setSearchValue: (search: string) => void
  /** Manually trigger a refetch */
  refetch: () => Promise<void>
  /** Clear all filters and search */
  clearAll: () => void
}

// ============================================
// Additional Options
// ============================================

export interface UseDataGridQueryFetchOptions<T extends DataGridRowBase> extends UseDataGridFetchOptions<T> {
  /** Unique grid identifier for TanStack Query cache key */
  gridId: string
  /** Extra values to include in the query key (triggers refetch when changed) */
  extraQueryKey?: unknown[]
}

// ============================================
// Hook Implementation
// ============================================

export function useDataGridQueryFetch<T extends DataGridRowBase>({
  fetchData,
  initialPage = 1,
  initialPageSize = 100,
  initialSort = { column: null, direction: 'asc' },
  initialFilters = {},
  initialSearch = '',
  debounceMs = 300,
  autoFetch = true,
  clientSideSort = false,
  sessionSync,
  gridId,
  extraQueryKey
}: UseDataGridQueryFetchOptions<T>): UseDataGridFetchReturn<T> {
  // Load saved session state on mount (if sessionSync enabled)
  const savedSession = sessionSync?.enabled && sessionSync.gridId ? loadSessionState(sessionSync.gridId) : null

  // UI state (page, sort, filters, search)
  const [page, setPage] = useState(savedSession?.page ?? initialPage)
  const [pageSize, setPageSize] = useState(savedSession?.pageSize ?? initialPageSize)
  const [sortState, setSortState] = useState<DataGridSortState>(
    initialSort.column ? initialSort : (savedSession?.sort ?? initialSort)
  )
  const [filterValues, setFilterValues] = useState<DataGridFilterValues>({
    ...initialFilters,
    ...(savedSession?.filters ?? {})
  })
  const [searchValue, setSearchValue] = useState(initialSearch || savedSession?.search || '')

  // Debounce search value (text input needs debounce to avoid request spam while typing)
  // Filter values are NOT debounced — they are discrete actions (dropdown select, clear button)
  const debouncedSearch = useDebouncedValue(searchValue, debounceMs)

  // isPending = debounce hasn't settled OR new data is loading (placeholder shown)
  // This drives subtle loading indicators (e.g. opacity overlay), not the full spinner
  const isSearchPending = debouncedSearch !== searchValue

  // Reset to page 1 and nuke cached queries when search/filter changes
  const prevSearchRef = useRef(debouncedSearch)
  const prevFiltersRef = useRef(filterValues)
  const queryClient = useQueryClient()

  useEffect(() => {
    const searchChanged = prevSearchRef.current !== debouncedSearch
    const filtersChanged = prevFiltersRef.current !== filterValues

    prevSearchRef.current = debouncedSearch
    prevFiltersRef.current = filterValues

    if (searchChanged || filtersChanged) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- resetting page to 1 when search/filter changes (debounced external input)
      setPage(1)

      // Cancel in-flight enrichment queries from previous filters (prevents stale enrichment data)
      queryClient.cancelQueries({
        queryKey: ['grid', gridId],
        predicate: (query) => query.queryKey.includes('enrichment')
      })
      // Remove inactive cached queries so stale filter results aren't served from cache
      queryClient.removeQueries({
        queryKey: ['grid', gridId],
        type: 'inactive'
      })
    }
  }, [debouncedSearch, filterValues, queryClient, gridId])

  // Stable fetchData ref to avoid query key invalidation when fetchData changes identity
  const fetchDataRef = useRef<GridFetchFn<T>>(fetchData)
  useEffect(() => {
    fetchDataRef.current = fetchData
  }, [fetchData])

  // Build query key — page/sort/filters are immediate, search is debounced
  const queryKey = useMemo(
    () => [
      'grid',
      gridId,
      {
        page: clientSideSort ? 1 : page,
        pageSize: clientSideSort ? 9999 : pageSize,
        sort: clientSideSort ? undefined : (sortState.column ? sortState : undefined),
        filters: Object.keys(filterValues).length > 0 ? filterValues : undefined,
        search: debouncedSearch || undefined,
        ...(extraQueryKey?.length ? { extra: extraQueryKey } : {})
      }
    ],
    [gridId, page, pageSize, sortState, filterValues, debouncedSearch, clientSideSort, extraQueryKey]
  )

  // Build fetch params from query key values
  const buildFetchParams = useCallback(
    (signal: AbortSignal): GridFetchParams => ({
      page: clientSideSort ? 1 : page,
      pageSize: clientSideSort ? 9999 : pageSize,
      sort: clientSideSort ? undefined : (sortState.column ? sortState : undefined),
      filters: Object.keys(filterValues).length > 0 ? filterValues : undefined,
      search: debouncedSearch || undefined,
      signal
    }),
    [clientSideSort, page, pageSize, sortState, filterValues, debouncedSearch]
  )

  // Main TanStack Query
  const mainQuery = useQuery({
    queryKey,
    queryFn: async ({ signal }) => {
      return fetchDataRef.current(buildFetchParams(signal))
    },
    enabled: autoFetch,
    staleTime: QUERY_CONFIG.GRID_DATA.staleTime,
    gcTime: QUERY_CONFIG.GRID_DATA.gcTime,
    // Disable structural sharing to prevent TanStack Query from merging object references
    // across different filter states (could cause mixed data during transitions)
    structuralSharing: false,
    placeholderData: (previousData, previousQuery) => {
      if (!previousData || !previousQuery) return undefined

      // Only keep previous data for page/sort changes, NOT for filter/search changes
      // Filter/search changes should show a spinner to avoid displaying stale/mixed data
      const prevParams = previousQuery.queryKey[2] as Record<string, unknown> | undefined
      const currentParams = queryKey[2] as Record<string, unknown> | undefined

      const filtersChanged = JSON.stringify(prevParams?.filters) !== JSON.stringify(currentParams?.filters)
      const searchChanged = prevParams?.search !== currentParams?.search

      if (filtersChanged || searchChanged) {
        return undefined
      }

      return previousData
    }
  })

  // Progressive Enrichment: second query for full data when main returns preview
  const needsEnrichment = mainQuery.data?.meta?.isPreview === true

  const enrichmentQuery = useQuery({
    queryKey: [...queryKey, 'enrichment'],
    queryFn: async ({ signal }) => {
      const params = buildFetchParams(signal)
      return fetchDataRef.current({ ...params, _mode: 'full' })
    },
    enabled: autoFetch && needsEnrichment,
    staleTime: 0,
    gcTime: 0,
    structuralSharing: false
  })

  // Composed state: enrichment data takes priority over main data
  // Safety guard: only use enrichment data if it was fetched for the CURRENT query key.
  // During filter transitions, enrichmentQuery.data could briefly hold stale data from
  // a previous filter before TanStack Query switches to the new query key.
  const enrichmentData = needsEnrichment && enrichmentQuery.isSuccess ? enrichmentQuery.data : undefined
  const data = (enrichmentData?.data ?? mainQuery.data?.data ?? []) as T[]
  const totalItems = enrichmentData?.totalItems ?? mainQuery.data?.totalItems ?? 0
  // Always preserve Phase 1 (Meilisearch) highlights — Phase 2 (SQL enrichment) never produces them.
  // Without this, enrichment meta overwrites Phase 1 highlights via ?? fallback,
  // causing highlights to disappear on cached (fast) responses.
  const meta = enrichmentData?.meta
    ? { ...enrichmentData.meta, highlights: mainQuery.data?.meta?.highlights }
    : mainQuery.data?.meta
  const isEnriching = needsEnrichment && enrichmentQuery.isFetching

  const isPending = isSearchPending || mainQuery.isPlaceholderData
  const isLoading = mainQuery.isLoading
  const hasFetchedOnce = mainQuery.isSuccess || mainQuery.isError
  const error = mainQuery.error ?? null

  // Manual refetch
  const refetch = useCallback(async () => {
    await mainQuery.refetch()
  }, [mainQuery])

  // Clear all
  const clearAll = useCallback(() => {
    setFilterValues({})
    setSearchValue('')
    setPage(1)
  }, [])

  // Page size change handler (also resets to page 1)
  const handleSetPageSize = useCallback((newPageSize: number) => {
    setPageSize(newPageSize)
    setPage(1)
  }, [])

  // Session sync: save state to sessionStorage when params change
  const isInitialMountRef = useRef(true)
  useEffect(() => {
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false
      return
    }

    if (!sessionSync?.enabled || !sessionSync.gridId) return

    saveSessionState(sessionSync.gridId, {
      page,
      pageSize,
      search: searchValue,
      sort: sortState,
      filters: filterValues
    })
  }, [sessionSync?.enabled, sessionSync?.gridId, page, pageSize, searchValue, sortState, filterValues])

  return {
    data,
    totalItems,
    isLoading,
    isPending,
    hasFetchedOnce,
    isEnriching,
    meta,
    error,
    page,
    pageSize,
    sortState,
    filterValues,
    searchValue,
    clientSideSort,
    setPage,
    setPageSize: handleSetPageSize,
    setSortState,
    setFilterValues,
    setSearchValue,
    refetch,
    clearAll
  }
}
