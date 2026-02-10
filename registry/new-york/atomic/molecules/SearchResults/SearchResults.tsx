'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Keyboard, Table2, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
// Note: Using native scroll instead of ScrollArea for better max-height handling
// import { ScrollArea } from '@/components/atomic/atoms/ScrollArea'
import { Kbd } from '@/components/atomic/atoms/Kbd'
import { Separator } from '@/components/atomic/atoms/Separator'
import { Spinner } from '@/components/atomic/atoms/Spinner'
import {
  type SearchEntityType,
  entityIcons,
  getEntityLabel,
  getEntityColorClasses,
} from '@/components/atomic/atoms/EntityIcon'

// ============================================
// Variants
// ============================================

const searchResultsVariants = cva(
  // Removed border/shadow - parent portal wrapper handles this
  'w-full overflow-hidden bg-popover text-popover-foreground',
  {
    variants: {
      size: {
        sm: '',
        default: '',
        lg: '',
      },
    },
    defaultVariants: {
      size: 'default',
    },
  }
)

// ScrollArea needs explicit max-height for scrolling to work
// Using viewport-based values to match legacy behavior (70vh total, minus header ~60px)
const scrollAreaSizeMap = {
  sm: 'max-h-[calc(70vh-80px)]',
  default: 'max-h-[calc(70vh-80px)]',
  lg: 'max-h-[calc(70vh-80px)]',
} as const

// ============================================
// Sub-components
// ============================================

interface FreeTextOptionProps {
  value: string
  isSelected?: boolean
  onClick?: () => void
}

function FreeTextOption({ value, isSelected, onClick }: FreeTextOptionProps) {
  return (
    <div
      role="option"
      aria-selected={isSelected}
      data-selected={isSelected}
      onClick={onClick}
      className={cn(
        'flex cursor-pointer items-center gap-3 px-3 py-2 transition-colors',
        isSelected ? 'bg-accent text-accent-foreground' : 'hover:bg-muted/50'
      )}
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-muted">
        <Keyboard className="h-5 w-5 text-muted-foreground" />
      </div>
      <div className="min-w-0 flex-1">
        <span className="text-sm">Suchen nach: </span>
        <span className="font-medium">&quot;{value}&quot;</span>
      </div>
      <Kbd size="sm">Enter</Kbd>
    </div>
  )
}

interface TableSearchOptionProps {
  entityType: SearchEntityType
  isSelected?: boolean
  onClick?: () => void
}

function TableSearchOption({
  entityType,
  isSelected,
  onClick,
}: TableSearchOptionProps) {
  const Icon = entityIcons[entityType] ?? Table2
  const label = getEntityLabel(entityType)
  const colorClasses = getEntityColorClasses(entityType)

  return (
    <div
      role="option"
      aria-selected={isSelected}
      data-selected={isSelected}
      onClick={onClick}
      className={cn(
        'flex cursor-pointer items-center gap-3 px-3 py-2 transition-colors',
        isSelected ? 'bg-accent text-accent-foreground' : 'hover:bg-muted/50'
      )}
    >
      <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center gap-1 rounded-md', colorClasses.bg)}>
        <Table2 className={cn('h-4 w-4', colorClasses.text)} />
        <Icon className={cn('h-4 w-4', colorClasses.text)} />
      </div>
      <div className="min-w-0 flex-1">
        <span className="text-sm font-medium">In {label}-Tabelle suchen</span>
      </div>
    </div>
  )
}

// ============================================
// Props
// ============================================

export interface SearchResult {
  id: string
  title: string
  subtitle?: string
  description?: string
  image?: string
  icon?: LucideIcon
  entityType: SearchEntityType
  entityLabel?: string
}

export interface GroupedSearchResults {
  [entityType: string]: SearchResult[]
}

export interface SearchResultsProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect' | 'results'>,
    VariantProps<typeof searchResultsVariants> {
  /** Ref to the container element (React 19: ref as prop) */
  ref?: React.Ref<HTMLDivElement>
  /** Whether the dropdown is open */
  isOpen: boolean
  /** Grouped search results by entity type */
  results?: GroupedSearchResults
  /** Currently selected index for keyboard navigation */
  selectedIndex?: number
  /** Callback when an item is selected */
  onSelect?: (item: SearchResult) => void
  /** Callback when dropdown should close */
  onClose?: () => void
  /** Whether to show free text search option */
  showFreeText?: boolean
  /** Current search text for free text option */
  freeTextValue?: string
  /** Callback when free text option is selected */
  onFreeTextSelect?: () => void
  /** Whether to show table search options */
  showTableSearch?: boolean
  /** Entity types to show in table search */
  tableSearchEntities?: SearchEntityType[]
  /** Callback when table search option is selected */
  onTableSearchSelect?: (entityType: SearchEntityType) => void
  /** Render custom content for children */
  children?: React.ReactNode
  /** Number of result items in children (for correct index calculation) */
  childrenCount?: number
  /** Custom empty state */
  emptyState?: React.ReactNode
  /** Whether results are loading */
  isLoading?: boolean
  /** When true, disables internal max-height to let parent container control scroll */
  fitContainer?: boolean
}

