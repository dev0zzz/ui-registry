'use client'

import * as React from 'react'
import { Video, FileText, Sparkles, LayoutGrid } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/atomic/atoms/Button'
import type { FilterType, FilterCounts } from '@/types/spiralothek'

// ============================================
// Types
// ============================================

export interface MediaFilterChipsProps {
  /** Currently active filter */
  activeFilter: FilterType
  /** Filter change handler */
  onFilterChange: (filter: FilterType) => void
  /** Counts for each filter type */
  counts: FilterCounts
}

// ============================================
// Constants
// ============================================

const filterConfig: { key: FilterType; label: string; icon: typeof Video }[] = [
  { key: 'all', label: 'Alle', icon: LayoutGrid },
  { key: 'video', label: 'Videos', icon: Video },
  { key: 'document', label: 'Dokumente', icon: FileText },
  { key: 'new', label: 'Neu', icon: Sparkles }
]

// ============================================
// Component
// ============================================

/**
 * MediaFilterChips - Filter chips for media catalog
 *
 * Filter buttons for filtering videos/documents by type.
 *
 * @example
 * ```tsx
 * <MediaFilterChips
 *   activeFilter="all"
 *   onFilterChange={setFilter}
 *   counts={{ all: 50, video: 30, document: 15, new: 5 }}
 * />
 * ```
 */
function MediaFilterChips({ activeFilter, onFilterChange, counts }: MediaFilterChipsProps): React.JSX.Element {
  return (
    <div className='flex flex-wrap gap-2'>
      {filterConfig.map(({ key, label, icon: Icon }) => {
        const isActive = activeFilter === key
        const count = counts[key]

        return (
          <Button
            key={key}
            variant={isActive ? 'outline' : 'ghost'}
            onClick={() => onFilterChange(key)}
            className={cn(
              'inline-flex items-center gap-1 px-3 py-2 h-auto rounded-full text-xs font-medium',
              'border transition-all duration-150 hover:scale-105',
              isActive
                ? 'bg-primary/10 border-primary text-primary hover:bg-primary/20'
                : 'bg-transparent border-border text-muted-foreground hover:border-primary hover:bg-muted'
            )}
          >
            <Icon size={14} className={isActive ? 'text-primary' : 'text-muted-foreground'} />
            <span>{label}</span>
            <span
              className={cn(
                'tabular-nums text-xs px-2 py-1 rounded-full',
                isActive ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'
              )}
            >
              {count}
            </span>
          </Button>
        )
      })}
    </div>
  )
}

MediaFilterChips.displayName = 'MediaFilterChips'

export { MediaFilterChips }
