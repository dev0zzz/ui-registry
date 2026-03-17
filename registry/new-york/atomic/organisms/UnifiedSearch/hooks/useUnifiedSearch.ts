/**
 * useUnifiedSearch Hook
 *
 * Main hook that combines:
 * - useSearchResults for API fetching
 * - useKeyboardNavigation for keyboard handling
 * - Filter state management
 * - Controlled/uncontrolled mode support
 */

'use client'

import { useState, useCallback, useRef, useMemo, useEffect } from 'react'
import { ResourceType } from '@/models/permissionType'
import type { SearchEntityType } from '@/components/atomic/atoms/EntityIcon'
import type { SearchFilter, SearchResult, FlatNavigationItem, UseUnifiedSearchReturn } from '../config/types'
import { useSearchResults } from './useSearchResults'
import { useKeyboardNavigation } from './useKeyboardNavigation'
import { useRecentSearches } from './useRecentSearches'
import { ENTITY_CONFIGS } from '../config/entityConfigs'
import { getPresetEntities } from '../config/presets'
import { looksLikeProductId, looksLikeCustomerId, looksLikeCompanyGroupId } from '../utils/entityDetection'

// ============================================
// Types
// ============================================

interface UseUnifiedSearchOptions {
  /** Preset ID (e.g., 'sidebar', 'customer') */
  preset?: string
  /** Specific entity types (overrides preset) */
  enabledEntities?: SearchEntityType[]
  /** Locked filters that cannot be removed */
  lockedFilters?: SearchFilter[]
  /** Debounce delay in ms */
  debounceMs?: number
  /** Minimum search length */
  minSearchLength?: number
  /** Maximum results per entity group */
  maxResultsPerGroup?: number
  /** Resource type for ADM/IDM */
  resource?: ResourceType
  /** Show free text search option */
  showFreeText?: boolean
  /** Show table search options */
  showTableSearch?: boolean
  /** Use mock data instead of API (for Storybook) */
  useMockData?: boolean

  // Controlled mode
  /** Controlled filters value */
  filters?: SearchFilter[]
  /** Callback when filters change */
  onFiltersChange?: (filters: SearchFilter[]) => void
  /** Callback when a result is selected */
  onSelect?: (result: SearchResult) => void
  /** Callback when free text search is triggered */
  onFreeTextSearch?: (query: string) => void
  /** Callback when table search is triggered */
  onTableSearch?: (entityType: SearchEntityType, query: string) => void
}

// ============================================
// Controllable State Hook
// ============================================

function useControllableState<T>(
  controlledValue: T | undefined,
  defaultValue: T,
  onChange?: (value: T) => void
): [T, (value: T | ((prev: T) => T)) => void] {
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue)
  const isControlled = controlledValue !== undefined
  const value = isControlled ? controlledValue : uncontrolledValue

  const setValue = useCallback(
    (newValue: T | ((prev: T) => T)) => {
      const resolvedValue = typeof newValue === 'function' ? (newValue as (prev: T) => T)(value) : newValue

      if (!isControlled) {
        setUncontrolledValue(resolvedValue)
      }
      onChange?.(resolvedValue)
    },
    [isControlled, value, onChange]
  )

  return [value, setValue]
}

// ============================================
// Hook
// ============================================