// ============================================
// Component
// ============================================

function SearchResults({
  className,
  size,
  isOpen,
  results,
  selectedIndex = -1,
  onSelect: _onSelect,
  onClose,
  showFreeText = false,
  freeTextValue,
  onFreeTextSelect,
  showTableSearch = false,
  tableSearchEntities = [],
  onTableSearchSelect,
  children,
  childrenCount = 0,
  emptyState,
  isLoading = false,
  fitContainer = false,
  ref,
  ...props
}: SearchResultsProps) {
  // Handle keyboard close (Escape) - must be before any early returns
  React.useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose?.()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  // Don't render if not open
  if (!isOpen) {
    return null
  }

  // Calculate total items for index checking
  const hasResults =
    results && Object.values(results).some((group) => group.length > 0)

  // Index calculation:
  // - FreeText: index 0 (if shown)
  // - Children (Results): indices 1 to childrenCount (handled by parent)
  // - TableSearch: starts after children
  const freeTextIndex = 0
  const tableSearchStartIndex = (showFreeText && freeTextValue ? 1 : 0) + childrenCount

  // Check if we have any content to show (results, children, freeText, tableSearch)
  const hasContent =
    hasResults || children || (showFreeText && freeTextValue) || showTableSearch

  // Show loading state ONLY if we have no content yet
  // Otherwise show content with loading indicator (synthetic results should appear immediately)
  if (isLoading && !hasContent) {
    return (
      <div
        ref={ref}
        className={cn(searchResultsVariants({ size, className }))}
        {...props}
      >
        <div className="flex items-center justify-center py-8">
          <Spinner size="sm" variant="muted" />
          <span className="ml-2 text-sm text-muted-foreground">
            Suche läuft...
          </span>
        </div>
      </div>
    )
  }

  // Render empty state
  if (!hasResults && !children && !showFreeText && !showTableSearch) {
    if (emptyState) {
      return (
        <div
          ref={ref}
          className={cn(searchResultsVariants({ size, className }))}
          {...props}
        >
          {emptyState}
        </div>
      )
    }

    return (
      <div
        ref={ref}
        className={cn(searchResultsVariants({ size, className }))}
        {...props}
      >
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <p className="text-sm text-muted-foreground">Keine Ergebnisse</p>
          {freeTextValue && (
            <p className="mt-1 text-xs text-muted-foreground">
              Versuche einen anderen Suchbegriff
            </p>
          )}
        </div>
      </div>
    )
  }

  return (
    <div
      ref={ref}
      role="listbox"
      className={cn(searchResultsVariants({ size, className }))}
      {...props}
    >
      <div className={cn(
        // When fitContainer is true, let parent handle scroll constraints
        // Otherwise use viewport-based max-height for standalone usage
        fitContainer ? 'overflow-visible' : 'overflow-y-auto overflow-x-hidden',
        !fitContainer && scrollAreaSizeMap[size || 'default']
      )}>
        {/* Free Text Option (at top, index 0) */}
        {showFreeText && freeTextValue && (
          <>
            <FreeTextOption
              value={freeTextValue}
              isSelected={selectedIndex === freeTextIndex}
              onClick={onFreeTextSelect}
            />
            {(hasResults || children || showTableSearch) && <Separator />}
          </>
        )}

        {/* Results rendered as children (SearchResultGroups) */}
        {children}

        {/* Table Search Options (at bottom, indices start after children) */}
        {showTableSearch && tableSearchEntities.length > 0 && (
          <>
            {(hasResults || children) && <Separator className="my-1" />}
            <div className="py-1">
              {tableSearchEntities.map((entityType, idx) => {
                const isSelected = selectedIndex === tableSearchStartIndex + idx
                return (
                  <TableSearchOption
                    key={`table-${entityType}`}
                    entityType={entityType}
                    isSelected={isSelected}
                    onClick={() => onTableSearchSelect?.(entityType)}
                  />
                )
              })}
            </div>
          </>
        )}

        {/* Loading indicator when fetching more results (shown at bottom when content exists) */}
        {isLoading && hasContent && (
          <>
            <Separator className="my-1" />
            <div className="flex items-center justify-center py-2">
              <Spinner size="xs" variant="muted" />
              <span className="ml-2 text-xs text-muted-foreground">
                Weitere Ergebnisse...
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

SearchResults.displayName = 'SearchResults'

// Export sub-components for external use
export {
  SearchResults,
  searchResultsVariants,
  FreeTextOption,
  TableSearchOption,
}
