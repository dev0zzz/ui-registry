'use client'

import Link from 'next/link'
import { SpiralSpinner } from '@/components/atomic/atoms/SpiralSpinner'
import { GridThumbnail } from '@/components/atomic/atoms/GridThumbnail'
import { InfoChip } from '@/components/atomic/molecules/InfoChip'
import type { SetItemDto } from '@/api/dtos/setItemDto'
import { formatSpiralProductNumber } from '@/utilities/format'

// ============================================
// Types
// ============================================

export interface ProductSetsCardProps {
  /** Set items where this product is included */
  sets?: SetItemDto[] | null
  /** Whether data is loading */
  isLoading?: boolean
}

// ============================================
// Helper Functions
// ============================================

/**
 * Check if a set item is deleted (status code '9')
 */
function isDeleted(item: SetItemDto): boolean {
  return item.setStatus === '9'
}

/**
 * Check if a set item is inactive based on status flags
 */
function isInactive(item: SetItemDto): boolean {
  return item.setStatus !== '0' || item.setSellStatus !== '1' || item.setOrderStatus !== '1'
}

// ============================================
// Component
// ============================================

/**
 * ProductSetsCard - Displays sets/bundles that contain this product
 *
 * Shows linked set products with image, article number, badges, and name.
 * Inactive sets are shown with muted styling.
 *
 * @example
 * ```tsx
 * <ProductSetsCard
 *   sets={[{ id: '1234567', setName: 'Werkzeugset', quantity: 2, setType: 'Set' }]}
 *   isLoading={false}
 * />
 * ```
 */
export function ProductSetsCard({ sets, isLoading = false }: ProductSetsCardProps) {
  if (isLoading) {
    return (
      <div className='flex items-center justify-center h-20'>
        <SpiralSpinner size='lg' />
      </div>
    )
  }
  if (!sets || sets.length === 0) return null

  // Gelöschte Sets ausblenden (setStatus '9' = Gelöscht)
  const activeSets = sets.filter((item) => !isDeleted(item))
  if (activeSets.length === 0) return null

  // Sortiere: Aktive zuerst, dann Inaktive
  const sortedSets = [...activeSets].sort((a, b) => {
    const aInactive = isInactive(a)
    const bInactive = isInactive(b)
    if (aInactive === bInactive) return 0
    return aInactive ? 1 : -1
  })

  return (
    <div className='flex flex-wrap gap-2'>
      {sortedSets.map((item) => {
        const inactive = isInactive(item)
        return (
          <Link
            key={item.id}
            href={`/info/product/${item.id}`}
            prefetch={false}
            className='flex items-center gap-2 p-2 rounded-lg border border-border bg-card transition-colors cursor-pointer hover:bg-muted/50 [&_*]:pointer-events-none'
          >
            {/* Image - Left */}
            <GridThumbnail src={item.imgUrl} alt={item.setName ?? ''} className='w-10 h-10' />

            {/* Content - Right */}
            <div className='flex-1 min-w-0 flex flex-col gap-1'>
              {/* Row 1: Menge + Typ */}
              <div className='flex items-center gap-1'>
                <InfoChip label='Menge' value={`${item.quantity}x`} variant='outline' size='sm' />
                <InfoChip label='Typ' value={item.setType} variant='outline' size='sm' />
              </div>
              {/* Row 2: Artikelnummer + Status */}
              <div className='flex items-center gap-1'>
                <InfoChip label='' value={formatSpiralProductNumber(item.id)} entityType='product' variant='primary' size='sm' />
                <InfoChip
                  label={inactive ? 'Inaktiv' : 'Aktiv'}
                  value=''
                  variant={inactive ? 'destructive' : 'success'}
                  size='sm'
                />
              </div>
            </div>
          </Link>
        )
      })}
    </div>
  )
}

ProductSetsCard.displayName = 'ProductSetsCard'
