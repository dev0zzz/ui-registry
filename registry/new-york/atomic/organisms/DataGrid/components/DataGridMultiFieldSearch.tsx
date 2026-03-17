'use client'

import * as React from 'react'
import { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { X, Search } from 'lucide-react'
import { createPortal } from 'react-dom'

import { cn } from '@/lib/utils'
import { EntityIcon, getEntityColorClasses } from '@/components/atomic/atoms/EntityIcon'
import { SearchResultItem } from '@/components/atomic/molecules/SearchResultItem'
import { Kbd } from '@/components/atomic/atoms/Kbd'
import { Button } from '@/components/atomic/atoms/Button'
import type { SearchResult } from '@/components/atomic/organisms/UnifiedSearch/config/types'
import { getEntityLabel } from '@/types/entities'
import { useFieldSearch } from '../hooks/useFieldSearch'
import { useGetPvas } from '@/hooks/requests/useGetPvas'
import { useGetMyAdmNrs } from '@/hooks/requests/useGetMyAdmNrs'
import { useGetMyIdmNrs } from '@/hooks/requests/useGetMyIdmNrs'
import type { DataGridSearchField, DataGridFilterValues } from '../types'

// ============================================
// Types
// ============================================

export interface DataGridMultiFieldSearchProps {
  /** Field definitions */
  fields: DataGridSearchField[]
  /** Current filter values */
  filterValues: DataGridFilterValues
  /** Set a filter value by key */
  onFilterChange: (key: string, value: string) => void
  /** Remove a filter by key */
  onClearFilter: (key: string) => void
  /** Free-text search handler (Meilisearch) */
  onFreeTextSearch: (query: string) => void
  /** Current free-text search value */
  searchValue: string
  /** Disabled state */
  disabled?: boolean
  /** Size variant */
  size?: 'sm' | 'default'
  /** Direct navigation for product IDs (7-digit articles) */
  onDirectProductNavigation?: (productId: string) => void
}

// ============================================
// Width classes by field width hint
// ============================================

const widthClasses: Record<string, string> = {
  narrow: 'flex-1',
  medium: 'flex-1',
  wide: 'flex-1',
}

const iconOnlyWidthClasses: Record<string, string> = {
  narrow: 'flex-1',
  medium: 'flex-1',
  wide: 'flex-1',
}

// ============================================
// FieldInput (individual field with autocomplete)
// ============================================

interface FieldInputProps {
  field: DataGridSearchField
  isActive: boolean
  onFocus: () => void
  onSubmit: (value: string) => void
  disabled?: boolean
  size: 'sm' | 'default'
  dropdownRef: React.RefObject<HTMLDivElement | null>
  barRef: React.RefObject<HTMLDivElement | null>
  currentValue?: string
  onClear: () => void
  preloadedResults?: SearchResult[]
  /** Increment to clear the field's uncommitted query from outside */
  clearTrigger?: number
  /** Hide labels, show only icons (responsive intermediate step) */
  iconOnly?: boolean
  /** Called when the uncommitted query changes (for dynamic flex) */
  onQueryChange?: (hasQuery: boolean) => void
}

function FieldInput({
  field,
  isActive,
  onFocus,
  onSubmit,
  disabled,
  size,
  dropdownRef,
  barRef,
  currentValue,
  onClear,
  preloadedResults,
  clearTrigger,
  iconOnly,
  onQueryChange,
}: FieldInputProps) {
  const fieldRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const resultsRef = useRef<HTMLDivElement>(null)
  const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0, width: 0 })
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [prevResultsLength, setPrevResultsLength] = useState(0)

  const { results, isLoading, query, setQuery } = useFieldSearch({
    field,
    preloadedResults,
    limit: 10,
  })

  // Wrap setQuery to synchronously notify parent of query presence (for dynamic flex)
  const setQueryWithNotify = useCallback(
    (q: string) => {
      setQuery(q)
      onQueryChange?.(q.length > 0)
    },
    [setQuery, onQueryChange]
  )

  // Clear uncommitted query when clearTrigger changes (from "clear all" button)
  const prevClearTrigger = useRef(clearTrigger)
  useEffect(() => {
    if (clearTrigger !== prevClearTrigger.current) {
      prevClearTrigger.current = clearTrigger
      if (query !== '') setQueryWithNotify('')
    }
  }, [clearTrigger, query, setQueryWithNotify])

  // FreeTextOption index logic: for isFreeText fields, index 0 = FreeTextOption
  const hasFreeTextOption = !!field.isFreeText && query.length >= 1
  const resultStartIndex = hasFreeTextOption ? 1 : 0
  const totalSelectableItems = resultStartIndex + results.length

  // Reset selection when results change (state-based, avoids ref access during render)
  if (results.length !== prevResultsLength) {
    setPrevResultsLength(results.length)
    if (selectedIndex !== 0) setSelectedIndex(0)
  }

  // Position dropdown below the whole bar
  useEffect(() => {
    if (!isActive || !fieldRef.current) return

    function updatePosition() {
      const fieldRect = fieldRef.current!.getBoundingClientRect()
      const barRect = barRef.current?.getBoundingClientRect()
      const vw = window.innerWidth
      const padding = 8

      let left = barRect?.left ?? fieldRect.left
      let width = barRect?.width ?? Math.max(fieldRect.width, 320)

      if (width > vw - padding * 2) width = vw - padding * 2
      if (left + width > vw - padding) left = vw - padding - width
      if (left < padding) left = padding

      setDropdownPos({ top: fieldRect.bottom + 4, left, width })
    }

    updatePosition()
    window.addEventListener('resize', updatePosition)
    return () => window.removeEventListener('resize', updatePosition)
  }, [isActive, barRef])

  const handleSelect = useCallback(
    (result: SearchResult) => {
      onSubmit(result.id)
      setQueryWithNotify('')
    },
    [onSubmit, setQueryWithNotify]
  )

  // Track whether Enter was already handled via keydown (prevents double-submit on blur)
  const submittedViaKeydownRef = useRef(false)

  const submitCurrentValue = useCallback(() => {
    if (hasFreeTextOption && selectedIndex === 0) {
      onSubmit(query.trim())
      setQueryWithNotify('')
    } else if (results.length > 0) {
      const resultIndex = selectedIndex - resultStartIndex
      if (resultIndex >= 0 && resultIndex < results.length) {
        handleSelect(results[resultIndex])
      }
    } else if (query.trim().length > 0) {
      onSubmit(query.trim())
      setQueryWithNotify('')
    }
  }, [hasFreeTextOption, selectedIndex, onSubmit, query, setQueryWithNotify, results, resultStartIndex, handleSelect])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setQueryWithNotify('')
      inputRef.current?.blur()
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex((prev) => {
        const next = Math.min(prev + 1, totalSelectableItems - 1)
        // Scroll only result items (offset by resultStartIndex in the DOM children)
        const childIndex = next - resultStartIndex
        if (childIndex >= 0) {
          // +resultStartIndex accounts for the FreeTextOption DOM element
          resultsRef.current?.children[next]?.scrollIntoView({ block: 'nearest' })
        }
        return next
      })
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex((prev) => {
        const next = Math.max(prev - 1, 0)
        resultsRef.current?.children[next]?.scrollIntoView({ block: 'nearest' })
        return next
      })
    }
    if (e.key === 'Enter') {
      e.preventDefault()
      submittedViaKeydownRef.current = true
      submitCurrentValue()
    }
  }

  // Tablet fix: virtual keyboards often blur the input on Enter/Go/Done
  // instead of firing a keydown event. Submit the pending value on blur.
  const handleBlur = useCallback((e: React.FocusEvent) => {
    if (submittedViaKeydownRef.current) {
      submittedViaKeydownRef.current = false
      return
    }
    // Don't submit if focus moved within the field (e.g. clicking X button)
    // or to the autocomplete dropdown (clicking a result)
    const related = e.relatedTarget as Node | null
    if (related && fieldRef.current?.contains(related)) return
    if (related && dropdownRef.current?.contains(related)) return
    if (query.trim().length > 0) {
      onSubmit(query.trim())
      setQueryWithNotify('')
    }
  }, [query, onSubmit, setQueryWithNotify])

  const colorClasses = field.entityType ? getEntityColorClasses(field.entityType) : null
  const hasActiveValue = !!currentValue

  return (
    <>
      <div
        ref={fieldRef}
        className={cn(
          'flex items-center gap-1 min-w-0 overflow-hidden',
          (iconOnly ? iconOnlyWidthClasses : widthClasses)[field.width ?? 'medium'],
          hasActiveValue && 'opacity-50'
        )}
        title={iconOnly ? field.label : undefined}
        onClick={() => {
          if (!disabled && !hasActiveValue) inputRef.current?.focus()
        }}
      >
        {/* Entity icon or search icon for freetext */}
        {field.isFreeText && field.entityType ? (
          <EntityIcon
            entityType={field.entityType}
            size='xs'
            className={cn('shrink-0', getEntityColorClasses(field.entityType)?.text)}
          />
        ) : field.isFreeText ? (
          <Search className='h-3.5 w-3.5 shrink-0 text-muted-foreground' />
        ) : field.entityType ? (
          <EntityIcon
            entityType={field.entityType}
            size='xs'
            className={cn('shrink-0', colorClasses?.text)}
          />
        ) : null}

        {/* Label (hidden in icon-only mode, on focus, or when text entered) */}
        {!iconOnly && !isActive && query.length === 0 && (
          <span
            className={cn(
              'text-[10px] font-medium shrink-0 select-none',
              colorClasses?.text ?? 'text-muted-foreground'
            )}
          >
            {field.label}
          </span>
        )}

        {/* Input or active value display */}
        {hasActiveValue ? (
          <div className='flex items-center gap-0.5 min-w-0'>
            <span className='text-xs font-medium truncate'>{currentValue}</span>
            <Button
              variant='ghost'
              size='icon'
              onClick={(e) => {
                e.stopPropagation()
                onClear()
              }}
              className='shrink-0 rounded-full p-0 opacity-70 hover:opacity-100 h-4 w-4'
              aria-label={`${field.label} Filter entfernen`}
            >
              <X className='h-2.5 w-2.5' />
            </Button>
          </div>
        ) : (
          <div className='flex items-center flex-1 min-w-0 gap-0.5'>
            <input
              ref={inputRef}
              type='text'
              value={query}
              onChange={(e) => setQueryWithNotify(e.target.value)}
              onFocus={onFocus}
              onBlur={handleBlur}
              onKeyDown={handleKeyDown}
              placeholder={field.placeholder}
              disabled={disabled}
              enterKeyHint='search'
              className={cn(
                'flex-1 min-w-[40px] bg-transparent outline-none placeholder:text-muted-foreground/50',
                size === 'sm' ? 'text-xs h-full' : 'text-sm h-full'
              )}
              autoComplete='off'
            />
            {query.length > 0 && (
              <Button
                variant='ghost'
                size='icon'
                onClick={(e) => {
                  e.stopPropagation()
                  setQueryWithNotify('')
                  inputRef.current?.focus()
                }}
                className='shrink-0 rounded-full p-0 opacity-50 hover:opacity-100 h-4 w-4'
                aria-label={`${field.label} Eingabe löschen`}
              >
                <X className='h-2.5 w-2.5' />
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Autocomplete dropdown via portal */}
      {isActive && query.length >= 1 && !hasActiveValue && typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={dropdownRef}
            className='fixed z-[1000] bg-popover rounded-lg shadow-2xl border border-border overflow-hidden'
            style={{
              top: dropdownPos.top,
              left: dropdownPos.left,
              width: dropdownPos.width,
            }}
          >
            <div ref={resultsRef} className='max-h-[40vh] overflow-y-auto py-1'>
              {/* Free-text search option as first entry (entity icon + label) */}
              {hasFreeTextOption && (
                <div
                  role='option'
                  aria-selected={selectedIndex === 0}
                  data-selected={selectedIndex === 0}
                  onClick={() => {
                    onSubmit(query.trim())
                    setQueryWithNotify('')
                  }}
                  className={cn(
                    'flex cursor-pointer items-center gap-3 px-3 py-2 transition-colors',
                    selectedIndex === 0 ? 'bg-accent text-accent-foreground' : 'hover:bg-muted/50'
                  )}
                >
                  {field.entityType ? (
                    <EntityIcon entityType={field.entityType} size='sm' />
                  ) : (
                    <div className='flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted'>
                      <Search className='h-4 w-4 text-muted-foreground' />
                    </div>
                  )}
                  <div className='min-w-0 flex-1'>
                    <span className='text-sm'>
                      {field.entityType ? getEntityLabel(field.entityType) : 'Ergebnisse'} suchen:{' '}
                    </span>
                    <span className='font-medium'>&quot;{query}&quot;</span>
                  </div>
                  <Kbd size='sm'>Enter</Kbd>
                </div>
              )}

              {isLoading && results.length === 0 && !hasFreeTextOption && (
                <div className='flex items-center justify-center py-4 text-sm text-muted-foreground'>
                  Suche...
                </div>
              )}

              {!isLoading && results.length === 0 && query.length >= 1 && !hasFreeTextOption && (
                <div className='flex items-center justify-center py-4 text-sm text-muted-foreground'>
                  Keine Ergebnisse
                </div>
              )}

              {results.map((result, index) => (
                <SearchResultItem
                  key={`${result.entityType}-${result.id}`}
                  id={result.id}
                  title={result.title}
                  subtitle={result.subtitle}
                  description={result.description}
                  image={result.image}
                  entityType={result.entityType}
                  query={query}
                  entityLabel={result.badge}
                  badgeEntityType={result.badgeEntityType}
                  titleHighlighted={result.titleHighlighted}
                  subtitleHighlighted={result.subtitleHighlighted}
                  descriptionHighlighted={result.descriptionHighlighted}
                  secondaryBadgeLabel={result.secondaryBadge}
                  secondaryBadgeEntityType={result.secondaryBadgeEntityType}
                  currentYearIncome={result.currentYearIncome}
                  lastYearIncome={result.lastYearIncome}
                  isSelected={index + resultStartIndex === selectedIndex}
                  onClick={() => handleSelect(result)}
                />
              ))}
            </div>
          </div>,
          document.body
        )}
    </>
  )
}

// ============================================
// Dynamic flex helper
// ============================================

function getFieldFlex(
  field: DataGridSearchField,
  activeFieldId: string | null,
  activeFieldHasQuery: boolean,
  filterValues: DataGridFilterValues,
  searchValue: string,
): number {
  const fieldId = field.id
  const isActive = activeFieldId === fieldId
  const hasCommittedValue = field.isFreeText
    ? !!searchValue
    : !!(field.filterKey && filterValues[field.filterKey])
  const committedValue = field.isFreeText
    ? searchValue
    : (field.filterKey ? String(filterValues[field.filterKey] ?? '') : '')

  // Typing state: active field grows, others shrink
  if (activeFieldId && activeFieldHasQuery) {
    if (isActive) return 4
    return 0
  }

  // After submit: proportional to content length
  if (hasCommittedValue) {
    return Math.max(1, Math.min(committedValue.length / 8, 3))
  }

  // Default: equal distribution
  return 1
}

// ============================================
// Main Component
// ============================================

function DataGridMultiFieldSearch({
  fields,
  filterValues,
  onFilterChange,
  onClearFilter,
  onFreeTextSearch,
  searchValue,
  disabled = false,
  size = 'sm',
}: DataGridMultiFieldSearchProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const [activeFieldId, setActiveFieldId] = useState<string | null>(null)
  const [activeFieldHasQuery, setActiveFieldHasQuery] = useState(false)
  const [barWidth, setBarWidth] = useState(1200)
  const [clearTrigger, setClearTrigger] = useState(0)

  // Reset query tracking when active field changes
  const handleSetActiveField = useCallback((id: string | null) => {
    setActiveFieldId(id)
    setActiveFieldHasQuery(false)
  }, [])

  // Preloaded data for PVA/ADM/IDM fields
  const { mappedPvas } = useGetPvas()
  const { mappedAdmNrs } = useGetMyAdmNrs()
  const { mappedIdmNrs } = useGetMyIdmNrs()

  const pvaSearchResults = useMemo<SearchResult[]>(
    () =>
      mappedPvas.map((pva) => ({
        id: pva.key,
        title: pva.key,
        subtitle: pva.value,
        entityType: 'pva' as const,
      })),
    [mappedPvas]
  )

  const admSearchResults = useMemo<SearchResult[]>(
    () =>
      mappedAdmNrs.map((adm) => ({
        id: adm.key,
        title: adm.key,
        subtitle: adm.value,
        entityType: 'adm' as const,
      })),
    [mappedAdmNrs]
  )

  const idmSearchResults = useMemo<SearchResult[]>(
    () =>
      mappedIdmNrs.map((idm) => ({
        id: idm.key,
        title: idm.key,
        subtitle: idm.value,
        entityType: 'idm' as const,
      })),
    [mappedIdmNrs]
  )

  const getPreloaded = useCallback(
    (field: DataGridSearchField): SearchResult[] | undefined => {
      const primary = field.searchEntities?.[0] ?? field.entityType
      if (primary === 'pva') return pvaSearchResults
      if (primary === 'adm') return admSearchResults
      if (primary === 'idm') return idmSearchResults
      return undefined
    },
    [pvaSearchResults, admSearchResults, idmSearchResults]
  )

  // ResizeObserver for responsive collapse
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (entry) setBarWidth(entry.contentRect.width)
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Close dropdown on outside click
  useEffect(() => {
    if (!activeFieldId) return

    function handleMouseDown(e: MouseEvent) {
      const target = e.target as Node
      if (containerRef.current?.contains(target)) return
      if (dropdownRef.current?.contains(target)) return
      handleSetActiveField(null)
    }

    function handleEscape(e: KeyboardEvent) {
      if (e.key === 'Escape') handleSetActiveField(null)
    }

    document.addEventListener('mousedown', handleMouseDown)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleMouseDown)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [activeFieldId])

  // Determine visible fields based on width (3-tier responsive)
  // >= 800: all inline with labels | 600–799: all inline, icon-only | < 600: overflow popover
  const showAllInline = barWidth >= 500
  const iconOnly = barWidth < 900 && barWidth >= 500
  const freeTextField = fields.find((f) => f.isFreeText)
  const entityFields = fields.filter((f) => !f.isFreeText)
  const primaryFields = showAllInline ? entityFields : entityFields.slice(0, 2) // Art.Nr. + Fam.
  const overflowFields = showAllInline ? [] : entityFields.slice(2)

  const handleFieldSubmit = useCallback(
    (field: DataGridSearchField, value: string) => {
      if (field.isFreeText) {
        onFreeTextSearch(value)
      } else if (field.filterKey) {
        onFilterChange(field.filterKey, value)
      }
      handleSetActiveField(null)
    },
    [onFilterChange, onFreeTextSearch, handleSetActiveField]
  )

  const handleFieldClear = useCallback(
    (field: DataGridSearchField) => {
      if (field.isFreeText) {
        onFreeTextSearch('')
      } else if (field.filterKey) {
        onClearFilter(field.filterKey)
      }
    },
    [onClearFilter, onFreeTextSearch]
  )

  // Check if any field has a committed value
  const hasAnyValue = !!searchValue || entityFields.some((f) => f.filterKey && filterValues[f.filterKey])

  const handleClearAll = () => {
    // Clear all committed filter values
    for (const field of entityFields) {
      if (field.filterKey && filterValues[field.filterKey]) {
        onClearFilter(field.filterKey)
      }
    }
    // Clear free-text search
    if (searchValue) {
      onFreeTextSearch('')
    }
    // Clear uncommitted queries in all FieldInputs
    setClearTrigger((prev) => prev + 1)
    handleSetActiveField(null)
  }

  return (
      <div
        ref={containerRef}
        className={cn(
          'flex items-center overflow-hidden rounded-md border border-input bg-card transition-colors focus-within:ring-1 focus-within:ring-ring',
          size === 'sm' ? 'h-8' : 'h-10',
          disabled && 'opacity-50 pointer-events-none'
        )}
      >
        {/* Free-text field (also shows product ID when detected) */}
        {freeTextField && (
          <div
            className='min-w-[48px] px-2 transition-[flex-grow] duration-200 ease-out overflow-hidden'
            style={{ flex: getFieldFlex(freeTextField, activeFieldId, activeFieldHasQuery, filterValues, searchValue) }}
          >
            <FieldInput
              field={freeTextField}
              isActive={activeFieldId === freeTextField.id}
              onFocus={() => handleSetActiveField(freeTextField.id)}
              onSubmit={(value) => handleFieldSubmit(freeTextField, value)}
              disabled={disabled}
              size={size}
              dropdownRef={dropdownRef}
              barRef={containerRef}
              currentValue={searchValue || undefined}
              onClear={() => handleFieldClear(freeTextField)}
              preloadedResults={getPreloaded(freeTextField)}
              clearTrigger={clearTrigger}
              onQueryChange={setActiveFieldHasQuery}
              iconOnly={activeFieldId !== freeTextField.id && activeFieldHasQuery}
            />
          </div>
        )}

        {/* Primary entity fields (always visible) */}
        {primaryFields.map((field) => {
          const isCollapsed = activeFieldId !== field.id && activeFieldHasQuery
          return (
            <React.Fragment key={field.id}>
              <div className='w-px h-4 bg-border shrink-0' aria-hidden='true' />
              <div
                className='min-w-[32px] px-2.5 transition-[flex-grow] duration-200 ease-out overflow-hidden'
                style={{ flex: getFieldFlex(field, activeFieldId, activeFieldHasQuery, filterValues, searchValue) }}
              >
                <FieldInput
                  field={field}
                  isActive={activeFieldId === field.id}
                  onFocus={() => handleSetActiveField(field.id)}
                  onSubmit={(value) => handleFieldSubmit(field, value)}
                  disabled={disabled}
                  size={size}
                  dropdownRef={dropdownRef}
                  barRef={containerRef}
                  currentValue={field.filterKey ? (String(filterValues[field.filterKey] ?? '') || undefined) : undefined}
                  onClear={() => handleFieldClear(field)}
                  preloadedResults={getPreloaded(field)}
                  clearTrigger={clearTrigger}
                  iconOnly={iconOnly || isCollapsed}
                  onQueryChange={activeFieldId === field.id ? setActiveFieldHasQuery : undefined}
                />
              </div>
            </React.Fragment>
          )
        })}

        {/* Overflow fields (visible when wide enough) */}
        {showAllInline &&
          overflowFields.map((field) => {
            const isCollapsed = activeFieldId !== field.id && activeFieldHasQuery
            return (
              <React.Fragment key={field.id}>
                <div className='w-px h-4 bg-border shrink-0' aria-hidden='true' />
                <div
                  className='min-w-[32px] px-2.5 transition-[flex-grow] duration-200 ease-out overflow-hidden'
                  style={{ flex: getFieldFlex(field, activeFieldId, activeFieldHasQuery, filterValues, searchValue) }}
                >
                  <FieldInput
                    field={field}
                    isActive={activeFieldId === field.id}
                    onFocus={() => handleSetActiveField(field.id)}
                    onSubmit={(value) => handleFieldSubmit(field, value)}
                    disabled={disabled}
                    size={size}
                    dropdownRef={dropdownRef}
                    barRef={containerRef}
                    currentValue={field.filterKey ? (String(filterValues[field.filterKey] ?? '') || undefined) : undefined}
                    onClear={() => handleFieldClear(field)}
                    preloadedResults={getPreloaded(field)}
                    clearTrigger={clearTrigger}
                    iconOnly={iconOnly || isCollapsed}
                    onQueryChange={activeFieldId === field.id ? setActiveFieldHasQuery : undefined}
                  />
                </div>
              </React.Fragment>
            )
          })}

        {/* Overflow popover trigger (narrow viewport) */}
        {!showAllInline && overflowFields.length > 0 && (
          <>
            <div className='w-px h-4 bg-border shrink-0' aria-hidden='true' />
            <OverflowPopover
              fields={overflowFields}
              filterValues={filterValues}
              activeFieldId={activeFieldId}
              onFieldFocus={handleSetActiveField}
              onFieldSubmit={handleFieldSubmit}
              onFieldClear={handleFieldClear}
              disabled={disabled}
              size={size}
              dropdownRef={dropdownRef}
              barRef={containerRef}
              getPreloaded={getPreloaded}
              clearTrigger={clearTrigger}
            />
          </>
        )}

        {/* Clear all button */}
        {hasAnyValue && (
          <>
            <div className='w-px h-4 bg-border shrink-0' aria-hidden='true' />
            <Button
              variant='ghost'
              size='icon'
              onClick={handleClearAll}
              className='shrink-0 h-full px-2 rounded-none opacity-50 hover:opacity-100'
              aria-label='Alle Filter entfernen'
            >
              <X className='h-3.5 w-3.5' />
            </Button>
          </>
        )}
      </div>
  )
}

// ============================================
// Overflow Popover (narrow viewports)
// ============================================

interface OverflowPopoverProps {
  fields: DataGridSearchField[]
  filterValues: DataGridFilterValues
  activeFieldId: string | null
  onFieldFocus: (id: string) => void
  onFieldSubmit: (field: DataGridSearchField, value: string) => void
  onFieldClear: (field: DataGridSearchField) => void
  disabled?: boolean
  size: 'sm' | 'default'
  dropdownRef: React.RefObject<HTMLDivElement | null>
  barRef: React.RefObject<HTMLDivElement | null>
  getPreloaded: (field: DataGridSearchField) => SearchResult[] | undefined
  clearTrigger?: number
}

function OverflowPopover({
  fields,
  filterValues,
  activeFieldId,
  onFieldFocus,
  onFieldSubmit,
  onFieldClear,
  disabled,
  size,
  dropdownRef,
  barRef,
  getPreloaded,
  clearTrigger,
}: OverflowPopoverProps) {
  const [isOpen, setIsOpen] = useState(false)
  const popoverRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [popoverPos, setPopoverPos] = useState({ top: 0, left: 0, width: 0 })

  const activeCount = fields.filter((f) => f.filterKey && filterValues[f.filterKey]).length

  useEffect(() => {
    if (!isOpen || !triggerRef.current) return

    function updatePosition() {
      const rect = triggerRef.current!.getBoundingClientRect()
      const vw = window.innerWidth
      const padding = 8
      const popoverWidth = 280

      let left = rect.right - popoverWidth
      if (left < padding) left = padding
      if (left + popoverWidth > vw - padding) left = vw - padding - popoverWidth

      setPopoverPos({ top: rect.bottom + 4, left, width: popoverWidth })
    }

    updatePosition()
    window.addEventListener('resize', updatePosition)
    return () => window.removeEventListener('resize', updatePosition)
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return

    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node
      if (popoverRef.current?.contains(target)) return
      if (triggerRef.current?.contains(target)) return
      if (dropdownRef.current?.contains(target)) return
      setIsOpen(false)
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen, dropdownRef])

  return (
    <>
      <Button
        ref={triggerRef}
        variant='ghost'
        size='sm'
        onClick={() => setIsOpen(!isOpen)}
        className='h-full px-2 text-xs text-muted-foreground hover:text-foreground shrink-0'
      >
        +{fields.length}
        {activeCount > 0 && (
          <span className='ml-1 rounded-full bg-primary/20 text-primary text-[10px] px-1'>
            {activeCount}
          </span>
        )}
      </Button>

      {isOpen && typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={popoverRef}
            className='fixed z-[999] bg-popover rounded-lg shadow-xl border border-border p-3'
            style={{
              top: popoverPos.top,
              left: popoverPos.left,
              width: popoverPos.width,
            }}
          >
            <div className='flex flex-col gap-2'>
              {fields.map((field) => (
                <div key={field.id} className='flex items-center gap-2'>
                  <FieldInput
                    field={{ ...field, width: 'wide' }}
                    isActive={activeFieldId === field.id}
                    onFocus={() => onFieldFocus(field.id)}
                    onSubmit={(value) => onFieldSubmit(field, value)}
                    disabled={disabled}
                    size={size}
                    dropdownRef={dropdownRef}
                    barRef={barRef}
                    currentValue={field.filterKey ? (String(filterValues[field.filterKey] ?? '') || undefined) : undefined}
                    onClear={() => onFieldClear(field)}
                    preloadedResults={getPreloaded(field)}
                    clearTrigger={clearTrigger}
                  />
                </div>
              ))}
            </div>
          </div>,
          document.body
        )}
    </>
  )
}

export { DataGridMultiFieldSearch }
