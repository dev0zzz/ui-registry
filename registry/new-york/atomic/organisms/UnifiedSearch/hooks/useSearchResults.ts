/**
 * useSearchResults Hook
 *
 * Handles search result fetching with:
 * - Debounced search query
 * - Parallel API calls via Promise.allSettled
 * - AbortController for request cancellation
 * - ADM/IDM client-side filtering from preloaded data
 */

'use client'

import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { useGetMyAdmNrs } from '@/hooks/requests/useGetMyAdmNrs'
import { useGetMyIdmNrs } from '@/hooks/requests/useGetMyIdmNrs'
import { useGetPvas } from '@/hooks/requests/useGetPvas'
import { ResourceType } from '@/models/permissionType'
import type { SearchEntityType } from '@/components/atomic/atoms/EntityIcon'
import type { SearchResult, GroupedSearchResults, UseSearchResultsReturn } from '../config/types'
import { searchService, withMeilisearchRetry } from '@/api/services/search.service'
import { productService } from '@/api/services/product.service'
import { ENTITY_CONFIGS, buildProductSearchResult, buildSyntheticResult } from '../config/entityConfigs'
import {
  looksLikeProductId,
  looksLikeCustomerId,
  looksLikeCompanyGroupId,
  looksLikeSupplierId,
  looksLikeFamilyNumber,
  looksLikeDeliveryNoteId,
  looksLikeSalesOrderId,
  looksLikeInvoiceId
} from '../utils/entityDetection'

// ============================================
// Constants
// ============================================

const DEFAULT_DEBOUNCE_MS = 250
const DEFAULT_MIN_LENGTH = 1
const DEFAULT_MAX_RESULTS_PER_GROUP = 100

// ============================================
// Synthetic Result Helpers
// ============================================

/**
 * Create synthetic results when input matches entity ID patterns.
 * This ensures users see results even when the API autocomplete doesn't return exact matches.
 */
function createSyntheticResults(
  query: string,
  enabledEntities: SearchEntityType[],
  existingResults: GroupedSearchResults
): GroupedSearchResults {
  const trimmed = query.trim()
  const synthetic: GroupedSearchResults = {}

  // Product: 7 chars (2 alphanumeric + 5 digits)
  if (enabledEntities.includes('product') && looksLikeProductId(trimmed)) {
    // Only add if not already in results
    const hasExactMatch = existingResults.product?.some((r) => r.id === trimmed)
    if (!hasExactMatch) {
      synthetic.product = [
        buildSyntheticResult(trimmed, 'product'),
        ...(existingResults.product || [])
      ]
    }
  }

  // Customer: 6 digits (not starting with 55)
  if (enabledEntities.includes('customer') && looksLikeCustomerId(trimmed) && !looksLikeCompanyGroupId(trimmed)) {
    const hasExactMatch = existingResults.customer?.some((r) => r.id === trimmed)
    if (!hasExactMatch) {
      synthetic.customer = [
        buildSyntheticResult(trimmed, 'customer'),
        ...(existingResults.customer || [])
      ]
    }
  }

  // Company Group: 55xxxx
  if (enabledEntities.includes('companyGroup') && looksLikeCompanyGroupId(trimmed)) {
    const hasExactMatch = existingResults.companyGroup?.some((r) => r.id === trimmed)
    if (!hasExactMatch) {
      synthetic.companyGroup = [
        {
          id: trimmed,
          title: trimmed,
          subtitle: 'Konzernkunde direkt öffnen',
          entityType: 'companyGroup'
        },
        ...(existingResults.companyGroup || [])
      ]
    }
  }

  // Family: 4 digits, 2 letters + 2 digits, or BR** wildcard pattern
  if (enabledEntities.includes('family') && looksLikeFamilyNumber(trimmed)) {
    // Normalize: remove wildcards, uppercase (BR** → BR, br12 → BR12)
    const normalizedFamily = trimmed.replace(/\*/g, '').toUpperCase()
    const hasExactMatch = existingResults.family?.some((r) => r.id === normalizedFamily)
    if (!hasExactMatch) {
      synthetic.family = [
        {
          id: normalizedFamily,
          title: normalizedFamily,
          subtitle: `Artikelfamilie "${normalizedFamily}*" filtern`,
          entityType: 'family'
        },
        ...(existingResults.family || [])
      ]
    }
  }

  // Supplier: 1-6 digits (lower priority, only if nothing else matches)
  // Exclude family (4 digits) from supplier detection
  if (
    enabledEntities.includes('supplier') &&
    looksLikeSupplierId(trimmed) &&
    !looksLikeProductId(trimmed) &&
    !looksLikeCustomerId(trimmed) &&
    !looksLikeFamilyNumber(trimmed)
  ) {
    const hasExactMatch = existingResults.supplier?.some((r) => r.id === trimmed)
    if (!hasExactMatch) {
      synthetic.supplier = [
        {
          id: trimmed,
          title: trimmed,
          subtitle: 'Lieferantennummer direkt öffnen',
          entityType: 'supplier'
        },
        ...(existingResults.supplier || [])
      ]
    }
  }

  // Delivery Note: L or LS + numbers
  if (enabledEntities.includes('deliveryNote') && looksLikeDeliveryNoteId(trimmed)) {
    const hasExactMatch = existingResults.deliveryNote?.some((r) => r.id === trimmed)
    if (!hasExactMatch) {
      synthetic.deliveryNote = [
        {
          id: trimmed,
          title: trimmed,
          subtitle: 'Lieferschein direkt filtern',
          entityType: 'deliveryNote'
        },
        ...(existingResults.deliveryNote || [])
      ]
    }
  }

  // Sales Order: AU + numbers
  if (enabledEntities.includes('salesOrder') && looksLikeSalesOrderId(trimmed)) {
    const hasExactMatch = existingResults.salesOrder?.some((r) => r.id === trimmed)
    if (!hasExactMatch) {
      synthetic.salesOrder = [
        {
          id: trimmed,
          title: trimmed,
          subtitle: 'Auftrag direkt filtern',
          entityType: 'salesOrder'
        },
        ...(existingResults.salesOrder || [])
      ]
    }
  }

  // Invoice: AR + numbers
  if (enabledEntities.includes('invoice') && looksLikeInvoiceId(trimmed)) {
    const hasExactMatch = existingResults.invoice?.some((r) => r.id === trimmed)
    if (!hasExactMatch) {
      synthetic.invoice = [
        {
          id: trimmed,
          title: trimmed,
          subtitle: 'Rechnung direkt filtern',
          entityType: 'invoice'
        },
        ...(existingResults.invoice || [])
      ]
    }
  }

  return synthetic
}

