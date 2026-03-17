'use client'

import * as React from 'react'
import { InfoCard } from '@/components/atomic/molecules/InfoCard'
import { TooltipStatItem } from '@/components/atomic/atoms/TooltipStatItem'
import { formatPrice } from '@/utilities/format'
import { formatDateShort } from '@/utilities/date'
import type { ProductSellDetailsDto } from '@/api/dtos/productSellDetailsDto'
import type { ArticleChangeDetailDto } from '@/api/dtos/articleChangeDetailDto'
import { ArticleChangeDetailModal } from '@/components/atomic/organisms/ArticleModals/ArticleChangeDetailModal'

// ============================================
// Types
// ============================================

export interface ProductPurchasePricesCardProps {
  /** Sell data containing purchase price information */
  sellData: ProductSellDetailsDto
  /** Article change details data */
  articleChangeDetails?: ArticleChangeDetailDto | null
  /** Whether article change details are loading */
  isLoadingArticleChangeDetails?: boolean
}

// ============================================
// Helper Functions
// ============================================

interface BuyFactor {
  label: string
  value: number
}

/**
 * Calculate buy factors from sell data
 */
function calculateBuyFactors(sellData: ProductSellDetailsDto): BuyFactor[] {
  const factors: BuyFactor[] = []
  if (sellData.r1) factors.push({ label: 'R1', value: sellData.r1 })
  if (sellData.r2) factors.push({ label: 'R2', value: sellData.r2 })
  if (sellData.r3) factors.push({ label: 'R3', value: sellData.r3 })
  if (sellData.tz1) factors.push({ label: 'TZ1', value: sellData.tz1 })
  if (sellData.tz2) factors.push({ label: 'TZ2', value: sellData.tz2 })
  if (sellData.hcp) factors.push({ label: 'HCP', value: sellData.hcp })
  if (sellData.spe) factors.push({ label: 'SPES', value: sellData.spe })
  if (sellData.ksk) factors.push({ label: 'KSK', value: sellData.ksk })
  if (sellData.customs) factors.push({ label: 'Zoll', value: sellData.customs })
  return factors
}

// ============================================
// Component
// ============================================

/**
 * ProductPurchasePricesCard - Displays purchase/buy prices (Einkauf)
 *
 * Shows all purchase-related prices in a unified card:
 * - Brutto-EK (Supplier Price)
 * - Netto-EK (with currency conversion if applicable)
 * - Einstandspreis (Cost Price)
 * - Min. Bestellmenge (if applicable)
 *
 * Footer shows buy factors and currency conversion details.
 *
 * @example
 * ```tsx
 * <ProductPurchasePricesCard sellData={sellData} />
 * ```
 */
export function ProductPurchasePricesCard({
  sellData,
  articleChangeDetails,
  isLoadingArticleChangeDetails
}: ProductPurchasePricesCardProps) {
  const basePrice =
    (sellData.supplierPrice !== sellData.vendorPrice ? sellData.vendorPrice : sellData.supplierPrice) || 0
  const buyFactors = React.useMemo(() => calculateBuyFactors(sellData), [sellData])

  const hasForeignCurrency = sellData.currency !== 'EUR' && sellData.currencyRate
  const nettoEurPrice = hasForeignCurrency ? basePrice * sellData.currencyRate! : basePrice

  // Build buy items array for display
  const buyItems = [
    {
      key: 'Brutto-EK',
      abbrev: 'Brutto',
      value: formatPrice(sellData.supplierPrice) || '–'
    },
    {
      key: 'Netto-EK',
      abbrev: 'Netto',
      value: formatPrice(nettoEurPrice) || '–',
      hasCurrency: hasForeignCurrency
    },
    {
      key: 'Einstandspreis',
      abbrev: 'Einstand',
      value: formatPrice(sellData.costPrice) || '–',
      hasFactors: buyFactors.length > 0
    }
  ]

  // Add Mind. Bestmenge if exists
  if (sellData.minOrderQuantity) {
    buyItems.push({
      key: 'Mind. Bestmenge',
      abbrev: 'Min.Best.',
      value: `${sellData.minOrderQuantity}`
    })
  }

  return (
    <div className='h-full'>
      <InfoCard
        header='Einkauf'
        headerStyle='transparent'
        className='h-full'
        headerMeta={
          sellData.vendorPriceDate && (
            <span className='text-xs text-muted-foreground'>{formatDateShort(sellData.vendorPriceDate)}</span>
          )
        }
        footer={
          <div className='flex items-center justify-between'>
            {buyFactors.length > 0 && (
              <div className='flex items-center gap-3'>
                {buyFactors.map((f) => (
                  <span key={f.label} className='text-xs'>
                    {f.label}: <span className='font-semibold'>{f.value}%</span>
                  </span>
                ))}
              </div>
            )}
            {hasForeignCurrency && (
              <span className={buyFactors.length === 0 ? '' : 'ml-auto'}>
                {formatPrice(basePrice)} {sellData.currency} × {sellData.currencyRate}
                {sellData.currencyDate && ` (${formatDateShort(sellData.currencyDate)})`}
              </span>
            )}
            <ArticleChangeDetailModal
              changeDetailData={articleChangeDetails}
              isLoading={isLoadingArticleChangeDetails}
              size='xs'
            />
          </div>
        }
      >
        {/* Flex container - spreads items evenly */}
        <div className='flex justify-between'>
          {buyItems.map((item) => (
            <TooltipStatItem
              key={item.key}
              value={item.value}
              label={item.abbrev}
              tooltip={
                <div>
                  <p className='text-xs font-semibold'>{item.key}</p>
                  {item.hasCurrency && hasForeignCurrency && (
                    <p className='text-xs text-muted-foreground'>
                      {formatPrice(basePrice)} {sellData.currency}
                    </p>
                  )}
                  {item.hasFactors && buyFactors.length > 0 && (
                    <p className='text-xs text-muted-foreground'>{buyFactors.length} Faktoren</p>
                  )}
                </div>
              }
            />
          ))}
        </div>
      </InfoCard>
    </div>
  )
}

ProductPurchasePricesCard.displayName = 'ProductPurchasePricesCard'
