/**
 * UnifiedSearchCommand
 *
 * Command palette mode for UnifiedSearch (⌘K / Ctrl+K).
 * Shows a centered dialog with full search capabilities.
 */

'use client'

import { cn } from '@/lib/utils'
import { Dialog, DialogContent, DialogTitle } from '@/components/atomic/atoms/Dialog'
import { VisuallyHidden } from '@radix-ui/react-visually-hidden'
import type { SearchEntityType } from '@/components/atomic/atoms/EntityIcon'
import type { SearchFilter, SearchResult } from './config/types'
import { UnifiedSearch } from './UnifiedSearch'
import { useUnifiedSearchContextSafe } from './UnifiedSearchProvider'

// ============================================
// Props
// ============================================

interface UnifiedSearchCommandProps {
  /** Controlled open state */
  open?: boolean
  /** Callback when open state changes */
  onOpenChange?: (open: boolean) => void
  /** Preset to use */
  preset?: string
  /** Specific entity types */
  enabledEntities?: SearchEntityType[]
  /** Locked filters */
  lockedFilters?: SearchFilter[]
  /** Callback when a result is selected */
  onSelect?: (result: SearchResult) => void
  /** Callback when free text search is triggered */
  onFreeTextSearch?: (query: string) => void
  /** Class name for dialog content */
  className?: string
}

// ============================================
// Component
// ============================================

function UnifiedSearchCommand({
  open: controlledOpen,
  onOpenChange,
  preset = 'all',
  enabledEntities,
  lockedFilters,
  onSelect,
  onFreeTextSearch,
  className
}: UnifiedSearchCommandProps) {
  // Try to use context if available (for global ⌘K)
  const context = useUnifiedSearchContextSafe()

  // Determine if controlled or using context
  const isControlled = controlledOpen !== undefined
  const isOpen = isControlled ? controlledOpen : (context?.isCommandOpen ?? false)

  const handleOpenChange = (newOpen: boolean) => {
    if (isControlled) {
      onOpenChange?.(newOpen)
    } else {
      if (newOpen) {
        context?.openCommand()
      } else {
        context?.closeCommand()
      }
    }
  }

  const handleSelect = (result: SearchResult) => {
    handleOpenChange(false)
    onSelect?.(result)
    context?.setLastSelectedResult(result)
  }

  const handleFreeTextSearch = (query: string) => {
    handleOpenChange(false)
    onFreeTextSearch?.(query)
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent
        className={cn(
          'max-w-2xl gap-0 p-0 overflow-hidden',
          // Remove default close button styling if needed
          '[&>button]:hidden',
          className
        )}
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        {/* Hidden title for accessibility */}
        <VisuallyHidden asChild>
          <DialogTitle>Suche</DialogTitle>
        </VisuallyHidden>

        {/* Search content */}
        <div className='p-4'>
          <UnifiedSearch
            mode='inline'
            preset={preset}
            enabledEntities={enabledEntities}
            lockedFilters={lockedFilters}
            size='lg'
            autoFocus
            showShortcut={false}
            showFreeText
            showTableSearch
            placeholder='Suchen oder Befehl eingeben...'
            maxResultsPerGroup={8}
            onSelect={handleSelect}
            onFreeTextSearch={handleFreeTextSearch}
          />
        </div>

        {/* Footer hint */}
        <div className='flex items-center justify-between border-t bg-muted/50 px-4 py-2 text-xs text-muted-foreground'>
          <div className='flex items-center gap-4'>
            <span>
              <kbd className='rounded bg-muted px-2 py-1 font-mono text-[10px]'>↑↓</kbd> Navigation
            </span>
            <span>
              <kbd className='rounded bg-muted px-2 py-1 font-mono text-[10px]'>↵</kbd> Auswählen
            </span>
            <span>
              <kbd className='rounded bg-muted px-2 py-1 font-mono text-[10px]'>esc</kbd> Schließen
            </span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

UnifiedSearchCommand.displayName = 'UnifiedSearchCommand'

export { UnifiedSearchCommand }
