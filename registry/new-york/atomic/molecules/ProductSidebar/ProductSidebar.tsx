'use client'

import * as React from 'react'
import { X } from 'lucide-react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetClose } from '@/components/atomic/atoms/Sheet'
import { Button } from '@/components/atomic/atoms/Button'
import { ScrollArea } from '@/components/atomic/atoms/ScrollArea'
import { cn } from '@/lib/utils'

// ============================================
// Variants
// ============================================

const productSidebarVariants = cva('', {
  variants: {
    size: {
      sm: 'w-[280px]',
      default: 'w-[320px]',
      lg: 'w-[380px]',
      xl: 'w-[85vw] max-w-[450px]',
      full: 'w-full'
    }
  },
  defaultVariants: {
    size: 'xl'
  }
})

// ============================================
// Types
// ============================================

export interface ProductSidebarProps extends VariantProps<typeof productSidebarVariants> {
  /** Whether the sidebar is open */
  isOpen: boolean
  /** Callback when sidebar should close */
  onClose: () => void
  /** Sidebar title */
  title?: string
  /** Sidebar subtitle */
  subtitle?: string
  /** Position of the sidebar */
  position?: 'left' | 'right'
  /** Content to display in the sidebar */
  children: React.ReactNode
  /** Optional header actions (buttons, etc.) */
  headerActions?: React.ReactNode
  /** Optional footer content */
  footer?: React.ReactNode
  /** Additional class names for the content area */
  className?: string
  /** Whether to show the close button */
  showCloseButton?: boolean
  /** Whether to close on overlay click */
  closeOnOverlayClick?: boolean
}

// ============================================
// Component
// ============================================

/**
 * ProductSidebar - A slide-in sidebar panel for mobile/tablet views
 *
 * Features:
 * - Slide-in from left or right
 * - Scrollable content area
 * - Optional header with title and actions
 * - Optional footer
 * - Keyboard accessible (Escape to close)
 * - Multiple size variants
 *
 * @example
 * ```tsx
 * const [isOpen, setIsOpen] = useState(false)
 *
 * <ProductSidebar
 *   isOpen={isOpen}
 *   onClose={() => setIsOpen(false)}
 *   title="Produktdetails"
 *   subtitle="Artikel 12345"
 *   headerActions={<Button size="icon"><Edit /></Button>}
 * >
 *   <ProductInfoCards product={product} />
 * </ProductSidebar>
 * ```
 */
function ProductSidebar({
  isOpen,
  onClose,
  title,
  subtitle,
  position = 'right',
  size,
  children,
  headerActions,
  footer,
  className,
  showCloseButton = true,
  closeOnOverlayClick = true
}: ProductSidebarProps) {
  // Handle escape key
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleEscape)
      // Prevent body scroll when sidebar is open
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
        side={position}
        className={cn('p-0 flex flex-col gap-0', productSidebarVariants({ size }), className)}
        onInteractOutside={closeOnOverlayClick ? undefined : (e) => e.preventDefault()}
      >
        {/* Header */}
        {(title || showCloseButton || headerActions) && (
          <SheetHeader className='flex-shrink-0 px-4 py-3 border-b border-border bg-card'>
            <div className='flex items-start justify-between gap-3'>
              <div className='flex-1 min-w-0'>
                {title && <SheetTitle className='heading-2 leading-tight truncate'>{title}</SheetTitle>}
                {subtitle && <p className='text-sm text-muted-foreground truncate mt-1'>{subtitle}</p>}
              </div>

              <div className='flex items-center gap-1 flex-shrink-0'>
                {headerActions}
                {showCloseButton && (
                  <SheetClose asChild>
                    <Button variant='ghost' size='icon' className='h-8 w-8' onClick={onClose}>
                      <X className='h-4 w-4' />
                      <span className='sr-only'>Schließen</span>
                    </Button>
                  </SheetClose>
                )}
              </div>
            </div>
          </SheetHeader>
        )}

        {/* Scrollable Content */}
        <ScrollArea className='flex-1 overflow-y-auto'>
          <div className='p-4'>{children}</div>
        </ScrollArea>

        {/* Footer */}
        {footer && <div className='flex-shrink-0 px-4 py-3 border-t border-border bg-card'>{footer}</div>}
      </SheetContent>
    </Sheet>
  )
}

ProductSidebar.displayName = 'ProductSidebar'

export { ProductSidebar, productSidebarVariants }
