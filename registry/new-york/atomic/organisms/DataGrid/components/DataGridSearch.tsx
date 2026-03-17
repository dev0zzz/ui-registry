'use client'

import * as React from 'react'
import { useMemo, useState, useCallback, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'

// Atomic Components
import { SearchBar } from '@/components/atomic/molecules/SearchBar'
import { SearchResults } from '@/components/atomic/molecules/SearchResults'
import { SearchResultGroup } from '@/components/atomic/molecules/SearchResultGroup'
import { SearchResultItem } from '@/components/atomic/molecules/SearchResultItem'

// UnifiedSearch dependencies
import { useSearchResults } from '@/components/atomic/organisms/UnifiedSearch/hooks/useSearchResults'
import { getPresetEntities } from '@/components/atomic/organisms/UnifiedSearch/config/presets'
import {
  type SearchEntityType,
  getEntityIcon,
  getEntityLabel,
  getEntityPluralLabel,
  getEntityColorClasses
} from '@/components/atomic/atoms/EntityIcon'

// Types
import type { SearchFilter, SearchResult } from '@/components/atomic/organisms/UnifiedSearch/config/types'
import type { GridSearchPresetName, SearchSubmitResult } from '../types'

// Entity detection
import {
  looksLikeProductId,
  looksLikeCustomerId
} from '@/components/atomic/organisms/UnifiedSearch/utils/entityDetection'

// ============================================
// Constants
// ============================================

/** Order of entity types for display and navigation (shortest IDs first) */
const ENTITY_ORDER: SearchEntityType[] = [
  'adm', // 1-3 digits
  'idm', // 2 letters
  'family', // 4 characters
  'supplier', // up to 6 digits
  'customer', // 6 digits
  'companyGroup', // 6 digits (55xxxx)
  'product', // 7 characters
  'pva', // 2 letters (PVA code)
  'supplierArticleNumber',
  'contact',
  'offer',
  'contract',
  'order',
  'invoice',
  'salesOrder',
  'deliveryNote'
]

// ============================================
// Types
// ============================================

export interface DataGridSearchProps {
  /** Grid search preset - defines which entity types can be searched */
  preset: GridSearchPresetName
  /** Currently active filters (controlled) */
  filters?: SearchFilter[]
  /** Callback when filters change */
  onFiltersChange?: (filters: SearchFilter[]) => void
  /** Locked filters that cannot be removed */
  lockedFilters?: SearchFilter[]
  /** Callback when free-text search is triggered (only on Enter key press) */
  onFreeTextSearch?: (query: string) => void
  /**
   * Callback when search input is submitted (Enter key).
   * Used for intelligent entity detection → filter fallback.
   * If provided, this is called FIRST before any built-in pattern matching.
   * When it returns 'entity-filter' or 'free-text', no further action is taken.
   */
  onSearchSubmit?: (input: string) => SearchSubmitResult
  /** Callback when a result is selected (e.g., to scroll to row in grid) */
  onResultSelect?: (result: SearchResult) => void
  /** Debounce delay in ms for live search (default: 300) */
  debounceMs?: number
  /** Placeholder text */
  placeholder?: string
  /** Show entity type indicators in search bar */
  showEntityIndicators?: boolean
  /** Use mock data (for Storybook) */
  useMockData?: boolean
  /** Disabled state */
  disabled?: boolean
  /** Loading state */
  isLoading?: boolean
  /** Size variant */
  size?: 'sm' | 'default' | 'lg'
  /** Additional className */
  className?: string
  /**
   * Enable direct navigation to detail page when exact product ID is entered.
   * When true: Entering "2570238" (exact 7-char product ID) navigates directly to /info/product/2570238
   * When false (default): Filters the grid instead
   */
  enableDirectProductNavigation?: boolean
}

// ============================================
// Component
// ============================================

/**
 * DataGridSearch - Hybrid search for DataGrid integration
 *
 * Key behaviors (different from UnifiedSearch):
 * - NEVER navigates to detail pages
 * - Enter/Click on result → adds as filter chip OR triggers grid search
 * - Live filtering (grid updates while typing)
 * - Focus is maintained during popup interactions
 * - Exact ID match → auto-selects the result
 */
function DataGridSearch({
  preset,
  filters: controlledFilters,
  onFiltersChange,
  lockedFilters = [],
  onFreeTextSearch,
  onSearchSubmit,
  onResultSelect,
  debounceMs = 300,
  placeholder = 'Suchen... (Enter)',
  useMockData = false,
  disabled = false,
  isLoading: externalLoading = false,
  size = 'default',
  className,
  enableDirectProductNavigation = false,
  showEntityIndicators = true
}: DataGridSearchProps) {
  // Router for direct navigation
  const router = useRouter()

  // Refs
  const inputRef = useRef<HTMLInputElement>(null)
  const resultsRef = useRef<HTMLDivElement>(null)
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null)

  // State
  const [searchText, setSearchText] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(-1)
  const [pendingEntityType, setPendingEntityType] = useState<SearchEntityType | null>(null)

  // Portal position state for floating results dropdown
  const [popoverPosition, setPopoverPosition] = useState({ top: 0, left: 0, width: 420 })

  // Get enabled entities from preset
  const enabledEntities = useMemo(() => {
    return getPresetEntities(preset) as SearchEntityType[]
  }, [preset])

  // Controllable filters state
  const [internalFilters, setInternalFilters] = useState<SearchFilter[]>([...lockedFilters])
  const isControlled = controlledFilters !== undefined
  const filters = isControlled ? controlledFilters : internalFilters

  const updateFilters = useCallback(
    (newFilters: SearchFilter[]) => {
      if (!isControlled) {
        setInternalFilters(newFilters)
      }
      onFiltersChange?.(newFilters)
    },
    [isControlled, onFiltersChange]
  )

  // Use global search results (from API autocomplete endpoints)
  const { results, isLoading: searchLoading } = useSearchResults({
    query: searchText,
    enabledEntities,
    debounceMs,
    minLength: 1,
    maxResultsPerGroup: 5,
    useMockData
  })

  // Combined loading state
  const isLoading = externalLoading || searchLoading

  // Get active filter entity types (for hiding from indicators)
  const activeFilterTypes = useMemo(() => {
    return filters.map((f) => f.entityType)
  }, [filters])

  // Flatten results for keyboard navigation
  const flatResults = useMemo(() => {
    const items: SearchResult[] = []
    for (const entityType of ENTITY_ORDER) {
      const entityResults = results[entityType]
      if (entityResults && entityResults.length > 0) {
        items.push(...entityResults)
      }
    }
    return items
  }, [results])

  // Calculate total selectable items (free text option + results)
  const hasFreeTextOption = searchText.length > 0
  const totalSelectableItems = (hasFreeTextOption ? 1 : 0) + flatResults.length

  // Track previous results length to detect actual result changes
  const prevResultsLengthRef = useRef(flatResults.length)
  // Track previous search text to detect typing
  const prevSearchTextRef = useRef(searchText)
  // Track previous loading state to detect when search completes
  const prevIsLoadingRef = useRef(isLoading)

  // Reset selection when search text changes or results change
  useEffect(() => {
    const resultsChanged = prevResultsLengthRef.current !== flatResults.length
    const searchTextChanged = prevSearchTextRef.current !== searchText
    prevResultsLengthRef.current = flatResults.length
    prevSearchTextRef.current = searchText

    // Reset selection to free text option (index 0) when:
    // - Search text changes (user is typing)
    // - Results change
    // - Popup opens
    if (isOpen && (resultsChanged || searchTextChanged)) {
      // Prefer first result over freeText (like useKeyboardNavigation)
      // so Enter selects the autocomplete result, not the raw text
      if (flatResults.length > 0) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- resetting keyboard selection index when search results change
        setSelectedIndex(hasFreeTextOption ? 1 : 0)
      } else {
         
        setSelectedIndex(0)
      }
    } else if (!isOpen) {
       
      setSelectedIndex(-1)
    }
  }, [flatResults.length, isOpen, searchText, hasFreeTextOption])

  // Scroll selected item into view when navigating with keyboard
  useEffect(() => {
    if (!isOpen || selectedIndex < 0) return

    requestAnimationFrame(() => {
      const selectedElement = resultsRef.current?.querySelector('[data-selected="true"]')
      if (selectedElement) {
        selectedElement.scrollIntoView({
          block: 'nearest',
          behavior: 'smooth'
        })
      }
    })
  }, [selectedIndex, isOpen])

  // CRITICAL: Restore focus when loading completes or results update
  // This prevents focus loss when search results update while user is typing
  useEffect(() => {
    const wasLoading = prevIsLoadingRef.current
    const isNowLoading = isLoading
    prevIsLoadingRef.current = isNowLoading

    // When loading just finished and we have text in the search box
    if (wasLoading && !isNowLoading && searchText.length > 0) {
      // Check if input is not currently focused
      if (document.activeElement !== inputRef.current) {
        // Use requestAnimationFrame to ensure DOM has settled
        requestAnimationFrame(() => {
          inputRef.current?.focus()
        })
      }
    }
  }, [isLoading, searchText])

  // Additional focus guard: restore focus when results change while typing
  useEffect(() => {
    // Only act if popup is open and there's text in the search box
    if (isOpen && searchText.length > 0) {
      // Slight delay to allow DOM to settle after results render
      const timeoutId = setTimeout(() => {
        if (document.activeElement !== inputRef.current) {
          inputRef.current?.focus()
        }
      }, 0)
      return () => clearTimeout(timeoutId)
    }
  }, [flatResults, isOpen, searchText])

  // Calculate popover position when opening
  useEffect(() => {
    if (isOpen && inputRef.current) {
      const rect = inputRef.current.getBoundingClientRect()
      const minWidth = 500
      setPopoverPosition({
        top: rect.bottom + 4,
        left: rect.left,
        width: Math.max(rect.width, minWidth)
      })
    }
  }, [isOpen])

  // Cleanup on unmount
  useEffect(() => {
    const timerRef = debounceTimerRef.current
    return () => {
      if (timerRef) {
        clearTimeout(timerRef)
      }
    }
  }, [])

  // Handle input change - update local state + open popup (NO live search!)
  const handleInputChange = useCallback((value: string) => {
    setSearchText(value)
    // Do NOT trigger search while typing - only on Enter
    // Open popup for autocomplete suggestions
    if (value.length >= 1) {
      setIsOpen(true)
    } else {
      setIsOpen(false)
    }
  }, [])

  // Handle input focus
  const handleInputFocus = useCallback(() => {
    if (searchText.length >= 1) {
      setIsOpen(true)
    }
  }, [searchText])

  // Handle free text search selection - searches table directly (no chips)
  const handleFreeTextSelect = useCallback(() => {
    const trimmedSearch = searchText.trim()
    if (trimmedSearch.length > 0) {
      // Clear any pending debounced search
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current)
      }

      // Trigger immediate grid search
      onFreeTextSearch?.(trimmedSearch)

      // Clear input and close popup
      setSearchText('')
      setIsOpen(false)
    }
  }, [searchText, onFreeTextSearch])

  // Add result as filter AND search for it (NEVER navigates!)
  const addResultAsFilter = useCallback(
    (result: SearchResult) => {
      const newFilter: SearchFilter = {
        id: result.id,
        entityType: result.entityType,
        label: result.title,
        sublabel: result.subtitle,
        image: result.image
      }

      // Replace existing filter of the same entity type (only one filter per entity type allowed)
      const newFilters = filters.filter((f) => f.entityType !== newFilter.entityType)
      updateFilters([...newFilters, newFilter])

      // Notify parent (e.g., to scroll to row in grid)
      onResultSelect?.(result)

      // Clear search text and close popup
      setSearchText('')
      setIsOpen(false)
      setSelectedIndex(-1)

      // Clear any pending debounced search
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current)
      }

      // Clear any existing free-text search - the chip filter alone handles filtering
      // (The parent component converts chips to grid filterValues via onFiltersChange)
      onFreeTextSearch?.('')

      // Keep focus on input for continued searching
      requestAnimationFrame(() => {
        inputRef.current?.focus()
      })
    },
    [filters, updateFilters, onResultSelect, onFreeTextSearch]
  )

  // Handle entity indicator click → apply filter immediately if text present, otherwise enter scoped search mode
  const handleEntityClick = useCallback(
    (entityType: SearchEntityType) => {
      const trimmed = searchText.trim()
      if (trimmed.length > 0) {
        // Text vorhanden → sofort als Filter anwenden
        addResultAsFilter({
          id: trimmed,
          entityType,
          title: trimmed,
          subtitle: getEntityLabel(entityType)
        })
        setPendingEntityType(null)
      } else {
        // Kein Text → Scoped Search Modus aktivieren (wie bisher)
        setPendingEntityType((prev) => (prev === entityType ? null : entityType))
        requestAnimationFrame(() => {
          inputRef.current?.focus()
        })
      }
    },
    [searchText, addResultAsFilter]
  )

  // Handle keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      switch (e.key) {
        case 'Escape': {
          e.preventDefault()
          if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current)
          }
          setSearchText('')
          setIsOpen(false)
          setSelectedIndex(-1)
          setPendingEntityType(null)
          onFreeTextSearch?.('')
          break
        }

        case 'ArrowDown': {
          e.preventDefault()
          if (!isOpen && searchText.length >= 1) {
            setIsOpen(true)
          } else if (totalSelectableItems > 0) {
            setSelectedIndex((prev) => (prev + 1) % totalSelectableItems)
          }
          break
        }

        case 'ArrowUp': {
          e.preventDefault()
          if (totalSelectableItems > 0 && isOpen) {
            setSelectedIndex((prev) => (prev - 1 + totalSelectableItems) % totalSelectableItems)
          }
          break
        }

        case 'Enter': {
          e.preventDefault()
          const trimmedSearch = searchText.trim()

          // Scoped search: If a pending entity type is set, use it directly (bypass detection)
          if (pendingEntityType && trimmedSearch.length > 0) {
            addResultAsFilter({
              id: trimmedSearch,
              entityType: pendingEntityType,
              title: trimmedSearch,
              subtitle: getEntityLabel(pendingEntityType)
            })
            setPendingEntityType(null)
            break
          }

          // Direct product navigation: If exact product ID is entered, navigate to detail page
          if (enableDirectProductNavigation && looksLikeProductId(trimmedSearch)) {
            router.push(`/info/product/${trimmedSearch}`)
            setSearchText('')
            setIsOpen(false)
            break
          }

          // 1. Entity Detection FIRST (highest priority after scoped search + direct nav)
          // Detects entity ID patterns (7 digits → product, 6 digits → customer, etc.)
          // Must run before single-result check so "2570238" is always treated as product ID,
          // even when autocomplete happens to return exactly 1 result.
          if (onSearchSubmit && trimmedSearch.length > 0) {
            const result = onSearchSubmit(trimmedSearch)

            if (result.type === 'entity-filter' || result.type === 'free-text') {
              if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current)
              }
              setSearchText('')
              setIsOpen(false)
              break
            }
            // If 'no-action', continue to dropdown/single-result/legacy below
          }

          // Index 0 = Free text option, Index 1+ = Entity results
          const resultStartIndex = hasFreeTextOption ? 1 : 0

          // 2. Dropdown selection (user navigated with arrow keys to a specific result)
          if (isOpen && selectedIndex >= resultStartIndex && selectedIndex < totalSelectableItems) {
            const resultIndex = selectedIndex - resultStartIndex
            if (resultIndex >= 0 && resultIndex < flatResults.length) {
              addResultAsFilter(flatResults[resultIndex])
              break
            }
          }

          // 3. Single result optimization: if only one result, Enter selects it
          // Common UX pattern (VS Code, Google) - runs AFTER entity detection
          if (flatResults.length === 1) {
            addResultAsFilter(flatResults[0])
            break
          }

          // 4. Legacy pattern matching (fallback if onSearchSubmit not provided)
          // Product ID (7 digits) → Product chip
          if (looksLikeProductId(trimmedSearch)) {
            // Try to find in results for better display, otherwise create minimal chip
            const productMatch = results.product?.find((p) => p.id === trimmedSearch)
            addResultAsFilter(
              productMatch ?? {
                id: trimmedSearch,
                entityType: 'product',
                title: trimmedSearch,
                subtitle: 'Artikelnummer'
              }
            )
            break
          }

          // Customer ID (6 digits) → Customer chip
          if (looksLikeCustomerId(trimmedSearch)) {
            const customerMatch = results.customer?.find((c) => c.id === trimmedSearch)
            addResultAsFilter(
              customerMatch ?? {
                id: trimmedSearch,
                entityType: 'customer',
                title: trimmedSearch,
                subtitle: 'Kundennummer'
              }
            )
            break
          }

          // 5. Everything else: free text search → add as freeText chip
          if (trimmedSearch.length > 0) {
            // Remove any existing freeText filter first (only one at a time)
            const existingFreeTextIndex = filters.findIndex((f) => f.entityType === 'freeText')
            const newFilters =
              existingFreeTextIndex >= 0 ? filters.filter((_, i) => i !== existingFreeTextIndex) : filters

            // Add new freeText chip
            const freeTextFilter: SearchFilter = {
              id: `freeText-${Date.now()}`,
              entityType: 'freeText',
              label: trimmedSearch
            }
            updateFilters([...newFilters, freeTextFilter])

            // Trigger search
            if (debounceTimerRef.current) {
              clearTimeout(debounceTimerRef.current)
            }
            onFreeTextSearch?.(trimmedSearch)
            setSearchText('')
            setIsOpen(false)
          }
          break
        }

        case 'Tab': {
          // Close popup but don't prevent focus movement
          setIsOpen(false)
          break
        }
      }
    },
    [
      isOpen,
      searchText,
      flatResults,
      selectedIndex,
      addResultAsFilter,
      onFreeTextSearch,
      onSearchSubmit,
      hasFreeTextOption,
      totalSelectableItems,
      results,
      filters,
      updateFilters,
      enableDirectProductNavigation,
      router,
      pendingEntityType
    ]
  )

  // Handle result selection from popup click
  const handleResultSelect = useCallback(
    (result: SearchResult) => {
      addResultAsFilter(result)
    },
    [addResultAsFilter]
  )

  // Render result groups for popup
  // When free text option is shown, results start at index 1
  const resultStartIndex = hasFreeTextOption ? 1 : 0

  const renderResultGroups = useMemo(() => {
    // Pre-compute flat index offsets for each entity type (no mutation during render)
    const offsets = new Map<string, number>()
    let offset = 0
    for (const entityType of ENTITY_ORDER) {
      offsets.set(entityType, offset)
      const entityResults = results[entityType]
      if (entityResults && entityResults.length > 0) {
        offset += entityResults.length
      }
    }

    return ENTITY_ORDER.map((entityType) => {
      const entityResults = results[entityType]
      if (!entityResults || entityResults.length === 0) return null

      const Icon = getEntityIcon(entityType)
      const label = getEntityPluralLabel(entityType)
      const groupStartIndex = offsets.get(entityType) ?? 0

      const items = entityResults.map((result, idx) => {
        const flatIndex = groupStartIndex + idx
        // Adjust selection check: selectedIndex includes free text at 0, results start at resultStartIndex
        const isSelected = flatIndex + resultStartIndex === selectedIndex
        return (
          <SearchResultItem
            key={`${result.entityType}-${result.id}`}
            id={result.id}
            title={result.title}
            subtitle={result.subtitle}
            description={result.description}
            image={result.image}
            icon={Icon}
            entityType={result.entityType}
            query={searchText}
            isSelected={isSelected}
            onClick={() => handleResultSelect(result)}
          />
        )
      })

      return (
        <SearchResultGroup
          key={entityType}
          label={label}
          icon={Icon}
          count={entityResults.length}
          entityType={entityType}
        >
          {items}
        </SearchResultGroup>
      )
    })
  }, [results, selectedIndex, searchText, handleResultSelect, resultStartIndex])

  // Calculate total number of result items
  const totalResultCount = useMemo(() => {
    return Object.values(results).reduce((sum, group) => sum + (group?.length ?? 0), 0)
  }, [results])

  // Calculate if results should be shown
  const hasResults = Object.keys(results).some((key) => (results[key as SearchEntityType]?.length ?? 0) > 0)
  const showResults = isOpen && searchText.length >= 1

  // Close popup when clicking outside
  useEffect(() => {
    if (!isOpen) return

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node
      // Don't close if clicking inside input or results
      if (inputRef.current?.contains(target)) return
      if (resultsRef.current?.contains(target)) return
      setIsOpen(false)
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen])

  // Get unselected entity types (for entity selector buttons inside search bar)
  const unselectedEntities = useMemo(() => {
    if (showEntityIndicators === false) return []
    const activeTypes = new Set(filters.map((f) => f.entityType))
    return enabledEntities.filter((type) => type !== 'freeText' && !activeTypes.has(type))
  }, [enabledEntities, filters, showEntityIndicators])

  // Entities for dropdown filter buttons (independent of showEntityIndicators)
  const dropdownEntityTypes = useMemo(() => {
    const activeTypes = new Set(filters.map((f) => f.entityType))
    return enabledEntities.filter((type) => type !== 'freeText' && !activeTypes.has(type))
  }, [enabledEntities, filters])

  return (
    <div className={cn('w-full relative', className)}>
      {/* Search Bar with entity indicators (as underlayer) */}
      <SearchBar
        inputRef={inputRef}
        value={searchText}
        onChange={handleInputChange}
        onFocus={handleInputFocus}
        onKeyDown={handleKeyDown}
        placeholder={pendingEntityType ? `${getEntityLabel(pendingEntityType)} eingeben...` : placeholder}
        isLoading={isLoading}
        showShortcut={false}
        enabledEntities={unselectedEntities} // Entity indicators as underlayer (fade on focus)
        activeFilterTypes={activeFilterTypes}
        onEntityClick={handleEntityClick}
        pendingEntityType={pendingEntityType}
        disabled={disabled}
        size={size}
      />

      {/* Autocomplete Popup - Portal to body */}
      {showResults &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={resultsRef}
            className='fixed z-[1000] bg-popover rounded-lg shadow-2xl border border-border flex flex-col'
            style={{
              top: popoverPosition.top,
              left: popoverPosition.left,
              width: popoverPosition.width,
              maxHeight: '50vh'
            }}
            // Prevent focus from leaving the input when interacting with dropdown
            onMouseDown={(e) => e.preventDefault()}
          >
            {/* Header with entity filter buttons */}
            <div className='px-3 py-2 border-b border-border bg-muted/50 shrink-0'>
              <div className='flex items-center justify-between'>
                <span className='text-xs font-medium text-muted-foreground'>Vorschläge für &quot;{searchText}&quot;</span>
                {hasResults && <span className='text-xs text-muted-foreground'>{totalResultCount} Treffer</span>}
              </div>
              {/* Entity filter buttons - click enters scoped search mode, Enter confirms */}
              {dropdownEntityTypes.length > 0 && (
                <div className='flex items-center gap-1 mt-1.5'>
                  <span className='text-[10px] text-muted-foreground mr-1'>Filtern als:</span>
                  {dropdownEntityTypes.map((entityType) => {
                    const Icon = getEntityIcon(entityType)
                    const label = getEntityLabel(entityType)
                    const colorClasses = getEntityColorClasses(entityType)
                    const isActive = pendingEntityType === entityType
                    return (
                      <button
                        key={entityType}
                        type='button'
                        onClick={() => handleEntityClick(entityType)}
                        className={cn(
                          'flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-xs',
                          'cursor-pointer transition-colors',
                          colorClasses.bg,
                          colorClasses.border,
                          colorClasses.text,
                          isActive ? 'ring-2 ring-offset-1 ring-current' : 'hover:opacity-80'
                        )}
                      >
                        <Icon className='h-3 w-3' />
                        <span>{label}</span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Results - scrollable area, overflow handled here since parent has max-height */}
            <div className='flex-1 min-h-0 overflow-y-auto'>
              <SearchResults
                isOpen={true}
                results={results}
                selectedIndex={selectedIndex}
                onSelect={handleResultSelect}
                onClose={() => setIsOpen(false)}
                showFreeText={true}
                freeTextValue={searchText}
                onFreeTextSelect={handleFreeTextSelect}
                showTableSearch={false}
                isLoading={searchLoading}
                childrenCount={totalResultCount}
                fitContainer
              >
                {renderResultGroups}
              </SearchResults>
            </div>

            {/* Hint */}
            {hasResults && (
              <div className='px-3 py-2 border-t border-border bg-muted/30 text-xs text-muted-foreground shrink-0'>
                ↑↓ navigieren · Enter auswählen · Esc schließen
              </div>
            )}
          </div>,
          document.body
        )}
    </div>
  )
}

DataGridSearch.displayName = 'DataGridSearch'

export { DataGridSearch }
