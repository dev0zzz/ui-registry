'use client'

import * as React from 'react'
import { InfoCard } from '@/components/atomic/molecules/InfoCard'
import { Badge } from '@/components/atomic/atoms/Badge'
import { SpiralSpinner } from '@/components/atomic/atoms/SpiralSpinner'
import { TooltipStatItem } from '@/components/atomic/atoms/TooltipStatItem'
import { isNullOrEmpty } from '@/utilities/misc'
import { formatPrice, formatGermanNumber, parseGermanNumber, calculateMargin } from '@/utilities/format'
import { getRoaBadgeVariant } from '@/utilities/roaHelpers'
import { findBestPrice } from '@/utilities/priceHelpers'
import type { ProductSellDetailsDto } from '@/api/dtos/productSellDetailsDto'
import type { ProductPriceListDto } from '@/api/dtos/productPriceListDto'
import type { CustomerPriceDto } from '@/api/dtos/customerPriceDto'
import type { CompanyGroupDto } from '@/api/dtos/companyGroupDto'

const mapDiscountType = (type?: string) => (type === 'RG' ? 'RGR' : type)

// ============================================
// Types
// ============================================

export interface ProductSellPricesCardProps {
  /** Product sell details containing cost price */
  sellData: ProductSellDetailsDto
  /** Price lists (Netto, Brutto already shown in CalcRow - this shows other lists) */
  prices?: ProductPriceListDto[] | null
  /** Whether prices are loading */
  isLoading?: boolean
  /** Customer-specific price */
  customerPrice?: CustomerPriceDto | null
  /** Whether customer price is loading */
  isLoadingPrice?: boolean
  /** Customer group/Konzern data */
  customerGroup?: CompanyGroupDto | null
  /** Render cards as flex items instead of grid items */
  renderAsFlexItems?: boolean
  /** Whether restricted mode (Kundenmodus) is active - hides ROA badges */
  isRestrictedMode?: boolean
}

// ============================================
// Component
// ============================================

/**
 * ProductSellPricesCard - Displays sell prices (excluding Netto/Brutto shown in CalcRow)
 *
 * Shows:
 * - Other price lists (excluding Netto/Brutto)
 * - Customer-specific pricing with best-price highlighting
 * - Last purchase info
 * - Konzern (company group) info
 * - Minimum sell quantity
 *
 * @example
 * ```tsx
 * <ProductSellPricesCard
 *   sellData={sellData}
 *   prices={priceListData}
 *   customerPrice={customerPriceData}
 *   customerGroup={groupData}
 * />
 * ```
 */
