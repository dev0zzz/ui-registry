/**
 * Grid Service Adapter
 *
 * Bridges the legacy GridService pattern with the new DataGrid useDataGridFetch hook.
 * Converts GridFetchParams → GridRequest and GridResponse → GridFetchResult.
 */

import type { GridService } from '@/api/services/grid.service'
import type { GridRequest } from '@/api/request/gridRequest'
import type { GridFetchFn, GridFetchParams, GridFetchResult, DataGridRowBase } from '../types'
import { searchService, withMeilisearchRetry, type MeilisearchGridSearchParams } from '@/api/services/search.service'
import type { MeilisearchGridSearchFn } from '../types'

// ============================================
// Helpers
// ============================================

/**
 * Configuration for grid adapter
 */
export interface GridAdapterConfig {
  /** Default sort column */
  defaultSortColumn?: string
  /** Default sort direction */
  defaultSortDirection?: 'asc' | 'desc'
  /** Static filters that are always applied */
  staticFilters?: Record<string, string | number | boolean>
  /** Default filter values - ALWAYS applied as base (merged with params.filters) */
  defaultFilters?: Record<string, unknown>
  /** Transform filters before sending (e.g., rename keys) */
  transformFilters?: (filters: Record<string, unknown>) => Record<string, unknown>
  /** Search parameter name to use (default: 'name'). Set to false to disable search. */
  searchParamName?: string | false
  /** Map frontend column names (camelCase) to backend column names (PascalCase) for sorting */
  sortColumnMapping?: Record<string, string>
  /** Use Meilisearch for free-text search (typo-tolerant, relevance-ranked) */
  useMeilisearchForFreeText?: boolean
  /** Map filter keys to Meilisearch grid endpoint parameter names */
  meilisearchFilterMapping?: Record<string, string>
  /** Filter keys that MUST go through SQL (Meilisearch can't handle them, e.g. StartsWith matching).
   * When filter-only queries (no free-text) have any of these keys active, the SQL path is used instead of Meilisearch. */
  sqlOnlyFilterKeys?: string[]
  /** Columns the Meilisearch endpoint can sort by. If sort column is not in this list, fall back to SQL. */
  meilisearchSortableColumns?: string[]
  /** Timeout in ms for the Meilisearch call before falling back to SQL (default: 15000) */
  meilisearchTimeoutMs?: number
  /** Transform the raw API response data before returning (e.g., flatten nested structures) */
  transformResponse?: (data: unknown) => unknown[]
  /**
   * Enable progressive enrichment for Meilisearch searches.
   * Phase 1: Return Meilisearch preview data immediately (~50ms) with meta.isPreview=true
   * Phase 2: useDataGridFetch auto-triggers a full SQL fetch to enrich all columns
   */
  progressiveEnrichment?: boolean
  /**
   * Custom Meilisearch grid search function for this entity.
   * Defaults to searchService.searchProductsGrid if not specified.
   * Use this to point different grids at their own Meilisearch endpoints.
   */
  meilisearchGridSearchFn?: MeilisearchGridSearchFn
  /**
   * Transform the search query before sending to Meilisearch.
   * Useful for auto-prefixing (e.g. "26001700" → "BE26001700" for orders).
   */
  searchQueryTransform?: (query: string) => string
}

/**
 * Capitalizes the first character of a string.
 * Used as fallback when no explicit sortColumnMapping is provided.
 */
function capitalizeFirst(str: string): string {
  if (!str) return str
  return str.charAt(0).toUpperCase() + str.slice(1)
}

/**
 * Creates a GridFetchFn from a legacy GridService
 *
 * @example
 * ```tsx
 * const fetchProducts = createGridAdapter(gridService.products, {
 *   defaultSortColumn: 'id',
 *   staticFilters: { status: 'Aktiv' }
 * })
 *
 * const gridData = useDataGridFetch({ fetchData: fetchProducts })
 * ```
 */
