'use client'

import { QRCodeSVG } from 'qrcode.react'
import { cn } from '@/lib/utils'
import { Package, Warehouse, AlertTriangle, CheckCircle } from 'lucide-react'

import { Card, CardContent } from '@/components/atomic/atoms/Card'
import { EntityIcon } from '@/components/atomic/atoms/EntityIcon/EntityIcon'
import { ProductImage } from '@/components/atomic/molecules/ProductImage/ProductImage'
import { getEntityColorClasses } from '@/types/entities'
import { formatSpiralProductNumber } from '@/utilities/format'
import { formatDate } from '@/utilities/date'

// ============================================
// Types
// ============================================

export interface VertreterlagerGalleryCardProps {
  /** Artikelnummer */
  artNr: string
  /** Artikelbezeichnung */
  name: string
  /** Product image URL */
  imageUrl?: string | null
  /** Lager-Nr. */
  location: string
  /** Lager-Bezeichnung */
  locationName?: string | null
  /** Verfuegbarer Bestand */
  available?: number
  /** Gesamtbestand */
  bestand?: number
  /** Bestellt */
  bestellt?: number
  /** Bedarf */
  bedarf?: number
  /** Rueckstand */
  ruckstand?: number
  /** Korrigierter Bestand */
  correctedAvailable?: number | null
  /** Korrektur-Datum */
  correctedAt?: string | null
  /** Click handler */
  onClick?: () => void
  /** Additional CSS classes */
  className?: string
}

// ============================================
// Component
// ============================================

export function VertreterlagerGalleryCard({
  artNr,
  name,
  imageUrl,
  location,
  locationName,
  available,
  bestand,
  bestellt,
  bedarf,
  ruckstand,
  correctedAvailable,
  correctedAt,
  onClick,
  className
}: VertreterlagerGalleryCardProps) {
  const webshopUrl = `https://shop.spiral.at/Produkt/Detail/${artNr}`
  const colorClasses = getEntityColorClasses('product')
  const hasRuckstand = ruckstand != null && ruckstand > 0
  const hasNegativeAvailable = available != null && available < 0

  return (
    <Card className={cn('group h-full cursor-pointer transition-shadow hover:shadow-md', className)} onClick={onClick}>
      <CardContent className='flex h-full flex-col gap-3 p-4'>
        {/* ---- Body: variable height content ---- */}
        <div className='flex flex-col gap-3'>
          {/* Row 1: Product image + QR code */}
          <div className='flex items-start justify-between gap-2'>
            <ProductImage
              src={imageUrl ?? undefined}
              alt={name}
              size='md'
              showLightbox={false}
              showCount={false}
              className='shrink-0'
            />
            <div className='shrink-0'>
              <QRCodeSVG value={webshopUrl} size={96} level='L' className='rounded' />
            </div>
          </div>

          {/* Row 2: Article badge + Location */}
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
                {formatSpiralProductNumber(artNr)}
              </span>
            </div>
            <span className='inline-flex items-center gap-1 rounded-md border border-border bg-muted px-1.5 py-0.5 text-xs text-muted-foreground'>
              <Warehouse className='h-3 w-3' />
              {location}
              {locationName && ` - ${locationName}`}
            </span>
          </div>

          {/* Row 3: Product name */}
          <p className='line-clamp-2 text-sm leading-snug text-foreground' title={name}>
            {name}
          </p>
        </div>

        {/* ---- Footer: inventory KPIs pinned to bottom ---- */}
        <div className='mt-auto flex flex-col gap-1 border-t border-border pt-2'>
          {/* Verfuegbar */}
          <div className='flex items-center justify-between gap-2'>
            <span className='flex items-center gap-1 text-xs text-muted-foreground'>
              <CheckCircle className='h-3 w-3' />
              Verfügbar
            </span>
            <span
              className={cn(
                'text-sm font-semibold tabular-nums',
                hasNegativeAvailable ? 'text-destructive' : 'text-foreground'
              )}
            >
              {available ?? '–'}
            </span>
          </div>

          {/* Bestand */}
          <div className='flex items-center justify-between gap-2'>
            <span className='flex items-center gap-1 text-xs text-muted-foreground'>
              <Package className='h-3 w-3' />
              Bestand
            </span>
            <span className='text-xs font-medium tabular-nums'>{bestand ?? '–'}</span>
          </div>

          {/* Bestellt / Bedarf */}
          <div className='flex items-center justify-between gap-2'>
            <span className='text-xs text-muted-foreground'>Bestellt / Bedarf</span>
            <span className='text-xs font-medium tabular-nums'>
              {bestellt ?? '–'} / {bedarf ?? '–'}
            </span>
          </div>

          {/* Rueckstand */}
          {hasRuckstand && (
            <div className='flex items-center justify-between gap-2'>
              <span className='flex items-center gap-1 text-xs text-warning'>
                <AlertTriangle className='h-3 w-3' />
                Rückstand
              </span>
              <span className='text-xs font-semibold tabular-nums text-warning'>{ruckstand}</span>
            </div>
          )}

          {/* Korrigierter Bestand */}
          {correctedAvailable != null && (
            <div className='flex items-center justify-between gap-2'>
              <span className='text-xs text-primary'>Korr. Verfügbar</span>
              <div className='flex items-center gap-2'>
                <span className='text-xs font-semibold tabular-nums text-primary'>{correctedAvailable}</span>
                {correctedAt && (
                  <span className='text-[10px] text-muted-foreground'>({formatDate(correctedAt)})</span>
                )}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