export function useUnifiedSearch({
  preset,
  enabledEntities: enabledEntitiesProp,
  lockedFilters = [],
  debounceMs = 300,
  minSearchLength = 1,
  maxResultsPerGroup = 5,
  resource,
  showFreeText = true,
  showTableSearch = false,
  useMockData = false,
  filters: controlledFilters,
  onFiltersChange,
  onSelect,
  onFreeTextSearch,
  onTableSearch
}: UseUnifiedSearchOptions = {}): UseUnifiedSearchReturn {
  // Refs
  const inputRef = useRef<HTMLInputElement>(null)
  const resultsRef = useRef<HTMLDivElement>(null)

  // Resolve enabled entities from preset or prop
  const enabledEntities = useMemo(() => {
    if (enabledEntitiesProp && enabledEntitiesProp.length > 0) {
      return enabledEntitiesProp
    }
    return getPresetEntities(preset)
  }, [enabledEntitiesProp, preset])

  // Table search entities (for "In Tabelle suchen" options)
  const tableSearchEntities = useMemo(() => {
    if (!showTableSearch) return []
    return enabledEntities.filter((type) => {
      const config = ENTITY_CONFIGS[type]
      return config.tableRoute !== undefined
    })
  }, [showTableSearch, enabledEntities])

  // State
  const [searchText, setSearchText] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [activeEntityFilter, setActiveEntityFilter] = useState<SearchEntityType | null>(null)

  // Controllable filters state
  const [filters, setFilters] = useControllableState<SearchFilter[]>(
    controlledFilters,
    [...lockedFilters],
    onFiltersChange
  )

  // Search results
  const { results, isLoading, error, estimatedTotalHits } = useSearchResults({
    query: searchText,
    enabledEntities,
    debounceMs,
    minLength: minSearchLength,
    maxResultsPerGroup,
    resource,
    useMockData
  })

  // Recent searches
  const { recentSearches, addSearch, removeSearch: removeRecentSearch } = useRecentSearches()

  // Keyboard navigation reset function (defined early for use in handleSelect)
  const resetSelectionRef = useRef<() => void>(() => {})

  // Handle result selection (defined before handleNavigationSelect which uses it)
  const handleSelect = useCallback(
    (result: SearchResult) => {
      // Get entity config for navigation
      const config = ENTITY_CONFIGS[result.entityType]

      // Save to recent searches before clearing
      if (searchText.trim().length >= 2) {
        addSearch(searchText)
      }

      // Clear search and close
      setSearchText('')
      setIsOpen(false)
      resetSelectionRef.current()

      // If onSelect callback is provided, let it handle navigation/filtering
      // This allows parent components to customize behavior (e.g., ProductDetail staying on page when customer is selected)
      if (onSelect) {
        onSelect(result)
        return
      }

      // Default behavior: If detailRoute exists, navigate directly
      if (config?.detailRoute) {
        const detailUrl = config.detailRoute(result.id)
        if (typeof window !== 'undefined') {
          window.location.href = detailUrl
        }
        return
      }

      // No detailRoute and no onSelect: Add as filter (for ADM, IDM, etc.)
      const newFilter: SearchFilter = {
        id: result.id,
        entityType: result.entityType,
        label: result.title,
        sublabel: result.subtitle,
        image: result.image
      }

      // Add filter
      setFilters((prev) => {
        // Check if already exists
        const exists = prev.some((f) => f.id === newFilter.id && f.entityType === newFilter.entityType)
        if (exists) return prev
        return [...prev, newFilter]
      })
    },
    [setFilters, onSelect, searchText, addSearch]
  )

  // Handle item selection from keyboard navigation
  const handleNavigationSelect = useCallback(
    (item: FlatNavigationItem) => {
      if (item.type === 'freeText') {
        const trimmed = item.value.trim()

        // 7 digits → Product ID (Artikelnummer)
        if (looksLikeProductId(trimmed) && enabledEntities.includes('product')) {
          // If onSelect is provided, let parent handle it (e.g., ProductDetail filters)
          if (onSelect) {
            const syntheticResult: SearchResult = {
              id: trimmed,
              entityType: 'product',
              title: trimmed,
              subtitle: 'Artikelnummer'
            }
            handleSelect(syntheticResult)
            return
          }
          // No onSelect → navigate directly (e.g., Sidebar search)
          const productConfig = ENTITY_CONFIGS.product
          if (productConfig?.detailRoute) {
            setSearchText('')
            setIsOpen(false)
            resetSelectionRef.current()
            window.location.href = productConfig.detailRoute(trimmed)
            return
          }
        }

        // 55xxxx → Company Group ID (Konzernkunde)
        if (looksLikeCompanyGroupId(trimmed) && enabledEntities.includes('companyGroup')) {
          if (onSelect) {
            const syntheticResult: SearchResult = {
              id: trimmed,
              entityType: 'companyGroup',
              title: trimmed,
              subtitle: 'Konzernkunde'
            }
            handleSelect(syntheticResult)
            return
          }
          // companyGroup hat kein detailRoute - wird als Filter behandelt
        }

        // 6 digits (nicht 55*) → Customer ID (Kundennummer)
        if (looksLikeCustomerId(trimmed) && !looksLikeCompanyGroupId(trimmed) && enabledEntities.includes('customer')) {
          // If onSelect is provided, let parent handle it
          if (onSelect) {
            const syntheticResult: SearchResult = {
              id: trimmed,
              entityType: 'customer',
              title: trimmed,
              subtitle: 'Kundennummer'
            }
            handleSelect(syntheticResult)
            return
          }
          // No onSelect → navigate directly
          const customerConfig = ENTITY_CONFIGS.customer
          if (customerConfig?.detailRoute) {
            setSearchText('')
            setIsOpen(false)
            resetSelectionRef.current()
            window.location.href = customerConfig.detailRoute(trimmed)
            return
          }
        }

        // Fallback: Free text search
        onFreeTextSearch?.(item.value)
        setSearchText('')
        setIsOpen(false)
      } else if (item.type === 'tableSearch') {
        // Navigate to table with filter
        const config = ENTITY_CONFIGS[item.entityType]
        if (config.tableRoute) {
          const url = new URL(config.tableRoute, window.location.origin)
          if (config.tableColumn && searchText) {
            url.searchParams.set(config.tableColumn, searchText)
          }
          onTableSearch?.(item.entityType, searchText)
          // Navigation handled by callback - allows usage in Storybook
          if (typeof window !== 'undefined') {
            window.location.href = url.pathname + url.search
          }
        }
        setSearchText('')
        setIsOpen(false)
      } else if (item.type === 'result') {
        // Add as filter
        handleSelect(item.result)
      }
    },
    [searchText, enabledEntities, onSelect, onFreeTextSearch, onTableSearch, handleSelect]
  )

  // Keyboard navigation
  const { selectedIndex, handleKeyDown, resetSelection } = useKeyboardNavigation({
    results,
    isOpen,
    onSelect: handleNavigationSelect,
    onClose: () => setIsOpen(false),
    query: searchText,
    showFreeText,
    tableSearchEntities,
    activeEntityFilter
  })

  // Update reset ref with the actual function
  useEffect(() => {
    resetSelectionRef.current = resetSelection
  }, [resetSelection])

  // Filter actions
  const addFilter = useCallback(
    (filter: SearchFilter) => {
      setFilters((prev) => {
        const exists = prev.some((f) => f.id === filter.id && f.entityType === filter.entityType)
        if (exists) return prev
        return [...prev, filter]
      })
    },
    [setFilters]
  )

  const removeFilter = useCallback(
    (id: string) => {
      setFilters((prev) => {
        // Don't remove locked filters
        const isLocked = lockedFilters.some((f) => f.id === id)
        if (isLocked) return prev
        return prev.filter((f) => f.id !== id)
      })
    },
    [setFilters, lockedFilters]
  )

  const clearFilters = useCallback(() => {
    // Keep only locked filters
    setFilters(lockedFilters)
  }, [setFilters, lockedFilters])

  // Reset entity filter when search text changes
  const setSearchTextAndResetFilter = useCallback(
    (text: string) => {
      setSearchText(text)
      if (text !== searchText) {
        setActiveEntityFilter(null)
      }
    },
    [searchText]
  )

  // Dropdown actions
  const openResults = useCallback(() => {
    setIsOpen(true)
  }, [])

  const closeResults = useCallback(() => {
    setIsOpen(false)
    setActiveEntityFilter(null)
    resetSelection()
  }, [resetSelection])

  // Handle keyboard wrapper
  const handleKeyDownWrapper = useCallback(
    (e: React.KeyboardEvent) => {
      // ESC always closes regardless of flatItems state (fixes recent searches / favorites view)
      if (e.key === 'Escape' && isOpen) {
        e.preventDefault()
        setIsOpen(false)
        setActiveEntityFilter(null)
        resetSelection()
        return
      }

      // Open on arrow down if closed
      if (e.key === 'ArrowDown' && !isOpen && searchText.length >= minSearchLength) {
        e.preventDefault()
        setIsOpen(true)
        return
      }

      handleKeyDown(e)
    },
    [isOpen, searchText, minSearchLength, handleKeyDown, resetSelection]
  )

  return {
    // State
    searchText,
    setSearchText: setSearchTextAndResetFilter,
    filters,
    results,
    isLoading,
    isOpen,
    selectedIndex,
    error,
    estimatedTotalHits,
    activeEntityFilter,

    // Actions
    addFilter,
    removeFilter,
    clearFilters,
    openResults,
    closeResults,
    handleKeyDown: handleKeyDownWrapper,
    handleSelect,
    setActiveEntityFilter,

    // Recent searches
    recentSearches,
    removeRecentSearch,

    // Refs
    inputRef,
    resultsRef
  }
}
