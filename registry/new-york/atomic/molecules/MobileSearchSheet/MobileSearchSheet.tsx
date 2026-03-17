'use client'

import * as React from 'react'
import { X, Search } from 'lucide-react'

import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetClose } from '@/components/atomic/atoms/Sheet'
import { Button } from '@/components/atomic/atoms/Button'
import { UnifiedSearch } from '@/components/atomic/organisms/UnifiedSearch'
import type { SearchFilter, SearchEntityType } from '@/components/atomic/organisms/UnifiedSearch'
import { cn } from '@/lib/utils'

// ============================================
// Types
// ============================================

export interface MobileSearchSheetProps {
  /** Whether the sheet is open */
  isOpen: boolean
  /** Callback when sheet should close */
  onClose: () => void
  /** UnifiedSearch preset */
  preset?: string
  /** Enabled entities for search */
  enabledEntities?: SearchEntityType[]
  /** Current search filters */
  filters?: SearchFilter[]
  /** Callback when filters change */
  onFiltersChange?: (filters: SearchFilter[]) => void
  /** Callback when a search result is selected */
  onSelect?: (result: unknown) => void
  /** Placeholder text */
  placeholder?: string
  /** Additional class names */
  className?: string
}

// ============================================
// Component
// ============================================

/**
 * MobileSearchSheet - A slide-in search panel for mobile views
 *
 * Features:
 * - Slide-in from right
 * - Contains UnifiedSearch with autoFocus
 * - Closes after result selection
 * - Keyboard accessible (Escape to close)
 *
 * @example
 * ```tsx
 * const [isOpen, setIsOpen] = useState(false)
 *
 * <MobileSearchSheet
 *   isOpen={isOpen}
 *   onClose={() => setIsOpen(false)}
 *   preset="product"
 *   filters={searchFilters}
 *   onFiltersChange={setSearchFilters}
 *   onSelect={handleSearchSelect}
 * />
 * ```
 */
function MobileSearchSheet({
  isOpen,
  onClose,
  preset,
  enabledEntities,
  filters = [],
  onFiltersChange,
  onSelect,
  placeholder = 'Suchen...',
  className
}: MobileSearchSheetProps) {
  // Handle escape key
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleEscape)
      // Prevent body scroll when sheet is open
      document.body.style.overflow = 'hidden'
    }

    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = ''
    }
  }, [isOpen, onClose])

  // Handle selection - close sheet after selection
  const handleSelect = React.useCallback(
    (result: unknown) => {
      onSelect?.(result)
      onClose()
    },
    [onSelect, onClose]
  )

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side='right' className={cn('p-0 flex flex-col gap-0 w-full max-w-[400px]', className)}>
        {/* Header */}
        <SheetHeader className='flex-shrink-0 px-4 py-3 border-b border-border bg-card'>
          <div className='flex items-center justify-between gap-3'>
            <div className='flex items-center gap-2'>
              <Search className='h-5 w-5 text-muted-foreground' />
              <SheetTitle className='text-base font-semibold'>Suche</SheetTitle>
            </div>

            <SheetClose asChild>
              <Button variant='ghost' size='icon' className='h-8 w-8' onClick={onClose}>
                <X className='h-4 w-4' />
                <span className='sr-only'>Schließen</span>
              </Button>
            </SheetClose>
          </div>
        </SheetHeader>

        {/* Search Content */}
        <div className='flex-1 p-4'>
          <UnifiedSearch
            mode='popover'
            preset={preset}
            enabledEntities={enabledEntities}
            filters={filters}
            onFiltersChange={onFiltersChange}
            onSelect={handleSelect}
            placeholder={placeholder}
            size='default'
            autoFocus={isOpen}
            showFilterChips
          />
        </div>
      </SheetContent>
    </Sheet>
  )
}

MobileSearchSheet.displayName = 'MobileSearchSheet'

export { MobileSearchSheet }
