'use client'

import * as React from 'react'
import { useState, useRef, useEffect } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { X } from 'lucide-react'
import { createPortal } from 'react-dom'

import { cn } from '@/lib/utils'
import { EntityIcon, getEntityIcon, getEntityLabel, getEntityColorClasses } from '@/components/atomic/atoms/EntityIcon'
import { SearchChip } from '@/components/atomic/molecules/SearchChip'
import { SearchResultItem } from '@/components/atomic/molecules/SearchResultItem'
import { Input } from '@/components/atomic/atoms/Input'
import { Button } from '@/components/atomic/atoms/Button'
import type { SearchEntityType, SearchFilter, SearchResult } from '@/components/atomic/organisms/UnifiedSearch'
import { findMatchingPatterns } from '@/components/atomic/organisms/UnifiedSearch/utils/entityDetection'
import { useSectionSearch } from './hooks/useSectionSearch'

// ============================================
// Types
// ============================================

export interface InlineFilter {
  id: string
  label: string
  placeholder: string
  entityType?: SearchEntityType
}

export interface SplitSearchSection {
  id: string
  label: string
  placeholder: string
  entityType: SearchEntityType
  entities: SearchEntityType[]
  inlineFilters?: InlineFilter[]
  chips?: SearchFilter[]
  lockedChips?: SearchFilter[]
}

export interface SplitSearchBarProps extends VariantProps<typeof splitSearchBarVariants> {
  ref?: React.Ref<HTMLDivElement>
  sections: SplitSearchSection[]
  onSelect: (result: SearchResult, sectionId: string) => void
  onChipRemove?: (chipId: string, sectionId: string) => void
  maxResults?: number
  className?: string
  rightContent?: React.ReactNode
}

// ============================================
// Variants (matches SearchBar exactly)
// ============================================

const splitSearchBarVariants = cva(
  'relative grid w-full items-center overflow-hidden rounded-md border border-input bg-card transition-colors focus-within:ring-1 focus-within:ring-ring',
  {
    variants: {
      size: {
        sm: 'h-8 px-2 text-sm',
        default: 'h-10 px-3 text-sm',
      },
    },
    defaultVariants: {
      size: 'sm',
    },
  }
)

// ============================================
// Section Component (one half of the bar)
// ============================================

interface SectionInputProps {
  section: SplitSearchSection
  isActive: boolean
  onFocus: () => void
  onSelect: (result: SearchResult) => void
  onChipRemove?: (chipId: string) => void
  maxResults: number
  size: 'sm' | 'default'
  dropdownRef: React.RefObject<HTMLDivElement | null>
  barRef: React.RefObject<HTMLDivElement | null>
  showFiltersInBar: boolean
}

