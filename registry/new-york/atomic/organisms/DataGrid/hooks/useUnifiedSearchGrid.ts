'use client'

/**
 * useUnifiedSearchGrid Hook
 *
 * Centralizes the Entity→Filter mapping logic for DataGrid + UnifiedSearch integration.
 * Supports intelligent entity detection from search input for faster queries.
 *
 * Features:
 * - Entity chip filter handling (UnifiedSearch dropdown selections)
 * - Entity detection from typed input (e.g., "123456" → Customer ID)
 * - Fallback to free-text search when no entity detected
 *
 * @example
 * ```tsx
 * const { searchFilters, handleFiltersChange, handleSearchSubmit } = useUnifiedSearchGrid({
 *   mappings: [{ entityType: 'product', filterKey: 'id' }],
 *   filterValues: gridData.filterValues,
 *   setFilterValues: gridData.setFilterValues,
 *   // Entity Detection settings (from preset)
 *   filterableEntities: ['product', 'customer', 'supplier'],
 *   preferredEntity: 'customer',
 *   entityFilterMapping: { product: 'productId', customer: 'customerId' },
 * })
 *
 * <DataGrid
 *   unifiedSearch={{
 *     preset: 'productOnly',
 *     filters: searchFilters,
 *     onFiltersChange: handleFiltersChange,
 *     onSearchSubmit: handleSearchSubmit, // Entity Detection + Fallback
 *   }}
 * />
 * ```
 */

import { useState, useCallback, useRef, useMemo, useEffect } from 'react'
import type { SearchFilter, SearchEntityType } from '@/components/atomic/organisms/UnifiedSearch/config/types'
import type { DataGridFilterValues } from '../types'
import {
  detectEntity,
  normalizeEntityId,
  getPatternDescription,
  type DetectedEntity
} from '@/components/atomic/organisms/UnifiedSearch/utils/entityDetection'

// ============================================
// Types
// ============================================

/**
 * Mapping from UnifiedSearch entity type to grid filter key
 */
export interface EntityFilterMapping {
  /** Entity type from UnifiedSearch (e.g., 'product', 'customer') */
  entityType: SearchEntityType
  /** Grid filter key to set (e.g., 'id', 'customerId') */
  filterKey: string
  /** Optional: Transform entity ID before setting filter */
  transformId?: (id: string) => string
}

/**
 * Options for useUnifiedSearchGrid hook
 */
export interface UseUnifiedSearchGridOptions {
  /**
   * Entity-to-filter mappings.
   * If not provided, uses defaults from ENTITY_FILTER_DEFAULTS.
   */
  mappings?: EntityFilterMapping[]
  /** Current filter values from useDataGridFetch */
  filterValues: DataGridFilterValues
  /** Setter from useDataGridFetch - supports functional updates */
  setFilterValues: (values: DataGridFilterValues | ((prev: DataGridFilterValues) => DataGridFilterValues)) => void
  /** Optional: Search value from useDataGridFetch (for freeText handling) */
  searchValue?: string
  /** Optional: Setter from useDataGridFetch */
  setSearchValue?: (value: string) => void

  // Entity Detection Settings (typically from preset via getPresetEntityDetection)
  /** Which entity types can be detected from typed input */
  filterableEntities?: SearchEntityType[]
  /** Preferred entity when input matches multiple patterns (e.g., 6 digits = customer vs supplier) */
  preferredEntity?: SearchEntityType
  /** Mapping: entityType → backend filter parameter name (overrides mappings for detection) */
  entityFilterMapping?: Partial<Record<SearchEntityType, string>>
  /** Allow free-text search as fallback when no entity detected (default: true) */
  allowFreeTextFallback?: boolean
  /** Filter keys that must not be deleted during chip changes or clear (e.g., context entity keys) */
  protectedFilterKeys?: string[]
}

/**
 * Result of entity detection on search submit
 */
export interface SearchSubmitResult {
  /** Type of action taken */
  type: 'entity-filter' | 'free-text' | 'no-action'
  /** Detected entity (if type is 'entity-filter') */
  detected?: DetectedEntity
  /** The input that was processed */
  input: string
}

/**
 * Return type for useUnifiedSearchGrid hook
 */
