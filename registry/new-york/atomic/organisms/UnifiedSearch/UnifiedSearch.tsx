/**
 * UnifiedSearch Organism
 *
 * Main search component with inline mode.
 * Combines SearchBar and SearchResults molecules.
 *
 * Features:
 * - Autocomplete search across multiple entity types
 * - Filter chips for selected entities
 * - Keyboard navigation
 * - Preset configurations
 */

'use client'

import { useMemo, useState, useEffect, useRef, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { Clock, X } from 'lucide-react'
import { type SearchEntityType, getEntityIcon, getEntityPluralLabel, getEntityColorClasses } from '@/components/atomic/atoms/EntityIcon'

// Molecules
import { SearchBar } from '@/components/atomic/molecules/SearchBar'
import { SearchFilterChips } from '@/components/atomic/molecules/SearchFilterChips'
import { SearchResults } from '@/components/atomic/molecules/SearchResults'
import { SearchResultGroup } from '@/components/atomic/molecules/SearchResultGroup'
import { SearchResultItem } from '@/components/atomic/molecules/SearchResultItem'
import { SearchEntityTabs } from '@/components/atomic/molecules/SearchEntityTabs'
// Local imports
import type { SearchResult, UnifiedSearchProps } from './config/types'
import { useUnifiedSearch } from './hooks/useUnifiedSearch'
import { useExpandedGroup } from './hooks/useExpandedGroup'
import { useFavorites } from './hooks/useFavorites'
import { getPresetEntities } from './config/presets'
import { ENTITY_CONFIGS } from './config/entityConfigs'
import { findMatchingPatterns } from './utils/entityDetection'

// ============================================
// Variants
// ============================================

const unifiedSearchVariants = cva('relative w-full', {
  variants: {
    size: {
      sm: '',
      default: '',
      lg: ''
    }
  },
  defaultVariants: {
    size: 'default'
  }
})

// ============================================
// Component
// ============================================

function UnifiedSearch({
  className,
  mode = 'popover',
  preset,
  enabledEntities,
  lockedFilters,
  placeholder = 'Suchen...',
  debounceMs = 300,
  minSearchLength = 1,
  maxResultsPerGroup = 100,
  showShortcut = false,
  size = 'default',
  showFreeText = true,
  showTableSearch = true,
  showFilterChips = true,
  showEntityIndicators = true,
  showEntityButtonLabels = true,
  compactLabels = false,
  entityIndicatorPosition = 'overlay',
  disabled = false,
  autoFocus = false,
  useMockData = false,
  rightContent,
  filters: controlledFilters,
  onFiltersChange,
  onSelect,
  onFreeTextSearch,
  onTableSearch,
  ref
}: UnifiedSearchProps & VariantProps<typeof unifiedSearchVariants>) {
  // Use unified search hook
  const {
    searchText,
    setSearchText,
    filters,
    results,
    isLoading,
    isOpen,
    selectedIndex,
    error: _error,
    estimatedTotalHits,
    activeEntityFilter,
    setActiveEntityFilter,
    recentSearches,
    removeRecentSearch,
    removeFilter,
    clearFilters,
    openResults,
    closeResults,
    handleKeyDown,
    handleSelect,
    inputRef,
    resultsRef
  } = useUnifiedSearch({
    preset,
    enabledEntities,
    lockedFilters,
    debounceMs,
    minSearchLength,
    maxResultsPerGroup,
    showFreeText,
    showTableSearch,
    useMockData,
    filters: controlledFilters,
    onFiltersChange,
    onSelect,
    onFreeTextSearch,
    onTableSearch
  })

  // Determine rendering strategy: portal (floating over page) vs inline (inside parent container)
  const usePortal = mode !== 'inline'

  // Inline expand hook
  const {
    expandedEntity,
    expandedResults,
    isExpandLoading: isExpandingGroup,
    expandGroup,
    collapseGroup
  } = useExpandedGroup(searchText, activeEntityFilter)

  // Favorites hook
  const { favorites, addFavorite, removeFavorite, isFavorite } = useFavorites()

  // Portal position state for floating results dropdown
  const [popoverPosition, setPopoverPosition] = useState({ top: 0, left: 0, width: 500 })

  // Calculate popover position when opening (portal needs fixed positioning)
  useEffect(() => {
    if (!usePortal) return
    if (isOpen && inputRef.current) {
      const rect = inputRef.current.getBoundingClientRect()
      // Min width 800px on desktop; on small viewports use nearly full width
      const minWidth = window.innerWidth < 640 ? window.innerWidth - 32 : 800
      const calculatedWidth = Math.max(rect.width, minWidth)
      const availableRight = window.innerWidth - rect.left - 16
      setPopoverPosition({
        top: rect.bottom + 4,
        left: rect.left,
        width: Math.min(calculatedWidth, availableRight)
      })
    }
  }, [isOpen, usePortal, inputRef])

  // Detect OS for shortcut display
  const shortcutKey = useMemo(() => {
    if (typeof window === 'undefined') return 'Ctrl+K'
    const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0
    return isMac ? '⌘K' : 'Ctrl+K'
  }, [])

  // Ref for portal dropdown (click-outside detection)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Click outside closes dropdown (only needed for portal mode; inline mode is managed by parent Popover)
  useEffect(() => {
    if (!usePortal) return
    if (!isOpen) return
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node
      // Ignore clicks inside the dropdown portal
      if (dropdownRef.current?.contains(target)) return
      // Ignore clicks inside the search bar wrapper
      if (inputRef.current?.closest('[data-unified-search]')?.contains(target)) return
      closeResults()
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('touchstart', handleClickOutside as EventListener)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('touchstart', handleClickOutside as EventListener)
    }
  }, [isOpen, closeResults, usePortal, inputRef])

  // Get enabled entities for SearchBar
  const resolvedEnabledEntities = useMemo(() => {
    return enabledEntities || getPresetEntities(preset)
  }, [enabledEntities, preset])

  // Get active filter types for SearchBar
  const activeFilterTypes = useMemo(() => {
    return filters.map((f) => f.entityType)
  }, [filters])

  // Handle input change
  const handleInputChange = (value: string) => {
    setSearchText(value)
    if (value.length >= minSearchLength) {
      openResults()
    }
  }

  // Handle input focus
  const handleInputFocus = () => {
    if (searchText.length >= minSearchLength || recentSearches.length > 0 || favorites.length > 0) {
      openResults()
    }
  }

  // Handle result selection
  const handleResultSelect = useCallback(
    (result: SearchResult) => {
      handleSelect(result)
    },
    [handleSelect]
  )

  // Quick action props factory for a result
  const getQuickActionProps = useCallback((result: SearchResult) => {
    const config = ENTITY_CONFIGS[result.entityType]
    return {
      showQuickActions: true,
      onCopy: () => {
        navigator.clipboard?.writeText(result.id)
      },
      onOpenNewTab: config?.detailRoute
        ? () => {
            window.open(config.detailRoute!(result.id), '_blank')
          }
        : undefined,
      onToggleFavorite: () => {
        if (isFavorite(result.id, result.entityType)) {
          removeFavorite(result.id, result.entityType)
        } else {
          addFavorite(result)
        }
      },
      isFavorited: isFavorite(result.id, result.entityType)
    }
  }, [isFavorite, addFavorite, removeFavorite])

  // Render result groups (Gap 1: SearchResults Integration)
  const renderResultGroups = useMemo(() => {
    // Order by typical ID length: shorter IDs first (ADM 1-3 digits, IDM 2 chars, etc.)
    const entityOrder: SearchEntityType[] = [
      'adm', // 1-3 digits
      'idm', // 2 characters
      'family', // 4 characters
      'supplier', // up to 6 digits
      'customer', // 6 digits
      'companyGroup', // 6 digits (55xxxx)
      'product', // 7 characters
      'supplierArticleNumber', // variable format (after product, since it's product-related)
      'contact',
      'offer',
      'contract',
      'order',
      'invoice',
      'salesOrder',
      'deliveryNote'
    ]

    // Offset for FreeText item at the start
    let currentFlatIndex = showFreeText && searchText.length > 0 ? 1 : 0

    return entityOrder.map((entityType) => {
      // Skip entities not matching the active filter
      if (activeEntityFilter && entityType !== activeEntityFilter) return null
      const entityResults = results[entityType]
      if (!entityResults || entityResults.length === 0) return null

      const Icon = getEntityIcon(entityType)
      const label = getEntityPluralLabel(entityType)
      const groupStartIndex = currentFlatIndex

      const items = entityResults.map((result, idx) => {
        const flatIndex = groupStartIndex + idx
        // Get icon based on result's entityType (not group entityType)
        // This ensures companyGroup (55*) shows Building2, not Building
        const ResultIcon = getEntityIcon(result.entityType)
        return (
          <SearchResultItem
            key={`${result.entityType}-${result.id}`}
            id={result.id}
            title={result.title}
            subtitle={result.subtitle}
            description={result.description}
            image={result.image}
            icon={ResultIcon}
            entityType={result.entityType}
            entityLabel={result.badge}
            badgeEntityType={result.badgeEntityType}
            secondaryBadgeLabel={result.secondaryBadge}
            secondaryBadgeEntityType={result.secondaryBadgeEntityType}
            currentYearIncome={result.currentYearIncome}
            lastYearIncome={result.lastYearIncome}
            query={searchText}
            titleHighlighted={result.titleHighlighted}
            subtitleHighlighted={result.subtitleHighlighted}
            descriptionHighlighted={result.descriptionHighlighted}
            isSelected={flatIndex === selectedIndex}
            onClick={() => handleResultSelect(result)}
            {...getQuickActionProps(result)}
          />
        )
      })

      currentFlatIndex += entityResults.length

      const config = ENTITY_CONFIGS[entityType]
      const isGroupExpanded = expandedEntity === entityType

      // When expanded, show expanded results instead of the default slice
      const displayItems = isGroupExpanded && expandedResults.length > 0
        ? expandedResults.map((result, idx) => {
            const ResultIcon = getEntityIcon(result.entityType)
            return (
              <SearchResultItem
                key={`expanded-${result.entityType}-${result.id}-${idx}`}
                id={result.id}
                title={result.title}
                subtitle={result.subtitle}
                description={result.description}
                image={result.image}
                icon={ResultIcon}
                entityType={result.entityType}
                entityLabel={result.badge}
                badgeEntityType={result.badgeEntityType}
                secondaryBadgeLabel={result.secondaryBadge}
                secondaryBadgeEntityType={result.secondaryBadgeEntityType}
                currentYearIncome={result.currentYearIncome}
                lastYearIncome={result.lastYearIncome}
                query={searchText}
                titleHighlighted={result.titleHighlighted}
                subtitleHighlighted={result.subtitleHighlighted}
                descriptionHighlighted={result.descriptionHighlighted}
                onClick={() => handleResultSelect(result)}
                {...getQuickActionProps(result)}
              />
            )
          })
        : items

      // "Alle anzeigen" → inline expand instead of navigation
      const handleShowMore = () => expandGroup(entityType, searchText)

      // "Zur Tabelle" → hard navigation
      const handleNavigateToTable = config?.tableRoute
        ? () => {
            const url = new URL(config.tableRoute!, window.location.origin)
            if (config.tableColumn && searchText) {
              url.searchParams.set(config.tableColumn, searchText)
            }
            setSearchText('')
            closeResults()
            window.location.href = url.pathname + url.search
          }
        : undefined

      return (
        <SearchResultGroup
          key={entityType}
          label={label}
          icon={Icon}
          count={isGroupExpanded ? expandedResults.length : entityResults.length}
          estimatedTotal={estimatedTotalHits[entityType]}
          onShowMore={handleShowMore}
          entityType={entityType}
          isExpanded={isGroupExpanded}
          isExpandLoading={isGroupExpanded && isExpandingGroup}
          onNavigateToTable={handleNavigateToTable}
          onCollapseExpanded={isGroupExpanded ? collapseGroup : undefined}
        >
          {displayItems}
        </SearchResultGroup>
      )
    })
  }, [results, selectedIndex, searchText, showFreeText, handleResultSelect, estimatedTotalHits, setSearchText, closeResults, activeEntityFilter, expandedEntity, expandedResults, isExpandingGroup, expandGroup, collapseGroup, getQuickActionProps])

  // Calculate total number of result items (for SearchResults index calculation)
  const totalResultCount = useMemo(() => {
    return Object.values(results).reduce((sum, group) => sum + (group?.length ?? 0), 0)
  }, [results])

  // Calculate if results should be shown
  const hasResults = Object.keys(results).length > 0
  const hasRecentSearches = recentSearches.length > 0 && searchText.length === 0
  const hasFavorites = favorites.length > 0 && searchText.length === 0
  const showResults = isOpen && (hasResults || searchText.length >= minSearchLength || hasRecentSearches || hasFavorites)

  return (
    <div ref={ref} data-unified-search className={cn(unifiedSearchVariants({ size, className }), !usePortal && 'flex min-h-0 flex-col')} onKeyDown={handleKeyDown}>
      {/* Search Bar + Filter Chips — must never shrink when results fill the panel */}
      <div className='shrink-0'>
        <SearchBar
          inputRef={inputRef}
          value={searchText}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          placeholder={placeholder}
          isLoading={isLoading}
          showShortcut={showShortcut}
          shortcut={shortcutKey}
          enabledEntities={showEntityIndicators ? resolvedEnabledEntities : []}
          activeFilterTypes={activeFilterTypes}
          compactLabels={compactLabels}
          entityIndicatorPosition={entityIndicatorPosition}
          disabled={disabled}
          autoFocus={autoFocus}
          size={size}
          rightContent={rightContent}
        />

        {/* Filter Chips Below (optional) */}
        {showFilterChips && (
          <SearchFilterChips
            filters={filters}
            lockedFilters={lockedFilters}
            enabledEntities={resolvedEnabledEntities}
            onEntityClick={(_entityType) => {
              // Focus the search input to start searching
              inputRef.current?.focus()
            }}
            onRemove={removeFilter}
            onClearAll={clearFilters}
            size={size}
            showEntityButtonLabels={showEntityButtonLabels}
          />
        )}
      </div>

      {/* Search Results Dropdown */}
      {showResults && (() => {
        const dropdownContent = (
          <>
            {(hasFavorites || hasRecentSearches) && searchText.length === 0 ? (
              <div className="min-h-0 flex-1 overflow-y-auto">
                <div className='py-1'>
                {/* Favorites Section */}
                {hasFavorites && (
                  <>
                    <div className='flex items-center justify-between px-4 py-2 border-b border-border bg-muted/50'>
                      <span className='text-sm font-medium'>Favoriten</span>
                      <button
                        onClick={closeResults}
                        className='flex h-6 w-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground'
                        aria-label='Schließen'
                      >
                        <X className='h-3.5 w-3.5' />
                      </button>
                    </div>
                    <div className='py-1'>
                      {favorites.map((fav) => {
                        const FavIcon = getEntityIcon(fav.entityType as SearchEntityType)
                        return (
                          <SearchResultItem
                            key={`fav-${fav.entityType}-${fav.id}`}
                            id={fav.id}
                            title={fav.title}
                            subtitle={fav.subtitle}
                            description={fav.description}
                            image={fav.image}
                            icon={FavIcon}
                            entityType={fav.entityType as SearchEntityType}
                            entityLabel={fav.badge}
                            badgeEntityType={fav.badgeEntityType as SearchEntityType | undefined}
                            onClick={() => {
                              const result: SearchResult = {
                                id: fav.id,
                                entityType: fav.entityType as SearchEntityType,
                                title: fav.title,
                                subtitle: fav.subtitle,
                                description: fav.description,
                                image: fav.image,
                                badge: fav.badge,
                                badgeEntityType: fav.badgeEntityType as SearchEntityType | undefined
                              }
                              handleResultSelect(result)
                            }}
                            showQuickActions
                            onToggleFavorite={() => removeFavorite(fav.id, fav.entityType)}
                            isFavorited
                          />
                        )
                      })}
                    </div>
                  </>
                )}

                {/* Recent Searches Section */}
                {hasRecentSearches && (
                  <>
                    <div className={cn('flex items-center justify-between px-4 py-2 border-b border-border bg-muted/50', hasFavorites && 'border-t')}>
                      <span className='text-sm font-medium'>Letzte Suchen</span>
                      {!hasFavorites && (
                        <button
                          onClick={closeResults}
                          className='flex h-6 w-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground'
                          aria-label='Schließen'
                        >
                          <X className='h-3.5 w-3.5' />
                        </button>
                      )}
                    </div>
                    <div className='py-1'>
                      {recentSearches.map((query) => {
                        // Detect entity type from query pattern for icon
                        const patterns = findMatchingPatterns(query)
                        const detectedEntity = patterns.length > 0 ? patterns[0].entityType : null
                        const RecentIcon = detectedEntity ? getEntityIcon(detectedEntity) : Clock
                        const recentColorClasses = detectedEntity
                          ? getEntityColorClasses(detectedEntity)
                          : null

                        return (
                          <div
                            key={query}
                            className='flex items-center gap-3 px-3 py-2 cursor-pointer hover:bg-muted/50 rounded-md mx-1 group'
                            onClick={() => {
                              setSearchText(query)
                              openResults()
                            }}
                          >
                            <RecentIcon
                              className={cn(
                                'h-4 w-4 shrink-0',
                                recentColorClasses ? recentColorClasses.text : 'text-muted-foreground'
                              )}
                            />
                            <span className='flex-1 truncate text-sm'>{query}</span>
                            <button
                              className='flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground'
                              onClick={(e) => {
                                e.stopPropagation()
                                removeRecentSearch(query)
                              }}
                              aria-label={`"${query}" entfernen`}
                            >
                              <X className='h-3 w-3' />
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  </>
                )}
              </div>
              </div>
            ) : (
              <>
                {/* Header - stays fixed at top */}
                <div className='flex shrink-0 items-center justify-between px-4 py-3 border-b border-border bg-muted/50'>
                  <span className='text-sm font-medium'>Suchergebnisse für &quot;{searchText}&quot;</span>
                  <button
                    onClick={closeResults}
                    className='flex h-6 w-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground'
                    aria-label='Schließen'
                  >
                    <X className='h-3.5 w-3.5' />
                  </button>
                </div>

                {/* Entity Filter Tabs - stays fixed below header */}
                {resolvedEnabledEntities.length > 1 && Object.keys(results).length > 0 && (
                  <div className='shrink-0'>
                    <SearchEntityTabs
                      entities={resolvedEnabledEntities}
                      activeEntity={activeEntityFilter}
                      onEntityChange={setActiveEntityFilter}
                      size={size === 'sm' ? 'sm' : 'default'}
                    />
                  </div>
                )}

                {/* Results - fills remaining space and scrolls internally */}
                <SearchResults
                  ref={resultsRef}
                  className='min-h-0 flex-1'
                  isOpen={true}
                  results={results}
                  fitContainer
                  selectedIndex={selectedIndex}
                  onSelect={handleResultSelect}
                  onClose={closeResults}
                  showFreeText={showFreeText && searchText.length > 0}
                  freeTextValue={searchText}
                  onFreeTextSelect={() => {
                    onFreeTextSearch?.(searchText)
                    setSearchText('')
                    closeResults()
                  }}
                  showTableSearch={showTableSearch && searchText.length > 0}
                  tableSearchEntities={(activeEntityFilter
                    ? [activeEntityFilter]
                    : hasResults
                      ? resolvedEnabledEntities.filter((e) => e in results)
                      : resolvedEnabledEntities
                  ).filter((e) => ENTITY_CONFIGS[e]?.tableRoute)}
                  onTableSearchSelect={(entityType) => {
                    if (onTableSearch) {
                      onTableSearch(entityType, searchText)
                    } else {
                      const config = ENTITY_CONFIGS[entityType]
                      if (config?.tableRoute) {
                        const url = new URL(config.tableRoute, window.location.origin)
                        if (config.tableColumn && searchText) {
                          url.searchParams.set(config.tableColumn, searchText)
                        }
                        window.location.href = url.pathname + url.search
                      }
                    }
                    setSearchText('')
                    closeResults()
                  }}
                  isLoading={isLoading}
                  childrenCount={totalResultCount}
                >
                  {renderResultGroups}
                </SearchResults>
              </>
            )}
          </>
        )

        // Portal mode: render on document.body with fixed positioning (default for sidebar/page search)
        if (usePortal) {
          return typeof document !== 'undefined' && createPortal(
            <div
              ref={dropdownRef}
              className='fixed z-[1000] flex flex-col bg-popover rounded-lg shadow-2xl border border-border overflow-hidden'
              style={{
                top: popoverPosition.top,
                left: popoverPosition.left,
                width: popoverPosition.width,
                maxHeight: '70vh',
                pointerEvents: 'auto'
              }}
            >
              {dropdownContent}
            </div>,
            document.body
          )
        }

        // Inline mode: render in-flow inside parent Popover as one unified panel
        return (
          <div
            ref={dropdownRef}
            className='-mx-2 -mb-2 mt-2 flex min-h-0 flex-1 flex-col overflow-hidden border-t border-border'
          >
            {dropdownContent}
          </div>
        )
      })()}
    </div>
  )
}

UnifiedSearch.displayName = 'UnifiedSearch'

export { UnifiedSearch, unifiedSearchVariants }
