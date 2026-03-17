'use client'

import * as React from 'react'
import NextImage from 'next/image'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { Card } from '@/components/atomic/atoms/Card'
import { Badge } from '@/components/atomic/atoms/Badge'

// ============================================
// Types
// ============================================

export interface ProductData {
  id: string
  name: string
  imageUrl?: string | null
  price?: number
  discountPrice?: number
  stock?: number
}

export interface ProductCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Ref to the card element */
  ref?: React.Ref<HTMLDivElement>
  /** Product data */
  product: ProductData
  /** Link destination */
  href?: string
  /** Format product ID for display */
  formatProductId?: (id: string) => string
  /** Format price for display */
  formatPrice?: (price: number) => string
}

// ============================================
// Component
// ============================================

/**
 * ProductCard - Simple product display card
 *
 * @example
 * ```tsx
 * <ProductCard
 *   product={{
 *     id: 'ABC123',
 *     name: 'Schraubendreher Set',
 *     imageUrl: '/images/product.jpg',
 *     price: 29.99,
 *     stock: 150,
 *   }}
 *   href="/products/ABC123"
 * />
 * ```
 */
function ProductCard({
  className,
  product,
  href,
  formatProductId = (id) => id,
  formatPrice = (price) => `${price.toFixed(2)} €`,
  ref,
  ...props
}: ProductCardProps) {
  const hasDiscount = product.discountPrice && product.discountPrice < (product.price ?? 0)

  const content = (
    <Card
      ref={ref}
      className={cn('w-56 overflow-hidden hover:shadow-md transition-shadow', href && 'cursor-pointer', className)}
      {...props}
    >
      {/* Image */}
      <div className='relative aspect-square bg-muted'>
        {product.imageUrl ? (
          <NextImage src={product.imageUrl} alt={product.name} fill className='object-contain p-2' />
        ) : (
          <div className='w-full h-full flex items-center justify-center text-muted-foreground'>Kein Bild</div>
        )}
        {/* Stock badge */}
        {product.stock !== undefined && (
          <Badge variant={product.stock > 0 ? 'success' : 'destructive'} className='absolute top-2 right-2'>
            {product.stock > 0 ? `${product.stock} Stk` : 'Nicht verfügbar'}
          </Badge>
        )}
      </div>

      {/* Content */}
      <div className='p-3 space-y-1'>
        <p className='text-xs text-muted-foreground font-mono'>{formatProductId(product.id)}</p>
        <h3 className='font-medium text-sm line-clamp-2 leading-tight'>{product.name}</h3>
        {product.price !== undefined && (
          <div className='flex items-baseline gap-2'>
            <span className={cn('font-semibold', hasDiscount ? 'text-destructive line-through text-xs' : 'text-base')}>
              {formatPrice(product.price)}
            </span>
            {hasDiscount && product.discountPrice && (
              <span className='font-semibold text-base text-success'>{formatPrice(product.discountPrice)}</span>
            )}
          </div>
        )}
      </div>
    </Card>
  )

  if (href) {
    return <Link href={href} prefetch={false}>{content}</Link>
  }

  return content
}

ProductCard.displayName = 'ProductCard'

// ============================================
// Exports
// ============================================

export { ProductCard }
