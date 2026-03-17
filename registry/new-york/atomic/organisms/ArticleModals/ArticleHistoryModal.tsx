'use client'

import * as React from 'react'
import { Clock } from 'lucide-react'

import { formatDate } from '@/utilities/date'
import type { ProductHistoryItemDto } from '@/api/dtos/productHistoryItemDto'
import { Button } from '@/components/atomic/atoms/Button'
import { Tooltip } from '@/components/atomic/atoms/Tooltip'
import { SpiralSpinner } from '@/components/atomic/atoms/SpiralSpinner'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/atomic/atoms/Dialog'

// ============================================
// Types
// ============================================

export interface ArticleHistoryModalProps {
  /** History data (required - fetching at page level) */
  historyData: ProductHistoryItemDto[] | null | undefined
  /** Loading state for history data */
  isLoading?: boolean
  /** Button size */
  size?: 'xs' | 'sm' | 'md' | 'lg'
}

// ============================================
// Component
// ============================================

/**
 * Modal to display article/product history timeline.
 *
 * Features:
 * - Shows history of changes for a product
 * - Displays reason, date, and user for each change
 *
 * This is a presentational component. Data fetching should happen at the Page level.
 *
 * @example
 * ```tsx
 * // In Page/Template:
 * const { data: historyData, isLoading } = useRequest(
 *   productService.getProductHistory,
 *   QUERY_KEYS.PRODUCT.HISTORY,
 *   productId
 * )
 *
 * <ArticleHistoryModal historyData={historyData} isLoading={isLoading} />
 * ```
 */
function ArticleHistoryModal({
  historyData,
  isLoading = false,
  size = 'sm'
}: ArticleHistoryModalProps): React.JSX.Element {
  const [isOpen, setIsOpen] = React.useState(false)

  return (
    <>
      <Tooltip content='Historie'>
        <Button
          variant='ghost'
          size='icon'
          onClick={() => setIsOpen(true)}
          className={size === 'xs' ? 'h-6 min-w-6 w-6' : ''}
          aria-label='Artikelhistorie anzeigen'
        >
          <Clock className='size-4' />
        </Button>
      </Tooltip>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className='max-w-md bg-card'>
          <DialogHeader className='border-b border-border pb-4'>
            <DialogTitle className='heading-2'>Artikelhistorie</DialogTitle>
          </DialogHeader>
          <div className='py-4'>
            {isLoading ? (
              <div className='flex items-center justify-center h-24'>
                <SpiralSpinner size='lg' />
              </div>
            ) : (
              historyData && (
                <ul aria-label='Artikelzeitlinie' className='flex flex-col gap-4 pb-2'>
                  {historyData.map(({ id, reason, lastUpdatedOn, lastUpdatedBy }: ProductHistoryItemDto) => (
                    <li key={id} className='flex flex-col gap-1'>
                      <p className='font-semibold'>{reason}</p>
                      <p className='text-sm text-muted-foreground'>
                        {formatDate(lastUpdatedOn)} / {lastUpdatedBy}
                      </p>
                    </li>
                  ))}
                </ul>
              )
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

ArticleHistoryModal.displayName = 'ArticleHistoryModal'

export { ArticleHistoryModal }
