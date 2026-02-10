'use client'

import * as React from 'react'
import { X } from 'lucide-react'

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from '@/components/atomic/atoms/Sheet'
import { Button } from '@/components/atomic/atoms/Button'
import { cn } from '@/lib/utils'

// ============================================
// Types
// ============================================

export interface MobileSheetProps {
  /** Whether the sheet is open */
  isOpen: boolean
  /** Callback when sheet should close */
  onClose: () => void
  /** Sheet title */
  title: string
  /** Optional icon before title */
  icon?: React.ReactNode
  /** Sheet content */
  children: React.ReactNode
  /** Side to slide from */
  side?: 'left' | 'right' | 'top' | 'bottom'
  /** Max width class */
  maxWidth?: string
  /** Additional class names for content */
  className?: string
}

// ============================================
// Component
// ============================================

/**
 * MobileSheet - Generic mobile slide-in panel
 *
 * A reusable bottom/side sheet for mobile views. Wraps Sheet primitive
 * with header, close button, and body scroll prevention.
 *
 * @example
 * ```tsx
 * <MobileSheet
 *   isOpen={isOpen}
 *   onClose={() => setIsOpen(false)}
 *   title="Search"
 *   icon={<Search className="h-5 w-5" />}
 * >
 *   <SearchComponent />
 * </MobileSheet>
 * ```
 */
function MobileSheet({
  isOpen,
  onClose,
  title,
  icon,
  children,
  side = 'right',
  maxWidth = 'max-w-[400px]',
  className,
}: MobileSheetProps) {
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleEscape)
      document.body.style.overflow = 'hidden'
    }

    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = ''
    }
  }, [isOpen, onClose])

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side={side}
        className={cn(
          'p-0 flex flex-col gap-0 w-full',
          maxWidth,
          className
        )}
      >
        {/* Header */}
        <SheetHeader className="flex-shrink-0 px-4 py-3 border-b border-border bg-card">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {icon && <span className="text-muted-foreground">{icon}</span>}
              <SheetTitle className="text-base font-semibold">
                {title}
              </SheetTitle>
            </div>

            <SheetClose asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={onClose}
              >
                <X className="h-4 w-4" />
                <span className="sr-only">Close</span>
              </Button>
            </SheetClose>
          </div>
        </SheetHeader>

        {/* Content */}
        <div className="flex-1 p-4 overflow-auto">
          {children}
        </div>
      </SheetContent>
    </Sheet>
  )
}

MobileSheet.displayName = 'MobileSheet'

export { MobileSheet }
