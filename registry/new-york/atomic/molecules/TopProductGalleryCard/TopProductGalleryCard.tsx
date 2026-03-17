'use client'

import { QRCodeSVG } from 'qrcode.react'
import { cn } from '@/lib/utils'
import { TrendingUp, Package, Calendar } from 'lucide-react'

import { Card, CardContent } from '@/components/atomic/atoms/Card'
import { EntityIcon } from '@/components/atomic/atoms/EntityIcon/EntityIcon'
import { LastPurchaseBadge } from '@/components/atomic/atoms/LastPurchaseBadge/LastPurchaseBadge'
import { WarningBadge } from '@/components/atomic/atoms/WarningBadge/WarningBadge'
import { ProductImage } from '@/components/atomic/molecules/ProductImage/ProductImage'
import { getEntityColorClasses } from '@/types/entities'
import { formatSpiralProductNumber, formatPrice } from '@/utilities/format'
import { formatDate } from '@/utilities/date'

// ============================================
// Types
// ============================================

export interface TopProductGalleryCardProps {
  /** Product ID (Artikelnummer) */
  productId: string
  /** Combined product name */
  productName: string
  /** Product image URL */
  imageUrl?: string
  /** Total income / Umsatz (Kern-KPI) */
  totalIncome?: number | null
  /** Total quantity sold / Gesamtmenge (Kern-KPI) */
  totalQuantity?: number | null
  /** Last purchase date ISO string (Kern-KPI) */
  lastPurchaseDate?: string | null
  /** Unit price */
  price?: number | null
  /** Whether the product is blocked */
  isBlocked?: boolean
  /** Click handler (e.g. navigate to detail) */
  onClick?: () => void
  /** Additional CSS classes */
  className?: string
}

// ============================================
// Component
// ============================================

export function TopProductGalleryCard({
  productId,
  productName,
  imageUrl,
  totalIncome,
  totalQuantity,
  lastPurchaseDate,
  price,
  isBlocked,
  onClick,
  className
}: TopProductGalleryCardProps) {
  const webshopUrl = `https://shop.spiral.at/Produkt/Detail/${productId}`
  const colorClasses = getEntityColorClasses('product')

  return (
    <Card className={cn('group h-full cursor-pointer transition-shadow hover:shadow-md', className)} onClick={onClick}>
      <CardContent className='flex h-full flex-col gap-3 p-4'>
        {/* ---- Body: variable height content ---- */}
        <div className='flex flex-col gap-3'>
          {/* Row 1: Product image + QR code */}
          <div className='flex items-start justify-between gap-2'>
            <ProductImage
              src={imageUrl}
              alt={productName}
              size='md'
              showLightbox={false}
              showCount={false}
              className='shrink-0'
            />
            <div className='shrink-0'>
              <QRCodeSVG value={webshopUrl} size={96} level='L' className='rounded' />
            </div>
          </div>

          {/* Row 2: Article badge + tags */}
          <div className='flex flex-wrap items-center gap-2'>
            <div
              className={cn(
                'inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5',
                colorClasses.bg,
                colorClasses.border
              )}
            >
              <EntityIcon entityType='product' size='xs' className={colorClasses.text} />
              <span className={cn('text-xs font-semibold tabular-nums', colorClasses.text)}>
                {formatSpiralProductNumber(productId)}
              </span>
            </div>
            <WarningBadge show={!!isBlocked} label='Gesperrt' size='sm' showDash={false} />
          </div>

          {/* Row 3: Product name */}
          <p className='line-clamp-2 text-sm leading-snug text-foreground' title={productName}>
            {productName}
          </p>

          {/* Row 4: Price (below title, above footer) */}
          {price != null && (
            <div className='flex items-center justify-between gap-2'>
              <span className='text-xs text-muted-foreground'>Preis</span>
              <span className='text-sm font-semibold tabular-nums text-success'>{formatPrice(price)} &euro;</span>
            </div>
          )}
        </div>

        {/* ---- Footer: always pinned to bottom ---- */}
        <div className='mt-auto flex flex-col gap-1 border-t border-border pt-2'>
          {/* Umsatz */}
          <div className='flex items-center justify-between gap-2'>
            <span className='flex items-center gap-1 text-xs text-muted-foreground'>
              <TrendingUp className='h-3 w-3' />
              Umsatz
            </span>
            <span className='text-sm font-semibold tabular-nums text-success'>
              {totalIncome != null ? `${formatPrice(totalIncome)} \u20AC` : '\u2013'}
            </span>
          </div>

          {/* Gesamtmenge */}
          <div className='flex items-center justify-between gap-2'>
            <span className='flex items-center gap-1 text-xs text-muted-foreground'>
              <Package className='h-3 w-3' />
              Gesamtmenge
            </span>
            <span className='text-xs font-medium tabular-nums'>
              {totalQuantity != null ? `${totalQuantity} x` : '\u2013'}
            </span>
          </div>

          {/* Letzter Verkauf */}
          <div className='flex items-center justify-between gap-2'>
            <span className='flex items-center gap-1 text-xs text-muted-foreground'>
              <Calendar className='h-3 w-3' />
              Letzter Verkauf
            </span>
            <div className='flex items-center gap-2'>
              <span className='text-xs font-medium tabular-nums'>
                {lastPurchaseDate ? formatDate(lastPurchaseDate) : '\u2013'}
              </span>
              {lastPurchaseDate && <LastPurchaseBadge date={lastPurchaseDate} />}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
