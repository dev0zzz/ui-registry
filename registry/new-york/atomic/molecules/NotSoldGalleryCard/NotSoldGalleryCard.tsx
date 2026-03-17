'use client'

import { QRCodeSVG } from 'qrcode.react'
import { cn } from '@/lib/utils'
import { CalendarOff } from 'lucide-react'

import { Card, CardContent } from '@/components/atomic/atoms/Card'
import { EntityIcon } from '@/components/atomic/atoms/EntityIcon/EntityIcon'
import { LastPurchaseBadge } from '@/components/atomic/atoms/LastPurchaseBadge/LastPurchaseBadge'
import { FlagBadge } from '@/components/atomic/atoms/FlagBadge/FlagBadge'
import { ProductImage } from '@/components/atomic/molecules/ProductImage/ProductImage'
import { MarkenLogo } from '@/components/atomic/atoms/MarkenLogo/MarkenLogo'
import { getEntityColorClasses } from '@/types/entities'
import { formatSpiralProductNumber, formatPrice } from '@/utilities/format'
import { formatDate } from '@/utilities/date'
import { CustomerProductFlagOption } from '@/api/dtos/customerFlagDto'

// ============================================
// Types
// ============================================

export interface NotSoldGalleryCardProps {
  /** Product ID (Artikelnummer) */
  productId: string
  /** Combined product name */
  productName: string
  /** Product image URL */
  imageUrl?: string
  /** Brand name for MarkenLogo */
  marke?: string
  /** Last purchase date (ISO string) */
  lastPurchaseDate?: string
  /** Last purchase price paid by this customer */
  lastPurchasePrice?: number
  /** Flag status (Vorgemerkt, Besprochen, Ignoriert, etc.) */
  flagReason?: CustomerProductFlagOption
  /** Click handler (e.g. navigate to detail) */
  onClick?: () => void
  /** Additional CSS classes */
  className?: string
}

// ============================================
// Component
// ============================================

export function NotSoldGalleryCard({
  productId,
  productName,
  imageUrl,
  marke,
  lastPurchaseDate,
  lastPurchasePrice,
  flagReason,
  onClick,
  className
}: NotSoldGalleryCardProps) {
  const webshopUrl = `https://shop.spiral.at/Produkt/Detail/${productId}`
  const colorClasses = getEntityColorClasses('product')
  const isFlagged = flagReason === CustomerProductFlagOption.Flagged

  return (
    <Card
      className={cn(
        'group h-full cursor-pointer transition-shadow hover:shadow-md',
        isFlagged && 'ring-1 ring-success',
        className
      )}
      onClick={onClick}
    >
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
            {marke && <MarkenLogo marke={marke} size='sm' />}
            {flagReason != null && <FlagBadge flag={flagReason} size='sm' />}
          </div>

          {/* Row 3: Product name */}
          <p className='line-clamp-2 text-sm leading-snug text-foreground' title={productName}>
            {productName}
          </p>
        </div>

        {/* ---- Footer: always pinned to bottom ---- */}
        <div className='mt-auto flex flex-col gap-1 border-t border-border pt-2'>
          {/* Last purchase date */}
          <div className='flex items-center justify-between gap-2'>
            <span className='flex items-center gap-1 text-xs text-muted-foreground'>
              <CalendarOff className='h-3 w-3' />
              Letzter Kauf
            </span>
            <div className='flex items-center gap-2'>
              <span className='text-xs font-medium tabular-nums'>{formatDate(lastPurchaseDate)}</span>
              <LastPurchaseBadge date={lastPurchaseDate} />
            </div>
          </div>
          {/* Purchase price (belongs with date in footer) */}
          {lastPurchasePrice != null && (
            <div className='flex items-center justify-between gap-2'>
              <span className='text-xs text-muted-foreground'>Kaufpreis</span>
              <span className='text-sm font-semibold tabular-nums text-success'>
                {formatPrice(lastPurchasePrice)} &euro;
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
