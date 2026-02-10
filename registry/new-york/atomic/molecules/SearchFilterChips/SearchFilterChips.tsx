'use client'

import * as React from 'react'
import { X } from 'lucide-react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { Button } from '@/components/atomic/atoms/Button'
import {
  type SearchEntityType,
  getEntityIcon,
  getEntityLabel,
  getEntityColorClasses,
} from '@/components/atomic/atoms/EntityIcon'
import { SearchChip } from '@/components/atomic/molecules/SearchChip'

// ============================================
// Types
// ============================================

export interface SearchFilterItem {
  /** Unique identifier for this filter */
  id: string
  /** Entity type of the filter */
  entityType: SearchEntityType
  /** Display label (e.g., customer name) */
  label: string
  /** Secondary label (e.g., customer number) */
  sublabel?: string
  /** Image URL (e.g., product image) */
  image?: string
}

// ============================================
// Variants
// ============================================

const searchFilterChipsVariants = cva('flex items-center gap-2', {
  variants: {
    size: {
      sm: 'mt-2',
      default: 'mt-2',
      lg: 'mt-3',
    },
  },
  defaultVariants: {
    size: 'default',
  },
})

// ============================================
// Props
// ============================================

export interface SearchFilterChipsProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'>,
    VariantProps<typeof searchFilterChipsVariants> {
  /** Ref */
  ref?: React.Ref<HTMLDivElement>
  /** Active filters to display */
  filters: SearchFilterItem[]
  /** Filters that cannot be removed */
  lockedFilters?: SearchFilterItem[]
  /** All enabled entity types (to show buttons for unselected types) */
  enabledEntities?: SearchEntityType[]
  /** Callback when an entity type button is clicked (to focus search with that type) */
  onEntityClick?: (entityType: SearchEntityType) => void
  /** Callback when a filter is removed */
  onRemove?: (id: string) => void
  /** Callback when all (non-locked) filters are cleared */
  onClearAll?: () => void
  /** Show "clear all" button when multiple filters */
  showClearAll?: boolean
  /** Label for clear all button */
  clearAllLabel?: string
  /** Compact mode: show only icon + label (no entity text or sublabel) */
  compact?: boolean
}

// ============================================
// Component
// ============================================

function SearchFilterChips({
  className,
  size = 'default',
  filters,
  lockedFilters = [],
  enabledEntities = [],
  onEntityClick,
  onRemove,
  onClearAll,
  showClearAll = true,
  clearAllLabel = 'Alle entfernen',
  compact = false,
  ref,
  ...props
}: SearchFilterChipsProps) {
  // Check if a filter is locked
  const isLocked = (filter: SearchFilterItem) =>
    lockedFilters.some(
      (lf) => lf.id === filter.id && lf.entityType === filter.entityType
    )

  // Count removable filters
  const removableCount = filters.filter((f) => !isLocked(f)).length
  const showClearButton = showClearAll && removableCount >= 2

  // Chip size mapping
  const chipSize = size === 'lg' ? 'default' : 'sm'

  // Get active filter types (entity types that already have chips)
  const activeTypes = new Set(filters.map((f) => f.entityType))

  // Get unselected entity types (for entity selector buttons)
  const unselectedEntities = enabledEntities.filter(
    (type) => type !== 'freeText' && !activeTypes.has(type)
  )

  // Icon size for entity buttons
  const entityIconSize = size === 'sm' ? 'h-3 w-3' : size === 'lg' ? 'h-4 w-4' : 'h-4 w-4'

  // Don't render if no filters AND no entity buttons to show
  if (filters.length === 0 && unselectedEntities.length === 0) return null

  return (
    <div
      ref={ref}
      className={cn(searchFilterChipsVariants({ size }), className)}
      {...props}
    >
      {/* Entity Selector Buttons (left side - unselected entities) */}
      {unselectedEntities.length > 0 && (
        <div className="flex items-center gap-1">
          {unselectedEntities.map((entityType) => {
            const Icon = getEntityIcon(entityType)
            const label = getEntityLabel(entityType)
            const colorClasses = getEntityColorClasses(entityType)

            return (
              <Button
                key={entityType}
                variant="outline"
                size="sm"
                onClick={() => onEntityClick?.(entityType)}
                className={cn(
                  'h-7 gap-2 px-2 text-xs font-normal border-dashed',
                  colorClasses.text,
                  'hover:border-solid hover:bg-muted/50'
                )}
                title={`Nach ${label} filtern`}
              >
                <Icon className={entityIconSize} />
                <span>{label}</span>
              </Button>
            )
          })}
        </div>
      )}

      {/* Divider between entity buttons and chips */}
      {unselectedEntities.length > 0 && filters.length > 0 && (
        <div className="h-5 w-px bg-border" />
      )}

      {/* Active Filter Chips (right side) */}
      {filters.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {filters.map((filter) => {
            const Icon = getEntityIcon(filter.entityType)
            const locked = isLocked(filter)

            return (
              <SearchChip
                key={`${filter.entityType}-${filter.id}`}
                label={filter.label}
                sublabel={filter.sublabel}
                entityType={filter.entityType}
                entityLabel={getEntityLabel(filter.entityType)}
                icon={Icon}
                image={filter.image}
                isLocked={locked}
                onRemove={locked ? undefined : () => onRemove?.(filter.id)}
                size={chipSize}
                variant={compact ? 'compact' : 'default'}
              />
            )
          })}

          {/* Clear All Button (after chips) */}
          {showClearButton && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearAll}
              className="ml-1 h-6 gap-1 px-2 text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10"
            >
              <X className="h-3 w-3" />
              {clearAllLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

SearchFilterChips.displayName = 'SearchFilterChips'

export { SearchFilterChips, searchFilterChipsVariants }
