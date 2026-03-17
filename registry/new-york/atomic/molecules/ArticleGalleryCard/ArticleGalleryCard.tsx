'use client'

import { QRCodeSVG } from 'qrcode.react'
import { cn } from '@/lib/utils'

import { Card, CardContent } from '@/components/atomic/atoms/Card'
import { EntityIcon } from '@/components/atomic/atoms/EntityIcon/EntityIcon'
import { ProductImage } from '@/components/atomic/molecules/ProductImage/ProductImage'
import { MarkenLogo } from '@/components/atomic/atoms/MarkenLogo/MarkenLogo'
import { StatusBadge } from '@/components/atomic/atoms/StatusBadge/StatusBadge'
import { getEntityColorClasses } from '@/types/entities'
import { formatSpiralProductNumber, formatPrice } from '@/utilities/format'

// VPE category abbreviations (same as PriceRoaInputs)
const VPE_ABBREVIATIONS: Record<string, string> = {
  Stück: 'Stk.',
  Karton: 'Ktn.',
  Palette: 'Pal.',
  Beutel: 'Btl.',
  Packung: 'Pkg.',
  Gebinde: 'Geb.',
  Eimer: 'Eim.',
  Dose: 'Dos.',
  Flasche: 'Fl.',
  Sack: 'Sck.',
  Rolle: 'Rol.',
  Kiste: 'Kst.'
}

function abbreviateVpeCategory(category: string): string {
  return VPE_ABBREVIATIONS[category] ?? category
}

// ============================================
// Types
// ============================================

export interface ArticleGalleryCardProps {
  /** Product ID (Artikelnummer) */
  productId: string
  /** Combined product name (AB1+AB2) */
  productName: string
  /** Product image URL */
  imageUrl?: string
  /** Product status (e.g. "Aktiv", "Inaktiv") */
  status?: string
  /** Brand name for MarkenLogo */
  marke?: string
  /** Verpackungseinheit Bezeichnung */
  vpeBez?: string
  /** Menge pro VPE */
  mengeProVpe?: number
  /** Brutto/Netto price */
  gross?: number
  /** Aktionspreis (discounted price) */
  discounted?: number
  /** Click handler (e.g. navigate to detail) */
  onClick?: () => void
  /** Additional CSS classes */
  className?: string
}

// ============================================
// Component
// ============================================

export function ArticleGalleryCard({
  productId,
  productName,
  imageUrl,
  status,
  marke,
  vpeBez,
  mengeProVpe,
  gross,
  discounted,
  onClick,
  className
}: ArticleGalleryCardProps) {
  const webshopUrl = `https://shop.spiral.at/Produkt/Detail/${productId}`
  const colorClasses = getEntityColorClasses('product')

  // Show cheapest price: discounted if available, otherwise gross
  const displayPrice = discounted != null && discounted > 0 ? discounted : gross

  return (
    <Card className={cn('group h-full cursor-pointer transition-shadow hover:shadow-md', className)} onClick={onClick}>
      <CardContent className='flex flex-col gap-3 p-4'>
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
          <StatusBadge status={status === '0' ? null : status} preset='entity' showDash={false} />
        </div>

        {/* Row 3: Product name */}
        <p className='line-clamp-2 text-sm leading-snug text-foreground' title={productName}>
          {productName}
        </p>

        {/* Row 4: Price + VPE (below title) */}
        {(displayPrice != null || vpeBez) && (
          <div className='flex items-center justify-between gap-2'>
            {displayPrice != null ? (
              <div className='flex items-center gap-2'>
                <span className='text-xs text-muted-foreground'>Preis</span>
                <span className='text-sm font-semibold tabular-nums text-success'>
                  {formatPrice(displayPrice)} &euro;
                </span>
              </div>
            ) : (
              <span />
            )}
            {vpeBez && (
              <span className='text-xs text-muted-foreground'>
                {abbreviateVpeCategory(vpeBez)} <span className='font-semibold'>{mengeProVpe ?? '–'}</span>
              </span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
