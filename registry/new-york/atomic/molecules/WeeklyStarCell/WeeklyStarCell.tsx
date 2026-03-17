'use client'

import * as React from 'react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { Card } from '@/components/atomic/atoms/Card'
import { Spinner } from '@/components/atomic/atoms/Spinner'
import { ProductImage } from '@/components/atomic/molecules/ProductImage'
import { formatSpiralProductNumber } from '@/utilities/format'

// ============================================
// Types
// ============================================

export interface WeeklyStarProduct {
  /** Product ID (article number) */
  id: string
  /** Product name */
  name?: string
  /** Image URL */
  imgUrl?: string
}

export interface WeeklyStarCellProps {
  /** Product data to display */
  product?: WeeklyStarProduct | null
  /** Loading state */
  isLoading?: boolean
  /** Additional class names */
  className?: string
}

// ============================================
// Component
// ============================================

/**
 * WeeklyStarCell - Product card for weekly star display in Roadmap
 *
 * Pure presentational molecule that displays a clickable card with
 * product image and formatted article number.
 *
 * @example
 * ```tsx
 * <WeeklyStarCell product={productData} isLoading={false} />
 * ```
 */
function WeeklyStarCell({ product, isLoading = false, className }: WeeklyStarCellProps): React.JSX.Element {
  if (isLoading) {
    return (
      <div
        className={cn('w-full h-full flex items-center justify-center', className)}
        role='status'
        aria-label='Lädt Artikelinformationen'
      >
        <Spinner size='sm' />
      </div>
    )
  }

  if (!product) {
    return <div className={className} />
  }

  return (
    <Link
      href={`/info/product/${product.id}`}
      prefetch={false}
      target='_blank'
      className={cn('block w-full h-full', className)}
      aria-label={`Öffne Artikeldetails für ${formatSpiralProductNumber(product.id)}`}
    >
      <Card className='w-full h-full flex flex-col items-center justify-center gap-2 p-2 bg-card hover:shadow-md transition-shadow border border-border'>
        <ProductImage src={product.imgUrl} alt={`Artikel ${formatSpiralProductNumber(product.id)}`} size='sm' />
        <span className='text-sm text-foreground font-medium'>{formatSpiralProductNumber(product.id)}</span>
      </Card>
    </Link>
  )
}

WeeklyStarCell.displayName = 'WeeklyStarCell'

export { WeeklyStarCell }
