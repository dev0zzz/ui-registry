'use client'

import * as React from 'react'
import { Dialog, DialogContent } from '@/components/atomic/atoms/Dialog'
import dynamic from 'next/dynamic'

const PriceDistributionChart = dynamic(
  () => import('@/components/atomic/organisms/PriceDistributionChart').then((mod) => mod.PriceDistributionChart),
  { ssr: false }
)
import { parseGermanNumber, calculateMargin, calculateRoa } from '@/utilities/format'
import { findBestPrice } from '@/utilities/priceHelpers'
import { PriceRoaInputs } from './components/PriceRoaInputs'
import { SalesDisplay } from './components/SalesDisplay'
import type { ProductSellDetailsDto } from '@/api/dtos/productSellDetailsDto'
import type { ProductDetailsDto } from '@/api/dtos/productDetailsDto'
import type { PriceFindingDto } from '@/api/dtos/priceFindingDto'
import type { ProductPriceListDto } from '@/api/dtos/productPriceListDto'
import type { CustomerPriceDto } from '@/api/dtos/customerPriceDto'
import { isTopHitArticle } from '@/utilities/tophitProvisionHelpers'

// ============================================
// Types
// ============================================

export interface ProductPriceCalculationProps {
  /** Product sell details */
  sellData: ProductSellDetailsDto
  /** Product details for price chart */
  product: ProductDetailsDto
  /** Customer ID for customer-specific pricing */
  customerId?: string
  /** Price finding data */
  priceFindingData?: PriceFindingDto | null
  /** Price lists data */
  prices?: ProductPriceListDto[] | null
  /** Whether prices are loading */
  isPricesLoading?: boolean
  /** Customer-specific price */
  customerPrice?: CustomerPriceDto | null
  /** Render cards as flex items instead of grid items */
  renderAsFlexItems?: boolean
  /** Whether restricted mode (Kundenmodus) is active - hides sensitive financial data */
  isRestrictedMode?: boolean
}

// ============================================
// Component
// ============================================

/**
 * ProductPriceCalculation - Price calculation row (Verkauf, Kalkulation)
 *
 * Orchestrator component that manages:
 * - Sales display (Netto, Brutto, Ø VKPreis)
 * - Kalkulation card with editable Price/ROA inputs and VPE footer
 * - Price distribution chart modal
 *
 * Returns React Fragments (no wrapper div) for grid embedding.
 *
 * @example
 * ```tsx
 * <InfoCardGrid variant="unified">
 *   <ProductPriceCalculation
 *     sellData={sellData}
 *     product={product}
 *     priceFindingData={priceFinding}
 *     prices={prices}
 *   />
 * </InfoCardGrid>
 * ```
 */