function SectionInput({
  section,
  isActive,
  onFocus,
  onSelect,
  onChipRemove,
  maxResults,
  size,
  dropdownRef,
  barRef,
  showFiltersInBar,
}: SectionInputProps) {
  const sectionRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const resultsRef = useRef<HTMLDivElement>(null)
  const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0, width: 0 })
  const [selectedIndex, setSelectedIndex] = useState(0)

  const { results, isLoading, query, setQuery, inlineFilterValues, setInlineFilterValue, clearAll, estimatedTotalHits } =
    useSectionSearch({
    entities: section.entities,
    limit: maxResults,
    inlineFilterIds: section.inlineFilters?.map((f) => f.id),
  })

  // Reset selection when results change
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resetting keyboard selection index when search results change
    setSelectedIndex(0)
  }, [results.length])

  // Position dropdown below the WHOLE search bar, clamped to viewport
  useEffect(() => {
    if (!isActive || !sectionRef.current) return

    function updatePosition() {
      const sectionRect = sectionRef.current!.getBoundingClientRect()
      const barRect = barRef.current?.getBoundingClientRect()
      const vw = window.innerWidth
      const padding = 8

      let left = barRect?.left ?? sectionRect.left
      let width = barRect?.width ?? Math.max(sectionRect.width, 320)

      // Clamp to viewport
      if (width > vw - padding * 2) width = vw - padding * 2
      if (left + width > vw - padding) left = vw - padding - width
      if (left < padding) left = padding

      setDropdownPos({ top: sectionRect.bottom + 4, left, width })
    }

    updatePosition()
    window.addEventListener('resize', updatePosition)
    return () => window.removeEventListener('resize', updatePosition)
  }, [isActive, barRef])

  const colorClasses = getEntityColorClasses(section.entityType)

  const allChips = [...(section.lockedChips ?? []), ...(section.chips ?? [])]
  const lockedIds = new Set(section.lockedChips?.map((c) => c.id) ?? [])

  const handleSelect = (result: SearchResult): void => {
    onSelect(result)
    setQuery('')
  }

  const handleKeyDown = (e: React.KeyboardEvent): void => {
    if (e.key === 'Escape') {
      inputRef.current?.blur()
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex((prev) => {
        const next = Math.min(prev + 1, results.length - 1)
        resultsRef.current?.children[next]?.scrollIntoView({ block: 'nearest' })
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
      if (results.length > 0 && selectedIndex >= 0 && selectedIndex < results.length) {
        handleSelect(results[selectedIndex])
      } else if (query.trim().length > 0) {
        // Debounce bypass: check if query matches a known entity pattern
        const normalized = query.trim().replace(/-/g, '')
        const patterns = findMatchingPatterns(normalized)
        const match = patterns.find((p) => section.entities.includes(p.entityType))
        if (match) {
          handleSelect({
            id: normalized,
            title: normalized,
            subtitle: `${getEntityLabel(match.entityType)} direkt öffnen`,
            entityType: match.entityType,
          })
        }
      }
    }
  }

  return (
    <>
      <div
        ref={sectionRef}
        className='flex items-center gap-2 flex-1 min-w-0 px-1'
        onClick={() => inputRef.current?.focus()}
      >
        {/* Entity icon (like the Search icon in SearchBar) */}
        <EntityIcon entityType={section.entityType} size='sm' className={cn('shrink-0', colorClasses.text)} />

        {/* Chips */}
        {allChips.map((chip) => (
          <SearchChip
            key={`${chip.entityType}-${chip.id}`}
            label={chip.label}
            entityType={chip.entityType}
            icon={getEntityIcon(chip.entityType)}
            isLocked={lockedIds.has(chip.id)}
            onRemove={lockedIds.has(chip.id) ? undefined : () => onChipRemove?.(chip.id)}
            size='sm'
            variant='compact'
          />
        ))}

        {/* Input (ghost style like SearchBar) */}
        <input
          ref={inputRef}
          type='text'
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={onFocus}
          onKeyDown={handleKeyDown}
          placeholder={section.placeholder}
          className={cn(
            'flex-1 min-w-[60px] bg-transparent outline-none placeholder:text-muted-foreground',
            size === 'sm' ? 'text-xs h-full' : 'text-sm h-full'
          )}
          autoComplete='off'
        />

        {/* Inline filters in bar (wide viewport) */}
        {showFiltersInBar && section.inlineFilters && section.inlineFilters.length > 0 && (
          <div
            className='flex items-center gap-1 border-l border-border pl-2 ml-1 shrink-0'
            onClick={(e) => e.stopPropagation()}
          >
            {section.inlineFilters.map((filter) => (
              <div key={filter.id} className='flex items-center gap-1'>
                {filter.entityType && (
                  <EntityIcon entityType={filter.entityType} size='sm' className={cn('shrink-0', getEntityColorClasses(filter.entityType).text)} />
                )}
                <label className={cn(
                  'text-[10px] font-medium shrink-0',
                  filter.entityType ? getEntityColorClasses(filter.entityType).text : 'text-muted-foreground'
                )}>
                  {filter.label}
                </label>
                <input
                  type='text'
                  value={inlineFilterValues[filter.id] ?? ''}
                  onChange={(e) => setInlineFilterValue(filter.id, e.target.value)}
                  placeholder='..'
                  className='h-5 w-14 bg-transparent px-1 text-xs outline-none placeholder:text-muted-foreground/50'
                  autoComplete='off'
                />
              </div>
            ))}
          </div>
        )}

        {/* Clear button (matches SearchBar) */}
        {(query || Object.values(inlineFilterValues).some((v) => v)) && (
          <Button
            variant='ghost'
            size='icon'
            onClick={(e) => {
              e.stopPropagation()
              clearAll()
              inputRef.current?.focus()
            }}
            className='shrink-0 rounded-full p-1 opacity-70 hover:bg-muted/50 hover:opacity-100 h-5 w-5'
            aria-label='Suche leeren'
          >
            <X className='h-3 w-3' />
          </Button>
        )}
      </div>

      {/* Dropdown (via portal, matches UnifiedSearch dropdown) */}
      {isActive && query.length >= 1 && typeof document !== 'undefined' &&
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
            {/* Inline Filters (only in dropdown when not shown in bar) */}
            {!showFiltersInBar && section.inlineFilters && section.inlineFilters.length > 0 && (
              <div className='flex items-center gap-2 px-3 py-2 border-b border-border bg-muted/30'>
                {section.inlineFilters.map((filter) => (
                  <div key={filter.id} className='flex items-center gap-1'>
                    {filter.entityType && (
                      <EntityIcon entityType={filter.entityType} size='sm' className='shrink-0' />
                    )}
                    <label className='text-xs font-medium text-muted-foreground shrink-0'>
                      {filter.label}:
                    </label>
                    <Input
                      value={inlineFilterValues[filter.id] ?? ''}
                      onChange={(e) => setInlineFilterValue(filter.id, e.target.value)}
                      placeholder={filter.placeholder}
                      inputSize='sm'
                      className='h-6 w-20 text-xs'
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Results */}
            <div ref={resultsRef} className='max-h-[60vh] overflow-y-auto py-1'>
              {isLoading && results.length === 0 && (
                <div className='flex items-center justify-center py-6 text-sm text-muted-foreground'>
                  Suche...
                </div>
              )}

              {!isLoading && results.length === 0 && query.length >= 1 && (
                <div className='flex items-center justify-center py-6 text-sm text-muted-foreground'>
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
                  compact={section.entityType !== 'product'}
                  isSelected={index === selectedIndex}
                  onClick={() => handleSelect(result)}
                />
              ))}
            </div>

            {estimatedTotalHits > results.length && (
              <div className='px-3 py-1.5 text-xs text-muted-foreground border-t border-border'>
                {results.length} von {estimatedTotalHits} Ergebnissen
              </div>
            )}
          </div>,
          document.body
        )}
    </>
  )
}

// ============================================
// Main Component
// ============================================

function SplitSearchBar({
  ref,
  sections,
  onSelect,
  onChipRemove,
  size = 'sm',
  maxResults = 50,
  className,
  rightContent,
}: SplitSearchBarProps) {
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null)
  const [barWidth, setBarWidth] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Track bar width for responsive inline filters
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

  const showFiltersInBar = barWidth >= 700

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent): void {
      const target = e.target as Node
      if (
        containerRef.current &&
        !containerRef.current.contains(target) &&
        dropdownRef.current &&
        !dropdownRef.current.contains(target)
      ) {
        setActiveSectionId(null)
      }
    }

    if (activeSectionId) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [activeSectionId])

  // Close on Escape
  useEffect(() => {
    function handleEscape(e: KeyboardEvent): void {
      if (e.key === 'Escape') {
        setActiveSectionId(null)
      }
    }

    if (activeSectionId) {
      document.addEventListener('keydown', handleEscape)
      return () => document.removeEventListener('keydown', handleEscape)
    }
  }, [activeSectionId])

  return (
    <div ref={ref} className='flex flex-1 min-w-0 items-center gap-2'>
      {/* Search bar container - matches SearchBar grid layout */}
      <div
        ref={containerRef}
        className={cn(
          splitSearchBarVariants({ size }),
          'flex-1 min-w-0',
          'grid-cols-[1fr_auto_1fr]',
          className
        )}
      >
        {sections.map((section, index) => (
          <React.Fragment key={section.id}>
            {/* Divider between sections */}
            {index > 0 && (
              <div className='w-px bg-border self-stretch shrink-0' />
            )}

            <SectionInput
              section={section}
              isActive={activeSectionId === section.id}
              onFocus={() => setActiveSectionId(section.id)}
              onSelect={(result) => {
                onSelect(result, section.id)
                setActiveSectionId(null)
              }}
              onChipRemove={onChipRemove ? (chipId) => onChipRemove(chipId, section.id) : undefined}
              maxResults={maxResults}
              size={size ?? 'sm'}
              dropdownRef={dropdownRef}
              barRef={containerRef}
              showFiltersInBar={showFiltersInBar}
            />
          </React.Fragment>
        ))}
      </div>

      {/* Right content (entity navigation etc.) */}
      {rightContent}
    </div>
  )
}

SplitSearchBar.displayName = 'SplitSearchBar'

export { SplitSearchBar, splitSearchBarVariants }
