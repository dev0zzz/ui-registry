'use client'

import * as React from 'react'
import { BarChart3 } from 'lucide-react'
import { InfoCard } from '@/components/atomic/molecules/InfoCard'
import { Badge } from '@/components/atomic/atoms/Badge'
import { SpiralSpinner } from '@/components/atomic/atoms/SpiralSpinner'
import { Button } from '@/components/atomic/atoms/Button'
import { TooltipStatItem } from '@/components/atomic/atoms/TooltipStatItem'
import {
  TooltipRoot as Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from '@/components/atomic/atoms/Tooltip'
import { formatPrice, formatGermanNumber, calculateMargin } from '@/utilities/format'
import { formatDateShort } from '@/utilities/date'
import { getRoaBadgeVariant } from '@/utilities/roaHelpers'
import { calculateTurboProvision } from '@/utilities/turboProvisionHelpers'
import { TurboProvisionBadge } from '@/components/atomic/atoms/TurboProvisionBadge'
import { calculateTophitProvision } from '@/utilities/tophitProvisionHelpers'
import { TophitProvisionBadge } from '@/components/atomic/atoms/TophitProvisionBadge'
import type { ProductPriceListDto } from '@/api/dtos/productPriceListDto'
import type { PriceFindingDto } from '@/api/dtos/priceFindingDto'

// ============================================
// Types
// ============================================

interface SellFactor {
  label: string
  value: string
}

interface TierPrice {
  key: string
  value: number
  quantity: number
}

// ============================================
// Helpers
// ============================================

/**
 * Parse quantity from tier key (e.g., "10 STK" -> 10)
 */
function parseQuantity(key: string): number {
  const match = key.match(/^(\d+)/)
  return match ? parseInt(match[1], 10) : 0
}

/**
 * Sort tier prices by quantity (1 STK first, then ascending)
 */
function sortTierPrices(prices: Record<string, number> | undefined): TierPrice[] {
  if (!prices) return []
  return Object.entries(prices)
    .map(([key, value]) => ({
      key,
      value,
      quantity: parseQuantity(key)
    }))
    .sort((a, b) => a.quantity - b.quantity)
}

export interface SalesDisplayProps {
  /** Cost price for margin calculation */
  costPrice: number | null
  /** Price lists data */
  prices?: ProductPriceListDto[] | null
  /** Whether prices are loading */
  isLoading?: boolean
  /** Price finding data for average price */
  priceFindingData?: PriceFindingDto | null
  /** Sell factors to display in footer */
  sellFactors: SellFactor[]
  /** Best price info for highlighting */
  bestPrice: { type: string; priceList?: string } | null
  /** Handler for opening price chart modal */
  onOpenPriceChart: () => void
  /** Other price lists (Aussender, Staff, etc.) - shown as additional columns */
  otherPriceLists?: ProductPriceListDto[] | null
  /** Whether the article is in the TopHit catalog (shows Tophit provision badge) */
  isTopHit?: boolean
  /** Whether restricted mode (Kundenmodus) is active - hides ROA badges and sell factors */
  isRestrictedMode?: boolean
}

// ============================================
// Component
// ============================================

/**
 * SalesDisplay - Unified Verkauf card showing Netto, Brutto, and Ø VKPreis
 *
 * Spans 2 columns and displays:
 * - Netto price with ROA badge
 * - Brutto price with ROA badge
 * - Average selling price with ROA badge
 * - Sell factors in footer
 * - Chart button to open price distribution
 *
 * @example
 * ```tsx
 * <SalesDisplay
 *   costPrice={15.0}
 *   prices={priceData}
 *   sellFactors={factors}
 *   bestPrice={bestPriceInfo}
 *   onOpenPriceChart={() => setChartOpen(true)}
 * />
 * ```
 */
export function SalesDisplay({
  costPrice,
  prices,
  isLoading = false,
  priceFindingData,
  sellFactors,
  bestPrice,
  onOpenPriceChart,
  otherPriceLists,
  isTopHit = false,
  isRestrictedMode = false
}: SalesDisplayProps) {
  // Get Netto price
  const nettoPrice = React.useMemo(() => {
    if (!prices) return null
    return prices.find((p) => p.priceList === 'Netto')
  }, [prices])

  // Get Brutto price
  const bruttoPrice = React.useMemo(() => {
    if (!prices) return null
    return prices.find((p) => p.priceList === 'Brutto')
  }, [prices])

  // Get sorted tier prices
  const nettoTiers = React.useMemo(() => sortTierPrices(nettoPrice?.prices), [nettoPrice])
  const bruttoTiers = React.useMemo(() => sortTierPrices(bruttoPrice?.prices), [bruttoPrice])

  // Calculate average price
  const avgPriceTotal = React.useMemo(() => {
    if (!priceFindingData) return null
    const values = [
      priceFindingData.ø18m,
      priceFindingData.ø12m,
      priceFindingData.ø9m,
      priceFindingData.ø6m,
      priceFindingData.ø3m
    ].filter((v): v is number => v !== null && v !== undefined && v > 0)
    if (values.length === 0) return null
    return values.reduce((sum, v) => sum + v, 0) / values.length
  }, [priceFindingData])

  const isBestNetto = bestPrice?.type === 'list' && bestPrice?.priceList === 'Netto'
  const isBestBrutto = bestPrice?.type === 'list' && bestPrice?.priceList === 'Brutto'

  if (isLoading) {
    return (
      <div className='h-full'>
        <InfoCard header='Verkauf' headerStyle='transparent' className='h-full'>
          <div className='flex items-center justify-center h-10'>
            <SpiralSpinner size='lg' />
          </div>
        </InfoCard>
      </div>
    )
  }

  return (
    <div className='h-full'>
      <InfoCard
        header='Verkauf'
        headerStyle='transparent'
        className='h-full'
        headerMeta={
          nettoPrice?.lastUpdated && (
            <span className='text-xs text-muted-foreground'>{formatDateShort(String(nettoPrice.lastUpdated))}</span>
          )
        }
        headerAction={
          <Button variant='ghost' size='icon' className='h-5 w-5' onClick={onOpenPriceChart}>
            <BarChart3 className='h-3 w-3 text-primary' />
          </Button>
        }
        footer={
          !isRestrictedMode && sellFactors.length > 0 ? (
            <div className='flex items-center gap-3'>
              {sellFactors.map((f) => (
                <span key={f.label} className='text-xs'>
                  {f.label}: <span className='font-semibold'>{f.value}</span>
                </span>
              ))}
            </div>
          ) : undefined
        }
      >
        <div className='flex justify-between'>
          {/* Netto - all tier prices */}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className={`flex-1 flex flex-col cursor-help ${isBestNetto ? 'text-success' : ''}`}>
                  {nettoTiers.length > 0 ? (
                    nettoTiers.map((tier, idx) => {
                      const isMainPrice = tier.quantity === 1
                      const margin = costPrice ? calculateMargin(tier.value, costPrice) : null
                      return (
                        <div key={tier.key} className={`flex items-center gap-1 ${idx > 0 ? 'mt-1' : ''}`}>
                          <span
                            className={`${isMainPrice ? 'text-data-lg' : 'text-xs text-muted-foreground tabular-nums'} ${isBestNetto && isMainPrice ? 'text-success' : ''}`}
                          >
                            {formatPrice(tier.value)}
                          </span>
                          {!isRestrictedMode && isMainPrice && margin !== null && (
                            <Badge variant={getRoaBadgeVariant(margin)} size='sm'>
                              {formatGermanNumber(margin, 0)}%
                            </Badge>
                          )}
                          {!isMainPrice && (
                            <span className='text-[10px] text-muted-foreground align-super'>/{tier.quantity}</span>
                          )}
                        </div>
                      )
                    })
                  ) : (
                    <span className='text-data-lg'>–</span>
                  )}
                  <span className='text-xs text-muted-foreground mt-1'>Netto</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p className='text-xs font-semibold'>Netto</p>
                {nettoTiers.map((tier) => {
                  const tierMargin = costPrice ? calculateMargin(tier.value, costPrice) : null
                  const tierProvision = tierMargin !== null ? calculateTurboProvision(tierMargin) : null
                  const tierTophitProvision =
                    isTopHit && tierMargin !== null ? calculateTophitProvision(tierMargin) : null
                  return (
                    <div key={tier.key} className='flex items-center gap-2 text-xs'>
                      <span>
                        {tier.key}: {formatPrice(tier.value)}
                      </span>
                      {tier.quantity === 1 && tierProvision !== null && tierProvision !== 0 && (
                        <TurboProvisionBadge provision={tierProvision} size='xs' />
                      )}
                      {tier.quantity === 1 && tierTophitProvision !== null && tierTophitProvision !== 0 && (
                        <TophitProvisionBadge provision={tierTophitProvision} size='xs' />
                      )}
                    </div>
                  )
                })}
                {isBestNetto && (
                  <Badge variant='success' size='sm' className='mt-1'>
                    ✓ Bester Preis
                  </Badge>
                )}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          {/* Brutto - all tier prices */}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className={`flex-1 flex flex-col cursor-help ${isBestBrutto ? 'text-success' : ''}`}>
                  {bruttoTiers.length > 0 ? (
                    bruttoTiers.map((tier, idx) => {
                      const isMainPrice = tier.quantity === 1
                      const margin = costPrice ? calculateMargin(tier.value, costPrice) : null
                      return (
                        <div key={tier.key} className={`flex items-center gap-1 ${idx > 0 ? 'mt-1' : ''}`}>
                          <span
                            className={`${isMainPrice ? 'text-data-lg' : 'text-xs text-muted-foreground tabular-nums'} ${isBestBrutto && isMainPrice ? 'text-success' : ''}`}
                          >
                            {formatPrice(tier.value)}
                          </span>
                          {!isRestrictedMode && isMainPrice && margin !== null && (
                            <Badge variant={getRoaBadgeVariant(margin)} size='sm'>
                              {formatGermanNumber(margin, 0)}%
                            </Badge>
                          )}
                          {!isMainPrice && (
                            <span className='text-[10px] text-muted-foreground align-super'>/{tier.quantity}</span>
                          )}
                        </div>
                      )
                    })
                  ) : (
                    <span className='text-data-lg'>–</span>
                  )}
                  <span className='text-xs text-muted-foreground mt-1'>Brutto</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p className='text-xs font-semibold'>Brutto</p>
                {bruttoTiers.map((tier) => {
                  const tierMargin = costPrice ? calculateMargin(tier.value, costPrice) : null
                  const tierProvision = tierMargin !== null ? calculateTurboProvision(tierMargin) : null
                  const tierTophitProvision =
                    isTopHit && tierMargin !== null ? calculateTophitProvision(tierMargin) : null
                  return (
                    <div key={tier.key} className='flex items-center gap-2 text-xs'>
                      <span>
                        {tier.key}: {formatPrice(tier.value)}
                      </span>
                      {tier.quantity === 1 && tierProvision !== null && tierProvision !== 0 && (
                        <TurboProvisionBadge provision={tierProvision} size='xs' />
                      )}
                      {tier.quantity === 1 && tierTophitProvision !== null && tierTophitProvision !== 0 && (
                        <TophitProvisionBadge provision={tierTophitProvision} size='xs' />
                      )}
                    </div>
                  )
                })}
                {isBestBrutto && (
                  <Badge variant='success' size='sm' className='mt-1'>
                    ✓ Bester Preis
                  </Badge>
                )}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          {/* Ø VKPreis */}
          <TooltipStatItem
            value={avgPriceTotal ? formatPrice(avgPriceTotal) : '–'}
            label='Ø VKPreis'
            badge={
              !isRestrictedMode && avgPriceTotal && priceFindingData?.einstandspreis ? (
                <Badge
                  variant={getRoaBadgeVariant(calculateMargin(avgPriceTotal, priceFindingData.einstandspreis))}
                  size='sm'
                >
                  {formatGermanNumber(calculateMargin(avgPriceTotal, priceFindingData.einstandspreis), 0)}%
                </Badge>
              ) : undefined
            }
            tooltip={<p className='text-xs font-semibold'>Durchschnittlicher VK-Preis</p>}
          />

          {/* Other Price Lists (Aussender, Staff, VIP, etc.) - all tier prices horizontal */}
          {otherPriceLists?.map((priceList) => {
            if (!priceList.prices) return null
            const tiers = sortTierPrices(priceList.prices)
            if (tiers.length === 0) return null

            const isBest = bestPrice?.type === 'list' && bestPrice?.priceList === priceList.priceList
            const mainTier = tiers.find((t) => t.quantity === 1)
            const otherTiers = tiers.filter((t) => t.quantity !== 1)
            const mainMargin = mainTier && costPrice ? calculateMargin(mainTier.value, costPrice) : null

            return (
              <TooltipProvider key={priceList.priceList}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className={`flex-1 flex flex-col cursor-help ${isBest ? 'text-success' : ''}`}>
                      {/* Main price (1 STK) with badge */}
                      {mainTier && (
                        <div className='flex items-center gap-1'>
                          <span className={`text-data-lg ${isBest ? 'text-success' : ''}`}>
                            {formatPrice(mainTier.value)}
                          </span>
                          {!isRestrictedMode && mainMargin !== null && (
                            <Badge variant={getRoaBadgeVariant(mainMargin)} size='sm'>
                              {formatGermanNumber(mainMargin, 0)}%
                            </Badge>
                          )}
                        </div>
                      )}
                      {/* Other tiers horizontal */}
                      {otherTiers.length > 0 && (
                        <div className='flex items-center gap-2 mt-1'>
                          {otherTiers.map((tier) => (
                            <span key={tier.key} className='text-xs text-muted-foreground tabular-nums'>
                              {formatPrice(tier.value)}
                              <span className='text-[10px] align-super'>/{tier.quantity}</span>
                            </span>
                          ))}
                        </div>
                      )}
                      <span className='text-xs text-muted-foreground mt-1'>{priceList.priceList}</span>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className='text-xs font-semibold'>{priceList.priceList}</p>
                    {tiers.map((tier) => {
                      const tierMargin = costPrice ? calculateMargin(tier.value, costPrice) : null
                      const tierProvision = tierMargin !== null ? calculateTurboProvision(tierMargin) : null
                      const tierTophitProvision =
                        isTopHit && tierMargin !== null ? calculateTophitProvision(tierMargin) : null
                      return (
                        <div key={tier.key} className='flex items-center gap-2 text-xs'>
                          <span>
                            {tier.key}: {formatPrice(tier.value)}
                          </span>
                          {tier.quantity === 1 && tierProvision !== null && tierProvision !== 0 && (
                            <TurboProvisionBadge provision={tierProvision} size='xs' />
                          )}
                          {tier.quantity === 1 && tierTophitProvision !== null && tierTophitProvision !== 0 && (
                            <TophitProvisionBadge provision={tierTophitProvision} size='xs' />
                          )}
                        </div>
                      )
                    })}
                    {isBest && (
                      <Badge variant='success' size='sm' className='mt-1'>
                        ✓ Bester Preis
                      </Badge>
                    )}
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )
          })}
        </div>
      </InfoCard>
    </div>
  )
}

SalesDisplay.displayName = 'SalesDisplay'