export interface UseUnifiedSearchGridReturn {
  /** Current search filter chips (pass to UnifiedSearch.filters) */
  searchFilters: SearchFilter[]
  /** Handler for UnifiedSearch.onFiltersChange */
  handleFiltersChange: (filters: SearchFilter[]) => void
  /** Handler for free-text search (Enter key) - legacy, use handleSearchSubmit instead */
  handleFreeTextSearch: (query: string) => void
  /** Clear all search filters */
  clearSearchFilters: () => void
  /**
   * Handle search input submission (Enter key).
   * Attempts entity detection first, falls back to free-text search.
   * Returns info about what action was taken.
   */
  handleSearchSubmit: (input: string) => SearchSubmitResult
  /** Last detection result (for UI feedback) */
  lastDetectionResult: SearchSubmitResult | null
  /** Whether entity detection is enabled for this grid */
  entityDetectionEnabled: boolean
}

// ============================================
// Default Entity → Filter Mappings
// ============================================

/**
 * Default filter keys for each entity type.
 * These match the most common backend API parameter names.
 */
export const ENTITY_FILTER_DEFAULTS: Record<SearchEntityType, string> = {
  product: 'id',
  customer: 'customerId',
  supplier: 'supplierId',
  family: 'familyId', // Separate filter key for family (StartsWith on ProductId)
  adm: 'admId',
  idm: 'idmId',
  companyGroup: 'companyGroupId',
  contact: 'contactId',
  offer: 'offerId',
  contract: 'contractId',
  order: 'orderId',
  invoice: 'invoiceId',
  salesOrder: 'salesOrderId',
  deliveryNote: 'deliveryNoteId',
  campaign: 'campaignId',
  employee: 'employeeId',
  pva: 'productResponsible',
  department: 'departmentId',
  supplierArticleNumber: 'productIdSupplier',
  productNumber: 'id',
  freeText: 'freeText' // Special handling
}

// ============================================
// Hook Implementation
// ============================================

