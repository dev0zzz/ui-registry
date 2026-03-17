'use client'

import { useState, useEffect, useRef, useMemo } from 'react'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { searchService } from '@/api/services/search.service'
import { ENTITY_CONFIGS } from '@/components/atomic/organisms/UnifiedSearch/config/entityConfigs'
import type { SearchResult } from '@/components/atomic/organisms/UnifiedSearch/config/types'
import type { SearchEntityType } from '@/components/atomic/atoms/EntityIcon'
import type { DataGridSearchField } from '../types'

const DEBOUNCE_MS = 250

interface UseFieldSearchOptions {
  field: DataGridSearchField
  preloadedResults?: SearchResult[]
  limit?: number
}

interface UseFieldSearchReturn {
  results: SearchResult[]
  isLoading: boolean
  query: string
  setQuery: (q: string) => void
}

/**
 * Entity-aware search hook for DataGrid multi-field search.
 *
 * - Preloaded entities (PVA, ADM, IDM): client-side filter on preloadedResults
 * - API-based entities (customer, supplier, product, etc.): Meilisearch via unifiedSearch
 */
export function useFieldSearch({
  field,
  preloadedResults,
  limit = 10,
}: UseFieldSearchOptions): UseFieldSearchReturn {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const debouncedQuery = useDebouncedValue(query, DEBOUNCE_MS)
  const requestIdRef = useRef(0)
  const abortControllerRef = useRef<AbortController | null>(null)

  const primaryEntity = field.searchEntities?.[0] ?? field.entityType
  const entityConfig = primaryEntity ? ENTITY_CONFIGS[primaryEntity] : null
  const isPreloaded = entityConfig?.preloaded === true

  // Client-side filtering for preloaded entities (PVA, ADM, IDM)
  const preloadedFiltered = useMemo(() => {
    if (!isPreloaded || !preloadedResults || debouncedQuery.length < 1) return []

    const q = debouncedQuery.toLowerCase()
    return preloadedResults
      .filter(
        (r) =>
          r.id.toLowerCase().includes(q) ||
          r.title.toLowerCase().includes(q) ||
          r.subtitle?.toLowerCase().includes(q)
      )
      .slice(0, limit)
  }, [isPreloaded, preloadedResults, debouncedQuery, limit])

  // API-based search for non-preloaded entities
  useEffect(() => {
    if (isPreloaded || !entityConfig || !primaryEntity) return
    if (debouncedQuery.length < (entityConfig.minSearchLength ?? 1)) {
      setResults([])
      setIsLoading(false)
      return
    }

    const currentRequestId = ++requestIdRef.current
    abortControllerRef.current?.abort()
    abortControllerRef.current = new AbortController()
    const signal = abortControllerRef.current.signal

    const performSearch = async (): Promise<void> => {
      setIsLoading(true)
      try {
        let searchResults: SearchResult[]

        // Prefer entity's own searchFn (e.g. order uses searchOrdersGrid instead of unifiedSearch)
        if (entityConfig.searchFn) {
          searchResults = await entityConfig.searchFn(debouncedQuery, signal)
        } else {
          const entities = [primaryEntity] as SearchEntityType[]
          const response = await searchService.unifiedSearch(debouncedQuery, entities, limit, signal)
          searchResults = []
          if (response.data?.data?.data) {
            for (const entityResults of Object.values(response.data.data.data)) {
              if (entityResults) searchResults.push(...entityResults)
            }
          }
        }

        if (currentRequestId === requestIdRef.current) {
          setResults(searchResults.slice(0, limit))
        }
      } catch (err) {
        if ((err as Error).name !== 'AbortError' && currentRequestId === requestIdRef.current) {
          setResults([])
        }
      } finally {
        if (currentRequestId === requestIdRef.current) {
          setIsLoading(false)
        }
      }
    }

    performSearch()

    return () => {
      abortControllerRef.current?.abort()
    }
  }, [debouncedQuery, entityConfig, isPreloaded, primaryEntity, limit])

  return {
    results: isPreloaded ? preloadedFiltered : results,
    isLoading: isPreloaded ? false : isLoading,
    query,
    setQuery,
  }
}