export function ProductPriceCalculation({
  sellData,
  product,
  customerId,
  priceFindingData,
  prices,
  isPricesLoading = false,
  customerPrice,
  renderAsFlexItems = false,
  isRestrictedMode = false
}: ProductPriceCalculationProps) {
  // Determine if article is in TopHit catalog
  const isTopHit = isTopHitArticle(product.printMedias)

  // State for editable fields
  const [priceValue, setPriceValue] = React.useState('')
  const [roaValue, setRoaValue] = React.useState('')

  // Modal state
  const [isPriceChartOpen, setIsPriceChartOpen] = React.useState(false)

  const costPrice = parseGermanNumber(sellData.costPrice)

  // Netto price from price lists
  const nettoStkPrice = React.useMemo(() => {
    if (!prices) return null
    const nettoPrice = prices.find((p) => p.priceList === 'Netto')
    if (!nettoPrice?.prices) return null
    const stkEntry = Object.entries(nettoPrice.prices).find(([key]) => key === '1 STK')
    return stkEntry ? Number(stkEntry[1]) : null
  }, [prices])

  // Other price lists (excluding Netto/Brutto - shown as additional columns in Verkauf card)
  const otherPriceLists = React.useMemo(() => {
    if (!prices) return []
    return prices.filter((p) => p.priceList !== 'Netto' && p.priceList !== 'Brutto')
  }, [prices])

  // Initialize price/ROA
  React.useEffect(() => {
    if (!costPrice) return
    let initialPrice: number | null = null

    if (customerId && customerPrice?.price) {
      initialPrice = Number(customerPrice.price)
    } else if (sellData.specialPrice) {
      initialPrice = Number(sellData.specialPrice)
    } else if (nettoStkPrice) {
      initialPrice = nettoStkPrice
    }

    if (initialPrice) {
      setPriceValue(initialPrice.toFixed(2).replace('.', ','))
      const calculatedROA = calculateMargin(initialPrice, costPrice)
      setRoaValue(calculatedROA.toFixed(1))
    }
  }, [costPrice, sellData.specialPrice, nettoStkPrice, customerId, customerPrice?.price])

  // Handlers
  const handlePriceChange = (value: string) => {
    const numValue = parseGermanNumber(value)
    setPriceValue(value)
    if (numValue && costPrice) {
      const newRoa = calculateRoa(numValue, costPrice)
      setRoaValue(newRoa.toFixed(1))
    }
  }

  const handleRoaChange = (value: string) => {
    const numValue = parseFloat(value)
    setRoaValue(value)
    if (!isNaN(numValue) && numValue !== 0 && costPrice) {
      const newPrice = costPrice / (1 - numValue / 100)
      setPriceValue(newPrice.toFixed(2).replace('.', ','))
    }
  }

  // Sell factors for footer
  const sellFactors = React.useMemo(() => {
    const calculatedMargin =
      sellData.specialPrice != null && sellData.costPrice != null
        ? calculateMargin(Number(sellData.specialPrice), Number(sellData.costPrice)).toFixed(1)
        : null
    const items: { label: string; value: string }[] = []
    if (sellData.rg) items.push({ label: 'RGr', value: String(sellData.rg) })
    if (sellData.in) items.push({ label: 'IN', value: `${sellData.in}%` })
    if (sellData.wv) items.push({ label: 'WV', value: `${sellData.wv}%` })
    if (sellData.rv && sellData.rv !== '-') items.push({ label: 'RV', value: sellData.rv })
    if (sellData.ra && sellData.ra !== '-') items.push({ label: 'RA', value: sellData.ra })
    if (calculatedMargin) items.push({ label: 'RS', value: calculatedMargin })
    if (sellData.vg) items.push({ label: 'VGr', value: String(sellData.vg) })
    return items
  }, [sellData])

  // Best price logic (for highlighting)
  const bestPrice = React.useMemo(() => findBestPrice(prices, customerPrice), [prices, customerPrice])

  // Wrapper class for flex items mode
  const wrapperClass = renderAsFlexItems ? 'flex-1 min-w-[280px]' : ''
  const verkaufWrapperClass = renderAsFlexItems ? 'flex-[1.5] min-w-[360px]' : '' // Verkauf is slightly wider

  return (
    <>
      {/* Unified Verkauf Card (Netto, Brutto, Ø VKPreis + andere Preislisten) */}
      {renderAsFlexItems ? (
        <div className={verkaufWrapperClass}>
          <SalesDisplay
            costPrice={costPrice}
            prices={prices}
            isLoading={isPricesLoading}
            priceFindingData={priceFindingData}
            sellFactors={sellFactors}
            bestPrice={bestPrice}
            onOpenPriceChart={() => setIsPriceChartOpen(true)}
            otherPriceLists={otherPriceLists}
            isTopHit={isTopHit}
            isRestrictedMode={isRestrictedMode}
          />
        </div>
      ) : (
        <SalesDisplay
          costPrice={costPrice}
          prices={prices}
          isLoading={isPricesLoading}
          priceFindingData={priceFindingData}
          sellFactors={sellFactors}
          bestPrice={bestPrice}
          onOpenPriceChart={() => setIsPriceChartOpen(true)}
          otherPriceLists={otherPriceLists}
          isRestrictedMode={isRestrictedMode}
        />
      )}

      {/* Price + ROA editable inputs (hidden in restricted/customer mode) */}
      {!isRestrictedMode && (renderAsFlexItems ? (
        <div className={wrapperClass}>
          <PriceRoaInputs
            priceValue={priceValue}
            roaValue={roaValue}
            onPriceChange={handlePriceChange}
            onRoaChange={handleRoaChange}
            isTopHit={isTopHit}
          />
        </div>
      ) : (
        <PriceRoaInputs
          priceValue={priceValue}
          roaValue={roaValue}
          onPriceChange={handlePriceChange}
          onRoaChange={handleRoaChange}
        />
      ))}

      {/* Price Chart Modal (Full-Screen) - Animation disabled to prevent ResponsiveContainer flickering */}
      <Dialog open={isPriceChartOpen} onOpenChange={setIsPriceChartOpen}>
        <DialogContent className='max-w-[calc(100%-64px)] w-[calc(100%-64px)] max-h-[calc(100vh-64px)] h-[calc(100vh-64px)] data-[state=open]:animate-none data-[state=closed]:animate-none duration-0'>
          <PriceDistributionChart priceFinding={priceFindingData} product={product} isRestrictedMode={isRestrictedMode} />
        </DialogContent>
      </Dialog>
    </>
  )
}

ProductPriceCalculation.displayName = 'ProductPriceCalculation'
