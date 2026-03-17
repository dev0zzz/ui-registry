'use client'

import * as React from 'react'

import { cn } from '@/lib/utils'
import { Button } from '@/components/atomic/atoms/Button'
import { FilterChip } from '@/components/atomic/molecules/FilterChip'
import { getActiveFilters } from '@/components/atomic/organisms/DataGrid/utils/getActiveFilters'
import type { DataGridFilter, DataGridFilterValues } from '@/components/atomic/organisms/DataGrid/types'

export interface ActiveFilterBadgesProps {
  /** Filter definitions */
  filters: DataGridFilter[]
  /** Current filter values */
  values: DataGridFilterValues
  /** Callback when a filter is removed */
  onRemove: (filterId: string) => void
  /** Callback when all filters are cleared */
  onClearAll?: () => void
  /** Additional className */
  className?: string
}

/**
 * Displays active filters as blue badges with remove functionality.
 * Renders below the search field in DataGrid to show which filters are active.
 *
 * @example
 * ```tsx
 * <ActiveFilterBadges
 *   filters={filterDefinitions}
 *   values={{ status: 'active', category: 'electronics' }}
 *   onRemove={(id) => handleRemoveFilter(id)}
 *   onClearAll={() => handleClearAllFilters()}
 * />
 * ```
 */
function ActiveFilterBadges({
  filters,
  values,
  onRemove,
  onClearAll,
  className
}: ActiveFilterBadgesProps): React.JSX.Element | null {
  const activeFilters = React.useMemo(() => getActiveFilters(values, filters), [values, filters])

  // Don't render anything if no filters are active
  if (activeFilters.length === 0) {
    return null
  }

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      {activeFilters.map((filter) => (
        <FilterChip
          key={filter.id}
          label={filter.label}
          value={filter.displayValue}
          variant='primary'
          size='sm'
          className='h-6 px-1.5 py-0.5'
          onRemove={() => onRemove(filter.id)}
        />
      ))}

      {activeFilters.length > 1 && onClearAll && (
        <Button
          type='button'
          variant='ghost'
          size='sm'
          className='h-7 px-2 text-xs text-muted-foreground hover:text-foreground'
          onClick={onClearAll}
        >
          Alle entfernen
        </Button>
      )}
    </div>
  )
}

ActiveFilterBadges.displayName = 'ActiveFilterBadges'

export { ActiveFilterBadges }