export function useUnifiedSearchGrid({
  mappings,
  filterValues,
  setFilterValues,
  searchValue,
  setSearchValue,
  // Entity Detection options
  filterableEntities = [],
  preferredEntity,
  entityFilterMapping = {},
  allowFreeTextFallback = true,
  protectedFilterKeys = []
}: UseUnifiedSearchGridOptions): UseUnifiedSearchGridReturn {
  // Local state for search filter chips
  const [searchFilters, setSearchFilters] = useState<SearchFilter[]>([])

  // Track previous filter IDs to avoid unnecessary updates (Race condition prevention)
  const prevFilterIdsRef = useRef<Map<SearchEntityType, string | undefined>>(new Map())

  // Track last detection result for UI feedback
  const [lastDetectionResult, setLastDetectionResult] = useState<SearchSubmitResult | null>(null)

  // Track if we've initialized from session (to avoid re-running restoration)
  const hasInitializedRef = useRef(false)

  // Check if entity detection is enabled
  const entityDetectionEnabled = filterableEntities.length > 0

  // Build effective mappings: custom or defaults (moved up for use in reconstruction effect)
  const effectiveMappings = useMemo((): EntityFilterMapping[] => {
    if (mappings && mappings.length > 0) {
      return mappings
    }

    // Generate default mappings for common entity types
    const defaultTypes: SearchEntityType[] = [
      'product',
      'customer',
      'supplier',
      'adm',
      'idm',
      'companyGroup',
      'contact',
      'offer',
      'contract',
      'order'
    ]

    const allMappings = defaultTypes.map((entityType) => ({
      entityType,
      filterKey: ENTITY_FILTER_DEFAULTS[entityType]
    }))

    // Include additional entity types from entityFilterMapping (e.g., supplierArticleNumber)
    // that aren't already in the defaults
    if (entityFilterMapping) {
      const defaultSet = new Set<string>(defaultTypes)
      for (const [et, fk] of Object.entries(entityFilterMapping)) {
        if (!defaultSet.has(et) && fk) {
          allMappings.push({ entityType: et as SearchEntityType, filterKey: fk })
        }
      }
    }

    return allMappings
  }, [mappings, entityFilterMapping])

  // Reconstruct searchFilters from filterValues on mount
  // This restores the visual chips when the page is re-entered (e.g., back navigation)
  useEffect(() => {
    // Only run once on initial mount to avoid overwriting user changes
    if (hasInitializedRef.current) return
    hasInitializedRef.current = true

    const restoredFilters: SearchFilter[] = []
    const seenFilterKeys = new Set<string>()

    // Check each mapping for existing filter values
    effectiveMappings.forEach(({ entityType, filterKey }) => {
      const value = filterValues[filterKey]
      if (value && typeof value === 'string') {
        // Skip if we already created a chip for this filterKey
        // (e.g., 'product' and 'family' both mapping to 'id')
        if (seenFilterKeys.has(filterKey)) return
        seenFilterKeys.add(filterKey)

        // When multiple entity types share the same filterKey,
        // use detectEntity to pick the correct one (same logic as search submit)
        let resolvedEntityType = entityType
        if (filterableEntities.length > 0) {
          const detected = detectEntity(value, filterableEntities, preferredEntity)
          if (detected) {
            resolvedEntityType = detected.entityType
          }
        }

        restoredFilters.push({
          id: value,
          entityType: resolvedEntityType,
          label: value,
          sublabel: getPatternDescription(resolvedEntityType)
        })
      }
    })

    // Check for freeText search value
    if (searchValue && searchValue.trim()) {
      restoredFilters.push({
        id: `freeText-restored`,
        entityType: 'freeText',
        label: searchValue
      })
    }

    if (restoredFilters.length > 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restoring search filters from grid filter values (external state sync)
      setSearchFilters(restoredFilters)
    }
  }, [effectiveMappings, filterValues, searchValue, filterableEntities, preferredEntity])

  // Handle filter changes from UnifiedSearch
  const handleFiltersChange = useCallback(
    (filters: SearchFilter[]) => {
      setSearchFilters(filters)

      // Handle freeText entity type (maps to searchValue, not filterValues)
      const freeTextFilter = filters.find((f) => f.entityType === 'freeText')
      if (freeTextFilter && setSearchValue) {
        setSearchValue(freeTextFilter.label)
      } else if (!freeTextFilter && setSearchValue) {
        // Clear search if freeText chip was removed
        setSearchValue('')
      }

      // Use functional update to avoid stale closure issues
      setFilterValues((prevFilterValues: DataGridFilterValues) => {
        // Build new filter values, preserving non-entity filters
        const newFilterValues = { ...prevFilterValues }

        // Clear all entity-related filters first (they will be re-added if present)
        // BUT preserve protected filter keys (context entity filters that must not be removed)
        effectiveMappings.forEach(({ filterKey }) => {
          if (!protectedFilterKeys.includes(filterKey)) {
            delete newFilterValues[filterKey]
          }
        })

        // Process each mapping
        effectiveMappings.forEach(({ entityType, filterKey, transformId }) => {
          const filter = filters.find((f) => f.entityType === entityType)
          const newId = filter?.id

          // Update ref for next comparison
          prevFilterIdsRef.current.set(entityType, newId)

          if (newId) {
            const value = transformId ? transformId(newId) : newId
            newFilterValues[filterKey] = value
          }
        })

        return newFilterValues
      })
    },
    [setFilterValues, effectiveMappings, setSearchValue, protectedFilterKeys]
  )

  // Handle free-text search (Enter key in search input)
  const handleFreeTextSearch = useCallback(
    (query: string) => {
      if (setSearchValue) {
        setSearchValue(query)
      }
    },
    [setSearchValue]
  )

  // Clear all search filters
  const clearSearchFilters = useCallback(() => {
    setSearchFilters([])
    prevFilterIdsRef.current.clear()
    setLastDetectionResult(null)

    // Clear entity-related filter values (but preserve protected keys)
    const newFilterValues = { ...filterValues }
    effectiveMappings.forEach(({ filterKey }) => {
      if (!protectedFilterKeys.includes(filterKey)) {
        delete newFilterValues[filterKey]
      }
    })
    setFilterValues(newFilterValues)

    // Clear search value
    if (setSearchValue) {
      setSearchValue('')
    }
  }, [filterValues, setFilterValues, effectiveMappings, setSearchValue, protectedFilterKeys])

  /**
   * Handle search input submission (Enter key).
   * Attempts entity detection first, falls back to free-text search.
   *
   * Flow:
   * 1. Try to detect entity ID from input (e.g., "123456" → Customer)
   * 2. If detected and allowed, set entity filter (FAST!)
   * 3. Otherwise, fall back to free-text search (slower)
   */
  const handleSearchSubmit = useCallback(
    (input: string): SearchSubmitResult => {
      const trimmed = input.trim()

      // Empty input - no action
      if (!trimmed) {
        const result: SearchSubmitResult = { type: 'no-action', input: trimmed }
        setLastDetectionResult(result)
        return result
      }

      // Try entity detection if enabled
      if (entityDetectionEnabled) {
        const detected = detectEntity(trimmed, filterableEntities, preferredEntity)

        if (detected) {
          // Get filter key from entityFilterMapping or ENTITY_FILTER_DEFAULTS
          const filterKey = entityFilterMapping[detected.entityType] ?? ENTITY_FILTER_DEFAULTS[detected.entityType]

          if (filterKey) {
            // Normalize the ID (e.g., uppercase ADM codes)
            const normalizedId = normalizeEntityId(detected.entityType, detected.id)

            // CRITICAL FIX: Use functional update to avoid stale closure issues
            // This ensures we're always working with the latest filterValues
            setFilterValues((prevFilters: DataGridFilterValues) => {
              return { ...prevFilters, [filterKey]: normalizedId }
            })

            // Add entity chip to searchFilters for visual feedback
            // Remove any existing chip that uses the SAME filterKey (not just same entityType)
            // This prevents conflicts when e.g., 'product' and 'family' both use 'id' as filterKey
            const conflictingEntityTypes = Object.entries(entityFilterMapping)
              .filter(([, fk]) => fk === filterKey)
              .map(([et]) => et as SearchEntityType)
            const filteredChips = searchFilters.filter(
              (f) => !conflictingEntityTypes.includes(f.entityType) && f.entityType !== detected.entityType
            )
            const newChip: SearchFilter = {
              id: normalizedId,
              entityType: detected.entityType,
              label: normalizedId,
              sublabel: getPatternDescription(detected.entityType)
            }
            setSearchFilters([...filteredChips, newChip])

            // Clear any existing searchValue (we're using entity filter instead)
            if (setSearchValue && searchValue) {
              setSearchValue('')
            }

            const result: SearchSubmitResult = {
              type: 'entity-filter',
              detected,
              input: trimmed
            }
            setLastDetectionResult(result)
            return result
          }
        }
      }

      // If no entity detected but supplierArticleNumber is filterable,
      // use it as fallback only when input looks like a code (alphanumeric, no spaces/umlauts/slashes).
      // Inputs with spaces, umlauts, or slashes are likely product names → fall through to free-text search.
      // Supplier article numbers typically contain separators (dot/hyphen)
      // or are alphanumeric codes with multiple consecutive digits.
      // Simple words with a single digit (e.g., "Spiral1", "Satz3") should go to free-text.
      const looksLikeArticleCode =
        /^(?=.*[._-])[A-Za-z0-9._-]+$/.test(trimmed) ||
        /^[A-Za-z]+\d{2,}[A-Za-z0-9]*$/.test(trimmed) ||
        /^\d{2,}[A-Za-z]+[A-Za-z0-9]*$/.test(trimmed)
      if (looksLikeArticleCode && filterableEntities.includes('supplierArticleNumber')) {
        const filterKey =
          entityFilterMapping['supplierArticleNumber'] ?? ENTITY_FILTER_DEFAULTS['supplierArticleNumber']
        if (filterKey) {
          setFilterValues((prev: DataGridFilterValues) => ({ ...prev, [filterKey]: trimmed }))

          const filteredChips = searchFilters.filter((f) => f.entityType !== 'supplierArticleNumber')
          setSearchFilters([
            ...filteredChips,
            {
              id: trimmed,
              entityType: 'supplierArticleNumber',
              label: trimmed,
              sublabel: getPatternDescription('supplierArticleNumber')
            }
          ])

          if (setSearchValue && searchValue) setSearchValue('')

          const result: SearchSubmitResult = {
            type: 'entity-filter',
            detected: { entityType: 'supplierArticleNumber', id: trimmed, confidence: 'fallback' },
            input: trimmed
          }
          setLastDetectionResult(result)
          return result
        }
      }

      // Fallback to free-text search
      if (allowFreeTextFallback && setSearchValue) {
        setSearchValue(trimmed)

        // Add freeText chip for visual feedback
        // Remove any existing freeText chip first (only one at a time)
        const filteredChips = searchFilters.filter((f) => f.entityType !== 'freeText')
        const freeTextChip: SearchFilter = {
          id: `freeText-${Date.now()}`,
          entityType: 'freeText',
          label: trimmed
        }
        setSearchFilters([...filteredChips, freeTextChip])

        const result: SearchSubmitResult = {
          type: 'free-text',
          input: trimmed
        }
        setLastDetectionResult(result)
        return result
      }

      // No action possible (entity detection failed, free-text disabled)
      const result: SearchSubmitResult = { type: 'no-action', input: trimmed }
      setLastDetectionResult(result)
      return result
    },
    [
      entityDetectionEnabled,
      filterableEntities,
      preferredEntity,
      entityFilterMapping,
      setFilterValues,
      searchValue,
      setSearchValue,
      allowFreeTextFallback,
      searchFilters
    ]
  )

  return {
    searchFilters,
    handleFiltersChange,
    handleFreeTextSearch,
    clearSearchFilters,
    handleSearchSubmit,
    lastDetectionResult,
    entityDetectionEnabled
  }
}
