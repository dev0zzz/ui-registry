'use client'

import * as React from 'react'
import { FileText, Package, Truck } from 'lucide-react'

import type { ProductDetailsDto } from '@/api/dtos/productDetailsDto'
import { Button } from '@/components/atomic/atoms/Button'
import { Tooltip } from '@/components/atomic/atoms/Tooltip'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/atomic/atoms/Dialog'

// ============================================
// Types
// ============================================

export interface ArticleNoteModalProps {
  /** Product details containing notes */
  product: ProductDetailsDto
  /** Button size */
  size?: 'xs' | 'sm' | 'md' | 'lg'
}

// ============================================
// Component
// ============================================

/**
 * Modal to display article and supplier notes.
 *
 * Features:
 * - Shows article-specific notes
 * - Shows supplier notes if available
 * - Only renders if notes exist
 *
 * @example
 * ```tsx
 * <ArticleNoteModal product={productDetails} />
 * ```
 */
function ArticleNoteModal({ product, size = 'sm' }: ArticleNoteModalProps): React.JSX.Element | null {
  const [isOpen, setIsOpen] = React.useState(false)

  // Don't render if no notes exist
  if ((!product.note || product.note === '') && (!product.supplier?.note || product.supplier?.note === '')) {
    return null
  }

  return (
    <div>
      <Tooltip content='Notizen'>
        <Button
          variant='ghost'
          size='icon'
          onClick={() => setIsOpen(true)}
          className={size === 'xs' ? 'h-6 min-w-6 w-6' : ''}
          aria-label='Notizen anzeigen'
        >
          <FileText className='size-4' />
        </Button>
      </Tooltip>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className='max-w-xl bg-card'>
          <DialogHeader className='border-b border-border pb-4'>
            <DialogTitle className='heading-2'>Notizen</DialogTitle>
          </DialogHeader>
          <div className='min-h-40 flex flex-col gap-4 py-4'>
            {product.note && (
              <div>
                <h3 className='flex items-center gap-2 font-semibold'>
                  <Package className='size-4 text-primary' />
                  Artikelnotiz
                </h3>
                <p className='whitespace-pre-wrap'>{product.note}</p>
              </div>
            )}
            {product.supplier?.note && (
              <div>
                <h3 className='flex items-center gap-2 font-semibold'>
                  <Truck className='size-4 text-primary' />
                  Lieferantennotiz
                </h3>
                <p className='whitespace-pre-wrap'>{product.supplier.note}</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

ArticleNoteModal.displayName = 'ArticleNoteModal'

export { ArticleNoteModal }