export function createGridAdapter<T extends DataGridRowBase>(
  service: GridService<T>,
  config: GridAdapterConfig = {}
): GridFetchFn<T> {
  const {
    defaultSortColumn = 'id',
    defaultSortDirection = 'asc',
    staticFilters = {},
    defaultFilters = {},
    transformFilters,
    searchParamName = 'name',
    sortColumnMapping = {},
    useMeilisearchForFreeText = false,
    meilisearchFilterMapping = {},
    meilisearchSortableColumns,
    meilisearchTimeoutMs = 15000,
    transformResponse,
    progressiveEnrichment = false,
    meilisearchGridSearchFn,
    sqlOnlyFilterKeys = [],
    searchQueryTransform
  } = config

  // Pre-compute default filter keys (pre-transform) to detect "non-default" active filters
  // Uses pre-transform keys so casing matches inputFilters (camelCase), not filtersToApply (PascalCase)
  const defaultFilterKeySet = new Set(Object.keys(defaultFilters))

  return async (params: GridFetchParams): Promise<GridFetchResult<T>> => {
    // Build GridRequest from GridFetchParams
    const frontendColumn = params.sort?.column ?? defaultSortColumn

    // Map to backend column name: explicit mapping > auto-capitalize fallback
    const sortColumn = sortColumnMapping[frontendColumn] ?? capitalizeFirst(frontendColumn)

    // Merge defaultFilters with params.filters (params.filters overrides defaults)
    // This ensures defaults are ALWAYS applied, even before React state is synced
    const inputFilters = {
      ...defaultFilters,
      ...(params.filters ?? {})
    }

    const filtersToApply = transformFilters ? transformFilters(inputFilters) : inputFilters

    // Create abort signal handling
    const signal = params.signal ?? new AbortController().signal

    // ============================================
    // Meilisearch path: used for free-text search AND filter-only queries
    // Filter-only: when entity filters (family, supplier, etc.) are set without free-text,
    // Meilisearch handles filtering natively — much faster than SQL on large tables
    // ============================================
    const canMeilisearchSort =
      !meilisearchSortableColumns || !sortColumn || meilisearchSortableColumns.includes(sortColumn)

    // Detect non-default active filters (entity filters like artFamilyCd, supplier, etc.)
    const hasNonDefaultFilters =
      inputFilters &&
      Object.keys(inputFilters).some((key) => {
        const v = inputFilters[key]
        return v !== undefined && v !== '' && !defaultFilterKeySet.has(key)
      })

    // Check if any active filter requires SQL (can't be handled by Meilisearch)
    // SQL-only filters at their default values (e.g., dateFrom/dateTo defaults) should NOT block Meilisearch,
    // because the backend post-filters via GetByIdsAsync and count comes from SQL anyway.
    // Only block Meilisearch when the user has CHANGED a SQL-only filter from its default.
    const hasActiveSqlOnlyFilter =
      sqlOnlyFilterKeys.length > 0 &&
      sqlOnlyFilterKeys.some((key) => {
        const value = inputFilters[key]
        if (value === undefined || value === '') return false
        const defaultValue = defaultFilters[key]
        if (defaultValue !== undefined && value === defaultValue) return false
        return true
      })

    // Use Meilisearch when:
    // 1. Free-text search is present (existing behavior), OR
    // 2. Filter-only: non-default filters are active AND none require SQL, OR
    // 3. Progressive enrichment: always use Meilisearch for fast preview, even on initial load
    const useMeilisearch =
      useMeilisearchForFreeText &&
      searchParamName !== false &&
      // Free-text: IMMER Meilisearch (Backend post-filtert SQL-only via GetByIdsAsync)
      (params.search ||
        // Filter-only / Progressive Enrichment: NUR wenn keine SQL-only Filter aktiv
        (!hasActiveSqlOnlyFilter && (hasNonDefaultFilters || progressiveEnrichment)))

    if (useMeilisearch) {
      try {
        // Only send sort if Meilisearch supports it, otherwise rely on relevance ranking
        // (relevance-ranked results are better than DB sort for free-text search)
        const searchQuery = searchQueryTransform && params.search ? searchQueryTransform(params.search) : (params.search || '')
        const meilisearchParams: MeilisearchGridSearchParams = {
          q: searchQuery,
          page: params.page,
          pageSize: params.pageSize,
          ...(canMeilisearchSort ? { sortColumn, sortDirection: params.sort?.direction ?? defaultSortDirection } : {})
        }

        // Map grid filters to Meilisearch endpoint parameters
        const meilisearchExtra: Record<string, unknown> = {}
        if (filtersToApply) {
          Object.entries(filtersToApply).forEach(([key, value]) => {
            if (value !== undefined && value !== '') {
              const mappedKey = meilisearchFilterMapping[key] ?? key
              meilisearchExtra[mappedKey] = value
            }
          })
        }

        // Apply static filters
        Object.entries(staticFilters).forEach(([key, value]) => {
          const mappedKey = meilisearchFilterMapping[key] ?? key
          meilisearchExtra[mappedKey] = value
        })

        Object.assign(meilisearchParams, meilisearchExtra)

        // Progressive enrichment: Phase 1 uses mode=preview (Meilisearch only, ~50ms)
        // Phase 2 (triggered by useDataGridFetch) uses mode=full (Meilisearch IDs → SQL)
        const isPreviewFetch = progressiveEnrichment && params._mode !== 'full'
        const isEnrichmentFetch = progressiveEnrichment && params._mode === 'full'
        if (progressiveEnrichment) {
          meilisearchParams.mode = isPreviewFetch ? 'preview' : 'full'
        }

        // Combine caller's abort signal with a timeout so we fall back to SQL quickly
        // Preview fetches get a generous 30s timeout for Meilisearch cold-start scenarios
        // (warm Meilisearch responds in ~11ms, so 30s doesn't hurt normal operation)
        // Skip timeout for enrichment fetches (SQL enrichment takes 5-15s in dev, timeout would abort it)
        const timeoutController = new AbortController()
        const skipTimeout = isEnrichmentFetch
        const effectiveTimeout = isPreviewFetch
          ? params.search
            ? 30000
            : 3000 // With search: tolerate cold-start. Without: fast SQL fallback
          : meilisearchTimeoutMs
        const timeoutId = skipTimeout ? null : setTimeout(() => timeoutController.abort(), effectiveTimeout)
        const onCallerAbort = () => timeoutController.abort()
        signal.addEventListener('abort', onCallerAbort)

        let response
        try {
          const searchFn = meilisearchGridSearchFn ?? searchService.searchProductsGrid
          response = await withMeilisearchRetry(() => searchFn<T>(meilisearchParams, timeoutController.signal))
        } finally {
          if (timeoutId !== null) clearTimeout(timeoutId)
          signal.removeEventListener('abort', onCallerAbort)
        }

        if (response.data?.success === false) {
          throw new Error(response.data.message || 'Meilisearch grid API returned error')
        }

        const result = response.data?.data
        const meta = {
          ...(result?.highlights ? { highlights: result.highlights } : {}),
          ...(isPreviewFetch ? { isPreview: true } : {})
        }
        return {
          data: (result?.data ?? []) as T[],
          totalItems: result?.totalItems ?? 0,
          meta: Object.keys(meta).length > 0 ? meta : undefined
        }
      } catch (error) {
        if (signal.aborted) {
          throw error
        }
        const errMsg = error instanceof Error ? error.message : String(error)
        const errName = error instanceof Error ? error.name : 'Unknown'
        console.warn(
          `[createGridAdapter] Meilisearch preview failed, falling back to SQL. Error: ${errMsg} Type: ${errName}`
        )

        // Free-text search: no SQL fallback (324k rows LIKE = guaranteed timeout)
        if (params.search) {
          throw new Error('Volltextsuche momentan nicht verfügbar. Bitte versuchen Sie es erneut.')
        }
        // Progressive enrichment / filter-only: fall through to SQL path
        console.info('[createGridAdapter] Falling back to SQL path')
      }
    }

    // ============================================
    // Standard SQL path
    // ============================================
    const request: GridRequest = {
      page: params.page,
      pageSize: String(params.pageSize),
      sortColumn,
      sortDirection: params.sort?.direction ?? defaultSortDirection
    }

    // Dynamic filters first
    if (filtersToApply) {
      Object.entries(filtersToApply).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          request[key] = value
        }
      })
    }

    // staticFilters LAST - they always win and cannot be overridden by user actions
    // This ensures entity-context filters (e.g., customerId on detail tabs) are never lost
    Object.entries(staticFilters).forEach(([key, value]) => {
      request[key] = value
    })

    // Apply search - only send if there's a search value
    // Note: Some backends (e.g. campaignCustomers) require searchText even when empty -
    // for those grids, add searchText: '' to staticFilters instead
    if (params.search && searchParamName !== false) {
      request[searchParamName] = params.search
    }

    // Build count request (follows AG Grid pattern: page 0, no sort)
    const countRequest: GridRequest = {
      ...request,
      page: 0,
      sortColumn: '',
      sortDirection: ''
    }

    try {
      // Fetch data and count in parallel
      const [dataResponse, countResponse] = await Promise.all([
        service.getAllPaged(request, signal),
        service.getCount(countRequest, signal)
      ])

      // Validate API responses — backend returns HTTP 200 with { success: false } on errors
      if (dataResponse.data?.success === false) {
        throw new Error(dataResponse.data.message || 'API returned error')
      }
      if (countResponse.data?.success === false) {
        throw new Error(countResponse.data.message || 'Count API returned error')
      }

      // Extract data from response (apply transformResponse for nested structures)
      const rawData = dataResponse.data?.data
      const data = transformResponse ? transformResponse(rawData) : (rawData ?? [])
      const totalItems = countResponse.data?.data ?? data.length

      return {
        data: data as T[],
        totalItems
      }
    } catch (error) {
      // Re-throw abort/canceled errors to be handled by the hook
      if (error instanceof Error && (error.name === 'AbortError' || error.name === 'CanceledError')) {
        throw error
      }
      // Also check axios error code
      if (
        error &&
        typeof error === 'object' &&
        'code' in error &&
        (error as { code?: string }).code === 'ERR_CANCELED'
      ) {
        throw error
      }

      // Log error for debugging (not for canceled requests)
      if (process.env.NODE_ENV === 'development') {
        console.error('[createGridAdapter] Error:', error)
        if (error && typeof error === 'object' && 'response' in error) {
          const axiosError = error as { response?: { data?: unknown; status?: number } }
          console.error('[createGridAdapter] Response:', axiosError.response?.data)
          console.error('[createGridAdapter] Status:', axiosError.response?.status)
        }
      }

      // Re-throw other errors
      throw error
    }
  }
}

/**
 * Creates a simple client-side filter function for DataGrid
 * Useful for filtering data that's already loaded
 */
export function createClientFilter<T extends DataGridRowBase>(
  data: T[],
  filters: Record<string, unknown>,
  searchValue?: string,
  searchFields: (keyof T)[] = ['name' as keyof T]
): T[] {
  let filtered = [...data]

  // Apply filters
  Object.entries(filters).forEach(([key, value]) => {
    if (value === undefined || value === '') return

    filtered = filtered.filter((item) => {
      const itemValue = item[key as keyof T]
      if (typeof value === 'boolean') {
        return itemValue === value
      }
      if (typeof value === 'string') {
        // Handle comma-separated multiselect values
        if (value.includes(',')) {
          const values = value.split(',')
          return values.includes(String(itemValue))
        }
        return String(itemValue).toLowerCase().includes(value.toLowerCase())
      }
      return itemValue === value
    })
  })

  // Apply search
  if (searchValue) {
    const searchLower = searchValue.toLowerCase()
    filtered = filtered.filter((item) =>
      searchFields.some((field) => {
        const fieldValue = item[field]
        return fieldValue && String(fieldValue).toLowerCase().includes(searchLower)
      })
    )
  }

  return filtered
}
