/**
 * useContextualSearchResults Hook
 *
 * Alternative to useSearchResults that fetches search results from the grid's
 * getDistinct endpoint instead of global API endpoints.
 *
 * This enables contextual search - showing only values that exist in the
 * current filtered dataset (e.g., only customers that have sales for this product).
 *
 * @example
 * ```tsx
 * const { results, isLoading } = useContextualSearchResults({
 *   query: searchText,
 *   enabledEntities: ['customer', 'adm'],
 *   gridService: gridService.sells,
 *   contextFilters: { artikelNummer: productId },
 * })
 * ```
 */

'use client'

import { useState, useEffect, useRef, useMemo } from 'react'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import type { SearchEntityType } from '@/components/atomic/atoms/EntityIcon'
import type { SearchResult, GroupedSearchResults, UseSearchResultsReturn } from '../../UnifiedSearch/config/types'
import type { GridService, DistinctValueDto } from '@/api/services/grid.service'

// ============================================
// Constants
// ============================================

const DEFAULT_DEBOUNCE_MS = 300
const DEFAULT_MIN_LENGTH = 1
const DEFAULT_MAX_RESULTS_PER_GROUP = 10

/**
 * Mapping from SearchEntityType to the field name used in getDistinct endpoint
 */
const ENTITY_FIELD_MAP: Partial<Record<SearchEntityType, string>> = {
  customer: 'adrNr',
  adm: 'adm',
  idm: 'idm',
  companyGroup: 'konzern',
  salesOrder: 'auftragsNummer',
  invoice: 'fakturenNummer',
  deliveryNote: 'lskNummer'
}

/**
 * Convert DistinctValueDto to SearchResult
 */
function distinctValueToSearchResult(dto: DistinctValueDto, entityType: SearchEntityType): SearchResult {
  return {
    id: dto.value,
    title: dto.value,
    subtitle: dto.label ?? undefined,
    entityType
  }
}

// ============================================
// Types
// ============================================

export interface UseContextualSearchResultsOptions {
  /** Search query */
  query: string
  /** Entity types to search */
  enabledEntities: SearchEntityType[]
  /** Grid service with getDistinct method. Can be undefined - hook will be no-op. */
  gridService?: GridService<unknown>
  /** Context filters to pass to getDistinct (same as grid filters) */
  contextFilters?: Record<string, string | number | boolean | undefined>
  /** Debounce delay in ms */
  debounceMs?: number
  /** Minimum query length to trigger search */
  minLength?: number
  /** Maximum results per entity group */
  maxResultsPerGroup?: number
}

// ============================================
// Hook
// ============================================

export function useContextualSearchResults({
  query,
  enabledEntities,
  gridService,
  contextFilters,
  debounceMs = DEFAULT_DEBOUNCE_MS,
  minLength = DEFAULT_MIN_LENGTH,
  maxResultsPerGroup = DEFAULT_MAX_RESULTS_PER_GROUP
}: UseContextualSearchResultsOptions): UseSearchResultsReturn {
  // Debounced query
  const debouncedQuery = useDebouncedValue(query, debounceMs)

  // State
  const [results, setResults] = useState<GroupedSearchResults>({})
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  // Request tracking for race condition prevention
  const requestIdRef = useRef(0)
  const abortControllerRef = useRef<AbortController | null>(null)

  // Check if grid service supports getDistinct
  const supportsDistinct = !!gridService?.getDistinct

  // Stabilize contextFilters to prevent infinite loops
  // (Object references change on every render even if content is the same)
  const contextFiltersKey = JSON.stringify(contextFilters ?? {})
  const stableContextFilters = useMemo(
    () => JSON.parse(contextFiltersKey) as Record<string, unknown>,
    [contextFiltersKey]
  )

  // Filter enabled entities to only those that have a field mapping
  const supportedEntities = useMemo(() => {
    return enabledEntities.filter((entityType) => entityType !== 'freeText' && ENTITY_FIELD_MAP[entityType])
  }, [enabledEntities])

  // Main search effect
  useEffect(() => {
    // Skip if getDistinct is not supported
    if (!supportsDistinct) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- resetting state based on external search capability check
      setResults({})
      setIsLoading(false)
      return
    }

    // Skip if query too short
    if (debouncedQuery.length < minLength) {
      setResults({})
      setIsLoading(false)
      return
    }

    // Skip if no supported entities
    if (supportedEntities.length === 0) {
      setResults({})
      setIsLoading(false)
      return
    }

    // Increment request ID and abort previous
    const currentRequestId = ++requestIdRef.current
    abortControllerRef.current?.abort()
    abortControllerRef.current = new AbortController()
    const signal = abortControllerRef.current.signal

    const performSearch = async () => {
      setIsLoading(true)
      setError(null)

      try {
        const newResults: GroupedSearchResults = {}

        // Fetch distinct values for each supported entity type in parallel
        const searchPromises = supportedEntities.map(async (entityType) => {
          const field = ENTITY_FIELD_MAP[entityType]
          if (!field) return { entityType, results: [] as SearchResult[] }

          try {
            const response = await gridService.getDistinct!(
              {
                field,
                query: debouncedQuery,
                limit: maxResultsPerGroup,
                ...stableContextFilters
              },
              signal
            )

            if (response.data.data) {
              const searchResults = response.data.data.map((dto) => distinctValueToSearchResult(dto, entityType))
              return { entityType, results: searchResults }
            }

            return { entityType, results: [] as SearchResult[] }
          } catch (err) {
            // Silently fail individual entity searches
            if ((err as Error).name !== 'AbortError') {
              console.warn(`Contextual search failed for ${entityType}:`, err)
            }
            return { entityType, results: [] as SearchResult[] }
          }
        })

        // Wait for all searches
        const settledResults = await Promise.allSettled(searchPromises)

        settledResults.forEach((settled) => {
          if (settled.status === 'fulfilled') {
            const { entityType, results: entityResults } = settled.value
            if (entityResults.length > 0) {
              newResults[entityType] = entityResults
            }
          }
        })

        // Only update if this is still the current request
        if (currentRequestId === requestIdRef.current) {
          setResults(newResults)
          setIsLoading(false)
        }
      } catch (err) {
        if (currentRequestId === requestIdRef.current) {
          if ((err as Error).name !== 'AbortError') {
            setError(err as Error)
          }
          setIsLoading(false)
        }
      }
    }

    performSearch()

    // Cleanup: abort on unmount or query change
    return () => {
      abortControllerRef.current?.abort()
    }
  }, [
    supportsDistinct,
    debouncedQuery,
    supportedEntities,
    minLength,
    maxResultsPerGroup,
    stableContextFilters,
    gridService
  ])

  return {
    results,
    isLoading,
    error,
    estimatedTotalHits: {}
  }
}
