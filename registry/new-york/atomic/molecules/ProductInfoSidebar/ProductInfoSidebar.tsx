'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { formatDate } from '@/utilities/date'

// Atomic Components
import { InfoCard } from '@/components/atomic/molecules/InfoCard'
import { DataDisplay } from '@/components/atomic/molecules/DataDisplay'
import { Badge } from '@/components/atomic/atoms/Badge'
import { ProductDownloadsCard, type DownloadItem } from '@/components/atomic/molecules/ProductDownloadsCard'
import { ProductStatusBadges, type ProductStatusBadgesProps } from '@/components/atomic/molecules/ProductStatusBadges'

// Types
import type { ProductDetailsDto } from '@/api/dtos/productDetailsDto'

// ============================================
// Types
// ============================================

export interface ProductInfoSidebarProps {
  /** Product data */
  product: ProductDetailsDto
  /** Download items */
  downloads?: DownloadItem[] | null
  /** Whether downloads are loading */
  isLoadingDownloads?: boolean
  /**
   * Show badges (Marke, Warengruppe, Schlagworte).
   * On mobile these need to be shown here since desktop shows them below both columns.
   */
  showBadges?: boolean
  /** Action rendered in the description card header (e.g. collapse button) */
  collapseAction?: React.ReactNode
  /** Additional CSS classes */
  className?: string

  // === Mobile Header Info (shown in sidebar drawer) ===
  /** Artikelbezeichnung 1 */
  ab1?: string
  /** Artikelbezeichnung 2 */
  ab2?: string
  /** Status badges props */
  statusProps?: ProductStatusBadgesProps
  /** Quick info content (chips) for mobile display */
  quickInfoContent?: React.ReactNode
}

// ============================================
// Component
// ============================================

/**
 * ProductInfoSidebar - Product information sidebar content
 *
 * Displays product description, specifications, technical data, and downloads
 * in a consistent layout. Used for both:
 * - Desktop: Left column of ProductInfoContent (xl+ screens)
 * - Mobile: Sidebar drawer content (< xl screens)
 *
 * @example
 * ```tsx
 * // Desktop usage (inside ProductInfoContent)
 * <ProductInfoSidebar
 *   product={product}
 *   downloads={downloads}
 *   isLoadingDownloads={isLoadingDownloads}
 * />
 *
 * // Mobile usage (in sidebar drawer)
 * <ProductInfoSidebar
 *   product={product}
 *   downloads={downloads}
 *   isLoadingDownloads={isLoadingDownloads}
 *   showBadges
 * />
 * ```
 */
export function ProductInfoSidebar({
  product,
  downloads,
  isLoadingDownloads,
  showBadges = false,
  collapseAction,
  className,
  // Mobile Header Info
  ab1,
  ab2,
  statusProps,
  quickInfoContent
}: ProductInfoSidebarProps) {
  return (
    <div className={cn('flex flex-col gap-3', className)}>
      {/* Mobile: Vollständige Header-Info (AB1/AB2, Status, Chips) */}
      {(ab1 || ab2 || statusProps || quickInfoContent) && (
        <InfoCard className='flex-auto min-h-0 min-w-0'>
          <div className='flex flex-col gap-3'>
            {/* AB1/AB2 vollständig */}
            {ab1 && (
              <div className='flex items-center gap-2'>
                <Badge variant='secondary' className='px-1.5 py-0.5 text-[10px] shrink-0'>
                  AB1
                </Badge>
                <span className='text-sm'>{ab1}</span>
              </div>
            )}
            {ab2 && (
              <div className='flex items-center gap-2'>
                <Badge variant='secondary' className='px-1.5 py-0.5 text-[10px] shrink-0'>
                  AB2
                </Badge>
                <span className='text-sm'>{ab2}</span>
              </div>
            )}

            {/* Status Badges */}
            {statusProps && (
              <div className='flex items-center gap-2'>
                <ProductStatusBadges {...statusProps} />
              </div>
            )}

            {/* Alle Info Chips */}
            {quickInfoContent && (
              <div className='flex flex-wrap items-center gap-2 [&_*]:!text-xs'>{quickInfoContent}</div>
            )}
          </div>
        </InfoCard>
      )}

      {/* Beschreibung */}
      <InfoCard className='flex-auto min-h-0 min-w-0'>
        <div className='flex items-start gap-1'>
          <div className='flex-1 min-w-0'>
            <DataDisplay variant='description' description={product.description} copyable size='xs' lineHeight='snug' />
          </div>
          {collapseAction && <div className='flex-shrink-0 sticky top-0'>{collapseAction}</div>}
        </div>
      </InfoCard>

      {/* Merkmale */}
      <InfoCard className='flex-auto min-h-0 min-w-0'>
        <DataDisplay
          variant='list'
          items={
            product.specifications?.map((spec) => ({
              label: spec.title,
              value: spec.value,
              unit: spec.unit
            })) ?? []
          }
          copyable
          size='xs'
          labelStyle='muted'
          emptyMessage='Keine Merkmale vorhanden'
        />
      </InfoCard>

      {/* Technische Daten + Downloads */}
      <InfoCard className='flex-auto min-h-0 min-w-0'>
        <DataDisplay
          variant='list'
          items={[
            { label: 'EAN', value: product.ean || '–' },
            { label: 'E-Class 9.1', value: product.eclass || '–' },
            { label: 'Ursprung', value: product.supplier?.originCountry || '–' },
            { label: 'Zolltarif-Nr.', value: product.supplier?.customsNumber || '–' },
            { label: 'Art.Geburt', value: formatDate(product.creationDate) }
          ]}
          copyable
          size='xs'
          labelStyle='muted'
          labelWidth='w-28'
        />
        <ProductDownloadsCard downloads={downloads} isLoading={isLoadingDownloads} />
      </InfoCard>

      {/* Schlagworte - nur wenn showBadges aktiv (Mobile) */}
      {/* Marke & Warengruppe werden oben im Header angezeigt */}
      {showBadges && product.searchTerms && product.searchTerms.length > 0 && (
        <div className='flex flex-wrap items-center gap-2'>
          {product.searchTerms
            .flatMap((term) =>
              (term.value ?? '')
                .split(/[,;]|\sund\s/i)
                .map((t) => t.trim())
                .filter(Boolean)
            )
            .map((tag, index) => (
              <Badge key={`${tag}-${index}`} variant='secondary' className='px-2 py-1 text-[10px]'>
                {tag}
              </Badge>
            ))}
        </div>
      )}
    </div>
  )
}

ProductInfoSidebar.displayName = 'ProductInfoSidebar'