export function ProductSellPricesCard({
  sellData,
  prices,
  isLoading = false,
  customerPrice,
  isLoadingPrice = false,
  customerGroup,
  renderAsFlexItems = false,
  isRestrictedMode = false
}: ProductSellPricesCardProps) {
  const costPrice = parseGermanNumber(sellData.costPrice)

  // Find best price across all price lists + customer price
  const bestPrice = React.useMemo(() => findBestPrice(prices, customerPrice), [prices, customerPrice])

  // Wrapper class for flex items mode
  const wrapperClass = renderAsFlexItems ? 'flex-1 min-w-[280px]' : 'h-full'

  // Don't render anything while loading other price lists
  if (isLoading) {
    return null
  }

  return (
    <>
      {/* Unified Kunde Card (Kundenpreis, Letzter Kauf, Konzern) */}
      {(customerPrice?.price ||
        (customerPrice?.lastPurchasePrice != null && customerPrice.lastPurchasePrice !== 0) ||
        (customerGroup?.id != null && Number(customerGroup.id) !== 0)) &&
        (() => {
          // Determine which columns are visible
          const hasKundenpreis = !!customerPrice?.price
          const hasLetzterKauf = customerPrice?.lastPurchasePrice != null && customerPrice.lastPurchasePrice !== 0
          const hasKonzern = customerGroup?.id != null && Number(customerGroup.id) !== 0

          return (
            <div className={wrapperClass}>
              <InfoCard header='Kunde' headerStyle='transparent' className='h-full'>
                {isLoadingPrice ? (
                  <div className='flex items-center justify-center h-14'>
                    <SpiralSpinner size='lg' />
                  </div>
                ) : (
                  <div className='flex justify-between'>
                    {/* Kundenpreis - 3 rows: value+badge, label, discount info */}
                    {hasKundenpreis && (
                      <TooltipStatItem
                        value={formatPrice(customerPrice.price)}
                        label='Kundenpreis'
                        sublabel={
                          customerPrice.validFrom ||
                          (customerPrice.discountType
                            ? `${mapDiscountType(customerPrice.discountType)}${customerPrice.rabatt ? ` ${customerPrice.rabatt}%` : ''}`
                            : undefined)
                        }
                        color={bestPrice?.type === 'customer' ? 'success' : 'default'}
                        valueClassName={bestPrice?.type === 'customer' ? 'font-semibold' : undefined}
                        badge={
                          !isRestrictedMode && costPrice ? (
                            <Badge
                              variant={getRoaBadgeVariant(calculateMargin(Number(customerPrice.price), costPrice))}
                              size='sm'
                            >
                              {formatGermanNumber(calculateMargin(Number(customerPrice.price), costPrice), 0)}%
                            </Badge>
                          ) : undefined
                        }
                        tooltip={
                          <div>
                            <p className='text-xs font-semibold'>Kundenpreis</p>
                            {customerPrice.validFrom && (
                              <Badge variant='secondary' size='sm' className='mt-1'>
                                Gültig ab: {customerPrice.validFrom}
                              </Badge>
                            )}
                            {customerPrice.discountType && (
                              <Badge variant='secondary' size='sm' className='mt-1'>
                                {mapDiscountType(customerPrice.discountType)}
                                {customerPrice.rabatt ? ` ${customerPrice.rabatt}%` : ''}
                              </Badge>
                            )}
                            {bestPrice?.type === 'customer' && (
                              <Badge variant='success' size='sm' className='mt-1'>
                                ✓ Bester Preis
                              </Badge>
                            )}
                          </div>
                        }
                      />
                    )}

                    {/* Letzter Kauf - 3 rows: value+badge, label, date (only if exists) */}
                    {hasLetzterKauf && (
                      <TooltipStatItem
                        value={formatPrice(customerPrice.lastPurchasePrice)}
                        label='Letzter Kauf'
                        sublabel={
                          (customerPrice.lastPurchaseDate || '') +
                            (customerPrice.lastPurchaseDiscount && Number(customerPrice.lastPurchaseDiscount) !== 0
                              ? ` (${customerPrice.lastPurchaseDiscount}%)`
                              : '') || undefined
                        }
                        badge={
                          !isRestrictedMode && costPrice ? (
                            <Badge
                              variant={getRoaBadgeVariant(
                                calculateMargin(Number(customerPrice.lastPurchasePrice), costPrice)
                              )}
                              size='sm'
                            >
                              {formatGermanNumber(
                                calculateMargin(Number(customerPrice.lastPurchasePrice), costPrice),
                                0
                              )}
                              %
                            </Badge>
                          ) : undefined
                        }
                        tooltip={
                          <div>
                            <p className='text-xs font-semibold'>Letzter Kauf</p>
                            {customerPrice.lastPurchaseDate && (
                              <Badge variant='secondary' size='sm' className='mt-1'>
                                {customerPrice.lastPurchaseDate}
                              </Badge>
                            )}
                            {customerPrice.lastPurchaseDiscount != null &&
                              Number(customerPrice.lastPurchaseDiscount) !== 0 && (
                                <Badge variant='secondary' size='sm' className='mt-1'>
                                  Rabatt: {customerPrice.lastPurchaseDiscount}%
                                </Badge>
                              )}
                          </div>
                        }
                      />
                    )}

                    {/* Konzern - 3 rows: ID, label, company name */}
                    {hasKonzern && (
                      <TooltipStatItem
                        value={customerGroup.id}
                        label='Konzern'
                        sublabel={customerGroup.customerName}
                        color='warning'
                        className='[&>span:last-child]:truncate [&>span:last-child]:max-w-[100px]'
                        tooltip={
                          <div>
                            <p className='text-xs font-semibold'>Konzernnummer</p>
                            <Badge variant='secondary' size='sm' className='mt-1'>
                              {customerGroup.customerName}
                            </Badge>
                          </div>
                        }
                      />
                    )}
                  </div>
                )}
              </InfoCard>
            </div>
          )
        })()}

      {/* Mindestverkaufsmenge */}
      {!isNullOrEmpty(sellData.minSellQuantity) && (
        <div className={wrapperClass}>
          <InfoCard header='Min. VK-Menge' headerStyle='transparent' color='warning' className='h-full'>
            <TooltipStatItem value={sellData.minSellQuantity} label='Stk' color='warning' />
          </InfoCard>
        </div>
      )}
    </>
  )
}

ProductSellPricesCard.displayName = 'ProductSellPricesCard'
