'use client'

import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { searchService } from '@/api/services/search.service'
import { productService } from '@/api/services/product.service'
import type { SearchEntityType } from '@/components/atomic/atoms/EntityIcon'
import type { SearchResult } from '@/components/atomic/organisms/UnifiedSearch'
import {
  buildProductSearchResult,
  buildSyntheticResult,
} from '@/components/atomic/organisms/UnifiedSearch/config/entityConfigs'
import {
  findMatchingPatterns,
  looksLikeProductId,
} from '@/components/atomic/organisms/UnifiedSearch/utils/entityDetection'

const DEBOUNCE_MS = 250
const DEFAULT_LIMIT = 50

interface InlineFilterValues {
  [key: string]: string
}

interface UseSectionSearchOptions {
  entities: SearchEntityType[]
  limit?: number
  inlineFilterIds?: string[]
}

interface UseSectionSearchReturn {
  results: SearchResult[]
  isLoading: boolean
  query: string
  setQuery: (q: string) => void
  inlineFilterValues: InlineFilterValues
  setInlineFilterValue: (id: string, value: string) => void
  clearAll: () => void
  estimatedTotalHits: number
}

/**
 * Create synthetic "direkt öffnen" results for entity ID patterns.
 * E.g. typing "PR00262" shows "Artikelnummer direkt öffnen" immediately,
 * typing "123456" shows "Kundennummer direkt öffnen".
 */
function createSyntheticResults(
  query: string,
  enabledEntities: SearchEntityType[],
  existingResults: SearchResult[]
): SearchResult[] {
  const trimmed = query.trim()
  if (!trimmed) return []

  // Strip dashes for pattern matching (e.g. "1234-567" → "1234567")
  const normalized = trimmed.replace(/-/g, '')

  const matchingPatterns = findMatchingPatterns(normalized)
  const synthetic: SearchResult[] = []

  for (const pattern of matchingPatterns) {
    // Only create synthetic for entities this section searches
    if (!enabledEntities.includes(pattern.entityType)) continue

    // Don't duplicate if API already returned this exact ID
    const alreadyExists = existingResults.some(
      (r) => r.id === normalized && r.entityType === pattern.entityType
    )
    if (alreadyExists) continue

    synthetic.push(buildSyntheticResult(normalized, pattern.entityType))
  }

  return synthetic
}

export function useSectionSearch({
  entities,
  limit = DEFAULT_LIMIT,
  inlineFilterIds = [],
}: UseSectionSearchOptions): UseSectionSearchReturn {
  const [query, setQuery] = useState('')
  const [rawResults, setRawResults] = useState<SearchResult[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [estimatedTotalHits, setEstimatedTotalHits] = useState(0)
  const [inlineFilterValues, setInlineFilterValues] = useState<InlineFilterValues>(() => {
    const initial: InlineFilterValues = {}
    inlineFilterIds.forEach((id) => {
      initial[id] = ''
    })
    return initial
  })

  const debouncedQuery = useDebouncedValue(query, DEBOUNCE_MS)
  const requestIdRef = useRef(0)
  const abortControllerRef = useRef<AbortController | null>(null)

  const setInlineFilterValue = useCallback((id: string, value: string) => {
    setInlineFilterValues((prev) => ({ ...prev, [id]: value }))
  }, [])

  // Immediate synthetic results (before API responds)
  const immediateSyntheticResults = useMemo(
    () => createSyntheticResults(debouncedQuery, entities, []),
    [debouncedQuery, entities]
  )

  // Fetch results from Meilisearch
  useEffect(() => {
    if (debouncedQuery.length < 1) {
      setRawResults([])
      setEstimatedTotalHits(0)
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
        // Exact product lookup parallel to Meilisearch (fallback for sync gaps)
        const normalized = debouncedQuery.trim().replace(/-/g, '')
        const shouldLookupProduct = entities.includes('product') && looksLikeProductId(normalized)
        const exactLookupPromise = shouldLookupProduct
          ? productService.getDetails(normalized).catch(() => null)
          : Promise.resolve(null)

        const [response, exactResponse] = await Promise.all([
          searchService.unifiedSearch(debouncedQuery, entities, limit, signal),
          exactLookupPromise,
        ])

        if (currentRequestId === requestIdRef.current && response.data?.data?.data) {
          const responseData = response.data.data
          const allResults: SearchResult[] = []
          for (const entityResults of Object.values(responseData.data)) {
            if (entityResults) {
              allResults.push(...entityResults)
            }
          }

          // Inject exact match if Meilisearch missed it
          if (exactResponse?.data?.data) {
            const exact = exactResponse.data.data
            const alreadyExists = allResults.some((r) => r.id === exact.id)
            if (!alreadyExists) {
              allResults.unshift(buildProductSearchResult(exact))
            }
          }

          setRawResults(allResults)

          let totalHits = 0
          for (const n of Object.values(responseData.totalHits ?? {})) {
            totalHits += n ?? 0
          }
          setEstimatedTotalHits(totalHits)
        }
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          console.warn('[SplitSearchBar] Search failed:', err)
        }
      } finally {
        if (currentRequestId === requestIdRef.current) {
          setIsLoading(false)
        }
      }
    }

    performSearch()

    return (): void => {
      abortControllerRef.current?.abort()
    }
  }, [debouncedQuery, entities, limit])

  // Merge synthetic + API results
  // Synthetic appear instantly; API results replace them when they arrive
  const mergedResults = useMemo(() => {
    const apiIds = new Set(rawResults.map((r) => `${r.entityType}-${r.id}`))
    const unreplacedSynthetic = immediateSyntheticResults.filter(
      (s) => !apiIds.has(`${s.entityType}-${s.id}`)
    )
    // Synthetic first (instant feedback), then API results
    return [...unreplacedSynthetic, ...rawResults]
  }, [rawResults, immediateSyntheticResults])

  // Apply client-side inline filters (PLZ, ADM)
  const filteredResults = mergedResults.filter((r) => {
    const plzFilter = inlineFilterValues['plz']?.trim()
    const admFilter = inlineFilterValues['adm']?.trim()

    if (plzFilter && !r.description?.startsWith(plzFilter)) {
      return false
    }
    if (admFilter && r.secondaryBadge !== admFilter) {
      return false
    }

    return true
  })

  const clearAll = useCallback(() => {
    setQuery('')
    setInlineFilterValues((prev) => {
      const cleared: InlineFilterValues = {}
      for (const key of Object.keys(prev)) {
        cleared[key] = ''
      }
      return cleared
    })
  }, [])

  return {
    results: filteredResults,
    isLoading,
    query,
    setQuery,
    inlineFilterValues,
    setInlineFilterValue,
    clearAll,
    estimatedTotalHits,
  }
}