// ============================================
// Mock Data (für Storybook)
// ============================================

const MOCK_RESULTS: GroupedSearchResults = {
  customer: [
    { id: '12345', title: '12345', subtitle: 'Spiral Reihs & Co. KG', description: 'München', entityType: 'customer' },
    { id: '67890', title: '67890', subtitle: 'Beispiel Kunde GmbH', description: 'Berlin', entityType: 'customer' },
    { id: '11111', title: '11111', subtitle: 'Test Firma AG', description: 'Hamburg', entityType: 'customer' }
  ],
  product: [
    {
      id: 'ART001',
      title: 'ART001',
      subtitle: 'Spiralbohrer HSS 6mm',
      image: '/placeholder-product.png',
      entityType: 'product'
    },
    { id: 'ART002', title: 'ART002', subtitle: 'Fräser VHM 10mm', entityType: 'product' }
  ],
  supplier: [
    { id: 'SUP001', title: 'SUP001', subtitle: 'Werkzeug Lieferant GmbH', entityType: 'supplier' },
    { id: 'SUP002', title: 'SUP002', subtitle: 'Stahl Handel AG', entityType: 'supplier' }
  ],
  adm: [
    { id: 'ADM001', title: 'ADM001', subtitle: 'Max Mustermann', entityType: 'adm' },
    { id: 'ADM002', title: 'ADM002', subtitle: 'Erika Muster', entityType: 'adm' }
  ],
  idm: [{ id: 'IDM001', title: 'IDM001', subtitle: 'Technischer Innendienst', entityType: 'idm' }],
  contact: [{ id: 'CON001', title: 'Hans Schmidt', subtitle: 'hans@example.com • +49 123 456', entityType: 'contact' }],
  offer: [{ id: 'ANG-2024-001', title: 'ANG-2024-001', subtitle: 'Spiral Reihs & Co. KG', entityType: 'offer' }]
}

// ============================================
// Types
// ============================================

