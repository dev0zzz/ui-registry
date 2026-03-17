'use client'

import { ChevronFirst, ChevronLast } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/atomic/atoms/Button'
import { PaginationPrevious, PaginationNext } from '@/components/atomic/atoms/Pagination'
import { Spinner } from '@/components/atomic/atoms/Spinner'

// ============================================
// Types
// ============================================

export interface DataGridPaginationProps {
  /** Current page (1-based) */
  page: number
  /** Page size */
  pageSize: number
  /** Total number of items */
  totalItems: number
  /** Available page sizes */
  pageSizeOptions?: number[]
  /** Page change handler */
  onPageChange: (page: number) => void
  /** Page size change handler */
  onPageSizeChange?: (pageSize: number) => void
  /** Loading state */
  isLoading?: boolean
  /** Whether full data is being loaded in the background (progressive enrichment Phase 2) */
  isEnriching?: boolean
  /** Additional className */
  className?: string
}

// ============================================
// Component
// ============================================

function DataGridPagination({
  page,
  pageSize,
  totalItems,
  pageSizeOptions = [100, 0],
  onPageChange,
  onPageSizeChange,
  isLoading,
  isEnriching,
  className
}: DataGridPaginationProps) {
  const showAllMode = pageSize === 0
  const totalPages = showAllMode ? 1 : Math.max(1, Math.ceil(totalItems / pageSize))
  const canGoPrevious = !showAllMode && page > 1
  const canGoNext = !showAllMode && page < totalPages

  return (
    <div
      className={cn(
        'flex items-center justify-between gap-2 px-3 py-1 border-t bg-muted/30 text-xs tabular-nums',
        className
      )}
    >
      {/* Left: Total count + enrichment info */}
      <div className='flex items-center gap-3 text-muted-foreground'>
        <div className='flex items-center gap-1'>
          <span>Gesamt:</span>
          {isLoading ? (
            <Spinner size='xs' />
          ) : (
            <span className='font-semibold text-foreground'>{totalItems.toLocaleString('de-DE')}</span>
          )}
        </div>
        {isEnriching && (
          <div className='flex items-center gap-1 text-primary/70 animate-pulse'>
            <Spinner size='xs' />
            <span>Detaildaten werden nachgeladen…</span>
          </div>
        )}
      </div>

      {/* Center: Pagination with "Seite X von Y" */}
      {!showAllMode && (
        <div className='flex items-center gap-1'>
          <Button
            variant='ghost'
            size='icon'
            className='h-6 w-6 min-w-6'
            onClick={() => onPageChange(1)}
            disabled={!canGoPrevious || isLoading}
            aria-label='Erste Seite'
          >
            <ChevronFirst className='h-4 w-4' />
          </Button>

          <PaginationPrevious
            iconOnly
            onClick={() => canGoPrevious && onPageChange(page - 1)}
            aria-disabled={!canGoPrevious || isLoading}
            className={cn('cursor-pointer h-6 w-6', (!canGoPrevious || isLoading) && 'pointer-events-none opacity-50')}
          />

          <span className='px-2 text-muted-foreground flex items-center gap-1'>
            <span>Seite</span>
            <span className='font-semibold text-foreground'>{page}</span>
            <span>von</span>
            {isLoading ? <Spinner size='xs' /> : <span className='font-semibold text-foreground'>{totalPages}</span>}
          </span>

          <PaginationNext
            iconOnly
            onClick={() => canGoNext && onPageChange(page + 1)}
            aria-disabled={!canGoNext || isLoading}
            className={cn('cursor-pointer h-6 w-6', (!canGoNext || isLoading) && 'pointer-events-none opacity-50')}
          />

          <Button
            variant='ghost'
            size='icon'
            className='h-6 w-6 min-w-6'
            onClick={() => onPageChange(totalPages)}
            disabled={!canGoNext || isLoading}
            aria-label='Letzte Seite'
          >
            <ChevronLast className='h-4 w-4' />
          </Button>
        </div>
      )}

      {/* Right: Page size buttons with separators */}
      <div className='flex items-center gap-1 text-muted-foreground'>
        {pageSizeOptions.map((size, index) => (
          <span key={size} className='flex items-center'>
            <Button
              variant='ghost'
              onClick={() => onPageSizeChange?.(size)}
              disabled={isLoading}
              className={cn(
                'h-auto p-0 px-1 min-w-0 font-normal hover:text-primary hover:bg-transparent transition-colors disabled:opacity-50',
                pageSize === size ? 'font-bold text-foreground' : ''
              )}
            >
              {size === 0 ? 'viel mehr als ALLEs' : size}
            </Button>
            {index < pageSizeOptions.length - 1 && <span className='text-border ml-1'>|</span>}
          </span>
        ))}
      </div>
    </div>
  )
}

export { DataGridPagination }