interface UseSearchResultsOptions {
  /** Search query */
  query: string
  /** Entity types to search */
  enabledEntities: SearchEntityType[]
  /** Debounce delay in ms */
  debounceMs?: number
  /** Minimum query length to trigger search */
  minLength?: number
  /** Maximum results per entity group */
  maxResultsPerGroup?: number
  /** Resource type for ADM/IDM (optional) */
  resource?: ResourceType
  /** Use mock data instead of API (for Storybook) */
  useMockData?: boolean
}

// ============================================
// Hook
// ============================================

export function useSearchResults({
  query,
  enabledEntities,
  debounceMs = DEFAULT_DEBOUNCE_MS,
  minLength = DEFAULT_MIN_LENGTH,
  maxResultsPerGroup = DEFAULT_MAX_RESULTS_PER_GROUP,
  resource,
  useMockData = false
}: UseSearchResultsOptions): UseSearchResultsReturn {
  // Debounced query
  const debouncedQuery = useDebouncedValue(query, debounceMs)

  // State - must be declared before any early returns
  const [results, setResults] = useState<GroupedSearchResults>({})
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const [estimatedTotalHits, setEstimatedTotalHits] = useState<Partial<Record<SearchEntityType, number>>>({})

  // Request tracking for race condition prevention
  const requestIdRef = useRef(0)
  const abortControllerRef = useRef<AbortController | null>(null)

  // ADM/IDM/PVA preloaded data (always call hooks, even in mock mode)
  // Default to 'Customer' resource if ADM/IDM is enabled but no resource specified
  const needsAdmIdmResource = enabledEntities.includes('adm') || enabledEntities.includes('idm')
  const effectiveResource = resource ?? (needsAdmIdmResource ? 'Customer' : undefined)
  const { mappedAdmNrs, isLoadingAdmNrs } = useGetMyAdmNrs(effectiveResource)
  const { mappedIdmNrs, isLoadingIdmNrs } = useGetMyIdmNrs(effectiveResource)
  const { mappedPvas, isLoadingPvas } = useGetPvas()

  // Mock data mode for Storybook
  const mockResults = useMemo(() => {
    if (!useMockData || debouncedQuery.length < minLength) return {}

    const lowerQuery = debouncedQuery.toLowerCase()
    const filtered: GroupedSearchResults = {}

    enabledEntities.forEach((entityType) => {
      const mockData = MOCK_RESULTS[entityType]
      if (!mockData) return

      const matches = mockData.filter(
        (item) =>
          item.title.toLowerCase().includes(lowerQuery) ||
          item.subtitle?.toLowerCase().includes(lowerQuery) ||
          item.description?.toLowerCase().includes(lowerQuery)
      )

      if (matches.length > 0) {
        filtered[entityType] = matches.slice(0, maxResultsPerGroup)
      }
    })

    return filtered
  }, [useMockData, debouncedQuery, enabledEntities, minLength, maxResultsPerGroup])

  // Synthetic results calculated IMMEDIATELY (before API calls complete)
  // This ensures users see "Kundennummer/Artikelnummer direkt öffnen" instantly
  // for recognized patterns, without waiting for slow API calls
  const immediateSyntheticResults = useMemo(() => {
    if (useMockData || debouncedQuery.length < minLength) return {}
    return createSyntheticResults(debouncedQuery, enabledEntities, {})
  }, [useMockData, debouncedQuery, enabledEntities, minLength])

  // Filter ADM/IDM client-side
  const filterPreloadedData = useCallback(
    (data: { key: string; value: string }[], searchQuery: string, entityType: SearchEntityType): SearchResult[] => {
      if (!searchQuery) return []

      const lowerQuery = searchQuery.toLowerCase()
      return data
        .filter((item) => item.key.toLowerCase().includes(lowerQuery) || item.value.toLowerCase().includes(lowerQuery))
        .slice(0, maxResultsPerGroup)
        .map((item) => ({
          id: item.key,
          title: item.key,
          subtitle: item.value,
          entityType
        }))
    },
    [maxResultsPerGroup]
  )

  // Main search effect
  useEffect(() => {
    // Skip API calls in mock mode
    if (useMockData) return

    // Skip if query too short
    if (debouncedQuery.length < minLength) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clearing results when search query is below minimum length
      setResults({})
      setEstimatedTotalHits({})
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

        // Separate preloaded (ADM/IDM) vs API entities, excluding freeText
        const searchableEntities = enabledEntities.filter((e) => e !== 'freeText')
        const preloadedEntities = searchableEntities.filter((e) => ENTITY_CONFIGS[e].preloaded)
        const apiEntities = searchableEntities.filter((e) => !ENTITY_CONFIGS[e].preloaded)

        // Entity types that the unified Meilisearch endpoint does NOT support natively.
        // These have their own searchFn that uses separate API endpoints (e.g., searchProductsGrid with filters).
        // They must always be called individually, even when Meilisearch succeeds for other entities.
        const MEILISEARCH_UNSUPPORTED_ENTITIES: SearchEntityType[] = ['supplierArticleNumber', 'productNumber']
        const separateApiEntities = apiEntities.filter((e) => MEILISEARCH_UNSUPPORTED_ENTITIES.includes(e))
        const meilisearchEntities = apiEntities.filter((e) => !MEILISEARCH_UNSUPPORTED_ENTITIES.includes(e))

        // Handle preloaded entities (ADM/IDM) - client-side filtering
        const preloadedDataMap = {
          adm: mappedAdmNrs,
          idm: mappedIdmNrs,
          pva: mappedPvas
        } as const

        preloadedEntities.forEach((entityType) => {
          const data = preloadedDataMap[entityType as keyof typeof preloadedDataMap]
          if (data?.length > 0) {
            const filtered = filterPreloadedData(data, debouncedQuery, entityType)
            if (filtered.length > 0) {
              newResults[entityType] = filtered
            }
          }
        })

        // --- Meilisearch Fast Path ---
        // Start exact product lookup in parallel (fallback for sync gaps)
        const normalizedQuery = debouncedQuery.trim().replace(/-/g, '')
        const shouldExactLookup = enabledEntities.includes('product') && looksLikeProductId(normalizedQuery)
        const exactProductPromise = shouldExactLookup
          ? productService.getDetails(normalizedQuery).catch(() => null)
          : Promise.resolve(null)

        // Always run separate API entities (supplierArticleNumber, productNumber) in parallel
        // These are NOT supported by the unified Meilisearch endpoint
        const separateApiPromise = separateApiEntities.length > 0
          ? Promise.allSettled(
              separateApiEntities.map(async (entityType) => {
                const config = ENTITY_CONFIGS[entityType]
                if (debouncedQuery.length < config.minSearchLength) {
                  return { entityType, results: [] as SearchResult[] }
                }
                try {
                  const entityResults = await config.searchFn(debouncedQuery, signal)
                  return { entityType, results: entityResults.slice(0, maxResultsPerGroup) }
                } catch (err) {
                  if ((err as Error).name !== 'AbortError') {
                    console.warn(`Search failed for ${entityType}:`, err)
                  }
                  return { entityType, results: [] as SearchResult[] }
                }
              })
            )
          : Promise.resolve([])

        if (process.env.NEXT_PUBLIC_FEATURE_MEILISEARCH === 'true' && meilisearchEntities.length > 0) {
          try {
            const response = await withMeilisearchRetry(() =>
              searchService.unifiedSearch(
                debouncedQuery,
                meilisearchEntities,
                maxResultsPerGroup,
                signal,
              ),
            )
            if (currentRequestId === requestIdRef.current && response.data?.data?.data) {
              const responseData = response.data.data
              const meilisearchResults: GroupedSearchResults = {}
              for (const [entityType, entityResults] of Object.entries(responseData.data)) {
                if (entityResults && entityResults.length > 0) {
                  meilisearchResults[entityType as SearchEntityType] = entityResults.slice(0, maxResultsPerGroup)
                }
              }
              // Only use Meilisearch path if we got actual results
              // (empty {} means all searches failed silently - fall through to API fallback)
              if (Object.keys(meilisearchResults).length > 0) {
                Object.assign(newResults, meilisearchResults)
                // Extract totalHits from response
                if (responseData.totalHits) {
                  const totalHits: Partial<Record<SearchEntityType, number>> = {}
                  for (const [key, value] of Object.entries(responseData.totalHits)) {
                    totalHits[key as SearchEntityType] = value
                  }
                  setEstimatedTotalHits(totalHits)
                }

                // Inject exact product lookup if Meilisearch missed it
                if (shouldExactLookup) {
                  const exactResponse = await exactProductPromise
                  if (exactResponse?.data?.data) {
                    const exact = exactResponse.data.data
                    const productResults = newResults.product || []
                    const alreadyExists = productResults.some((r) => r.id === exact.id)
                    if (!alreadyExists) {
                      newResults.product = [
                        buildProductSearchResult(exact),
                        ...productResults,
                      ]
                    }
                  }
                }

                // Merge results from separate API entities (supplierArticleNumber, etc.)
                const separateResults = await separateApiPromise
                if (Array.isArray(separateResults)) {
                  separateResults.forEach((settled) => {
                    if (settled.status === 'fulfilled') {
                      const { entityType, results: entityResults } = settled.value
                      if (entityResults.length > 0) {
                        newResults[entityType] = entityResults
                      }
                    }
                  })
                }

                const syntheticResults = createSyntheticResults(debouncedQuery, enabledEntities, newResults)
                setResults({ ...newResults, ...syntheticResults })
                setIsLoading(false)
                return
              }
            }
          } catch (err) {
            if ((err as Error).name !== 'AbortError') {
              console.warn('[Meilisearch] Unified search failed, falling back to direct API:', err)
            }
          }
        }
        // --- End Meilisearch Fast Path ---

        // Handle API entities in parallel (fallback)
        if (apiEntities.length > 0) {
          const searchPromises = apiEntities.map(async (entityType) => {
            const config = ENTITY_CONFIGS[entityType]

            // Check minimum search length for this entity
            if (debouncedQuery.length < config.minSearchLength) {
              return { entityType, results: [] }
            }

            try {
              const entityResults = await config.searchFn(debouncedQuery, signal)
              return {
                entityType,
                results: entityResults.slice(0, maxResultsPerGroup)
              }
            } catch (err) {
              // Silently fail individual entity searches
              // (don't break the whole search if one entity fails)
              if ((err as Error).name !== 'AbortError') {
                console.warn(`Search failed for ${entityType}:`, err)
              }
              return { entityType, results: [] }
            }
          })

          // Wait for all searches (don't fail if some fail)
          const settledResults = await Promise.allSettled(searchPromises)

          settledResults.forEach((settled) => {
            if (settled.status === 'fulfilled') {
              const { entityType, results: entityResults } = settled.value
              if (entityResults.length > 0) {
                newResults[entityType] = entityResults
              }
            }
          })
        }

        // Only update if this is still the current request
        if (currentRequestId === requestIdRef.current) {
          // Add synthetic results for entity IDs that weren't found by API
          const syntheticResults = createSyntheticResults(debouncedQuery, enabledEntities, newResults)
          const mergedResults = { ...newResults, ...syntheticResults }
          setResults(mergedResults)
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
    useMockData,
    debouncedQuery,
    enabledEntities,
    minLength,
    maxResultsPerGroup,
    mappedAdmNrs,
    mappedIdmNrs,
    mappedPvas,
    filterPreloadedData
  ])

  // Include ADM/IDM/PVA loading state
  const combinedIsLoading = isLoading || isLoadingAdmNrs || isLoadingIdmNrs || isLoadingPvas

  // Merge synthetic results with API results
  // Synthetic results (e.g., "Kundennummer direkt öffnen") provide instant feedback
  // API results REPLACE synthetic when they arrive (show real customer names)
  // NOTE: This must be before any conditional returns (React hooks rule)
  const mergedResults = useMemo(() => {
    const merged: GroupedSearchResults = {}

    // Get all entity types from both sources
    const allEntityTypes = new Set([
      ...Object.keys(immediateSyntheticResults),
      ...Object.keys(results)
    ]) as Set<SearchEntityType>

    allEntityTypes.forEach((entityType) => {
      const syntheticItems = immediateSyntheticResults[entityType] || []
      const apiItems = results[entityType] || []

      if (syntheticItems.length === 0 && apiItems.length === 0) return

      // API results REPLACE synthetic results when they have the same ID
      // (synthetic = placeholder with generic text, API = real data with customer name)
      const apiIds = new Set(apiItems.map((r) => r.id))
      const unreplacedSyntheticItems = syntheticItems.filter((r) => !apiIds.has(r.id))

      // API results first (real data), then remaining synthetic items
      merged[entityType] = [...apiItems, ...unreplacedSyntheticItems]
    })

    return merged
  }, [immediateSyntheticResults, results])

  // Return mock data if in mock mode
  if (useMockData) {
    return {
      results: mockResults,
      isLoading: false,
      error: null,
      estimatedTotalHits: {}
    }
  }

  return {
    // Always show merged results - synthetic appear instantly, API results fill in
    results: mergedResults,
    isLoading: combinedIsLoading,
    error,
    estimatedTotalHits
  }
}
