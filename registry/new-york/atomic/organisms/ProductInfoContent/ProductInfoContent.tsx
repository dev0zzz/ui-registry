'use client'

import * as React from 'react'
import { useMemo, useState, useRef, useLayoutEffect, useCallback } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react'

import { cn } from '@/lib/utils'

// Atomic Components
import { SpiralSpinner } from '@/components/atomic/atoms/SpiralSpinner'
import { Badge } from '@/components/atomic/atoms/Badge'
import { Button } from '@/components/atomic/atoms/Button'
import { StatPivotTable, productKpiColumns } from '@/components/atomic/organisms/StatPivotTable'
import { BranchenPreview } from '@/components/atomic/molecules/BranchenPreview'

// Extracted Molecules
import { ProductInfoSidebar } from '@/components/atomic/molecules/ProductInfoSidebar'
import { ProductSetsCard } from '@/components/atomic/molecules/ProductSetsCard'
import { ProductPurchasePricesCard } from '@/components/atomic/molecules/ProductPurchasePricesCard'
import { ProductSellPricesCard } from '@/components/atomic/molecules/ProductSellPricesCard'

// Extracted Organisms
import { ProductStockCard } from '@/components/atomic/organisms/ProductStockCard'
import { ProductOrdersCard } from '@/components/atomic/organisms/ProductOrdersCard'
import { ProductSetBacklogCard } from '@/components/atomic/organisms/ProductSetBacklogCard'
import { ProductPriceCalculation } from '@/components/atomic/organisms/ProductPriceCalculation'
import { VerpackungseinheitenCard } from '@/components/atomic/organisms/VerpackungseinheitenCard'

// Types
import type { YearlyProductSellStatistic } from '@/api/dtos/yearyProductSellStatistic'
import type { ProductDetailsDto } from '@/api/dtos/productDetailsDto'
import type { BrancheStatisticDto } from '@/api/dtos/brancheStatisticDto'
import type { ProductSellDetailsDto } from '@/api/dtos/productSellDetailsDto'
import type { ProductStockDto } from '@/api/dtos/productStockDto'
import type { OrderItemGroupDto, OrderItemDto } from '@/api/dtos/orderItemDto'
import type { SetItemDto } from '@/api/dtos/setItemDto'
import type { PriceFindingDto } from '@/api/dtos/priceFindingDto'
import type { ProductPriceListDto } from '@/api/dtos/productPriceListDto'
import type { CustomerPriceDto } from '@/api/dtos/customerPriceDto'
import type { CompanyGroupDto } from '@/api/dtos/companyGroupDto'
import { EntityStatus, type KlinkhammerPackaging } from '@/api/dtos/klinkhammerPackaging'
import type { ArticleChangeDetailDto } from '@/api/dtos/articleChangeDetailDto'
import type { SetItemGridDto } from '@/api/dtos/gridDtos/setItemGridDto'

// ============================================
// Types
// ============================================

// Download type (re-exported for backwards compatibility)
export interface DownloadItem {
  type: string
  url: string
}

// Sub-component data types (for presentational pattern)
export interface CalcRowData {
  priceFindingData?: PriceFindingDto | null
  packagingSize?: KlinkhammerPackaging[] | null
  prices?: ProductPriceListDto[] | null
  isLoadingPrices?: boolean
  customerPrice?: CustomerPriceDto | null
  canEditPackaging?: boolean
  onUpdatePackaging?: (data: { id: string; status: EntityStatus }) => void
}

export interface SellCardData {
  prices?: ProductPriceListDto[] | null
  isLoadingPrices?: boolean
  customerPrice?: CustomerPriceDto | null
  isLoadingCustomerPrice?: boolean
  customerGroup?: CompanyGroupDto | null
}

export interface StockCardData {
  stockData?: ProductStockDto[] | null
  isLoadingStock?: boolean
  fullInventoryData?: ProductStockDto[] | null
  isLoadingFullInventory?: boolean
  stockStatistics?: YearlyProductSellStatistic[] | null
  onInventoryModalOpen?: () => void
}

export interface OrdersCardData {
  openOrders?: OrderItemGroupDto[] | null
  isLoadingOpenOrders?: boolean
  lastOrder?: OrderItemDto | null
  isLoadingLastOrder?: boolean
  orderHistory?: OrderItemGroupDto[] | null
  isLoadingOrderHistory?: boolean
  onOrderHistoryModalOpen?: () => void
}

export interface SetBacklogCardData {
  setBacklogs?: SetItemGridDto[]
  isLoadingSetBacklogs?: boolean
}

export interface ProductInfoContentProps {
  product: ProductDetailsDto
  sellData: ProductSellDetailsDto | undefined
  isLoadingSellData?: boolean
  statistics: YearlyProductSellStatistic[] | undefined
  isLoadingStatistics?: boolean
  customerId?: string
  useFamily: boolean
  onUseFamilyChange: (value: boolean) => void
  useVariant?: boolean
  onUseVariantChange?: (value: boolean) => void
  canSeeOriginPrice?: boolean
  /** Whether restricted mode (Kundenmodus) is active - hides sensitive financial data */
  isRestrictedMode?: boolean
  // Sub-component data (passed from page for presentational pattern)
  calcRowData?: CalcRowData
  sellCardData?: SellCardData
  stockCardData?: StockCardData
  ordersCardData?: OrdersCardData
  setBacklogCardData?: SetBacklogCardData
  // Downloads and Sets data
  downloads?: DownloadItem[] | null
  isLoadingDownloads?: boolean
  sets?: SetItemDto[] | null
  isLoadingSets?: boolean
  // Article change details (for Einkaufskarte)
  articleChangeDetails?: ArticleChangeDetailDto | null
  isLoadingArticleChangeDetails?: boolean
  // Branche statistics data
  brancheStatistics?: BrancheStatisticDto[] | null
  isLoadingBrancheStatistics?: boolean
  /**
   * Full hero section slot (shown inside card wrapper).
   * Use for Info tab to display the complete EntityDetailHeader with large image,
   * AB1/AB2 badges, status badges, and all info chips.
   *
   * NOTE: This is NOT the small SmartGridEntityHeader (48px thumbnail) used by grid tabs.
   * This is the FULL hero section moved inside the card.
   *
   * Displayed on: Desktop (xl+) only
   */
  heroSection?: React.ReactNode
  /**
   * Compact hero section slot (shown inside card wrapper on mobile).
   * Similar to SmartGridEntityHeader - 48px image, title, badges, actions.
   *
   * Displayed on: Mobile (<xl) only
   */
  compactHeroSection?: React.ReactNode
}

const PRODUCT_INFO_SIDEBAR_KEY = 'isProductInfoSidebarOpen'

// ============================================
// CollapsibleTagRow — single-line with +N overflow badge
// ============================================

function CollapsibleTagRow({ tags, className }: { tags: string[]; className?: string }) {
  const rowRef = useRef<HTMLDivElement>(null)
  const [expanded, setExpanded] = useState(false)
  const [visibleCount, setVisibleCount] = useState(tags.length)
  const measuredRef = useRef(false)

  const measure = useCallback(() => {
    const row = rowRef.current
    if (!row || expanded) return
    // Temporarily show all children to measure
    const children = Array.from(row.children) as HTMLElement[]
    // The last child might be the +N badge or expand button, skip measurement items
    const tagChildren = children.filter((c) => c.dataset.tag === 'true')
    if (tagChildren.length === 0) return

    const rowTop = tagChildren[0].offsetTop
    let count = 0
    for (const child of tagChildren) {
      if (child.offsetTop > rowTop) break
      count++
    }
    setVisibleCount(count > 0 ? count : 1)
    measuredRef.current = true
  }, [expanded])

  useLayoutEffect(() => {
    measure()

    const row = rowRef.current
    if (!row) return
    const ro = new ResizeObserver(() => {
      if (!expanded) {
        // Reset to show all for re-measurement
        setVisibleCount(tags.length)
        // Schedule re-measurement after render
        requestAnimationFrame(measure)
      }
    })
    ro.observe(row)
    return () => ro.disconnect()
  }, [tags.length, measure, expanded])

  const overflowCount = tags.length - visibleCount
  const displayTags = expanded ? tags : tags.slice(0, visibleCount)

  return (
    <div className={cn('flex items-center gap-1', className)}>
      <div ref={rowRef} className={cn('flex flex-wrap items-center gap-1', !expanded && 'flex-nowrap overflow-hidden max-h-[22px]')}>
        {(expanded ? tags : tags).map((tag, index) => (
          <Badge
            key={`${tag}-${index}`}
            variant='secondary'
            className={cn('px-1.5 py-0 text-[10px] shrink-0 whitespace-nowrap', !expanded && index >= visibleCount && 'invisible absolute')}
            data-tag='true'
          >
            {tag}
          </Badge>
        ))}
      </div>
      {!expanded && overflowCount > 0 && (
        <Badge
          variant='outline'
          className='px-1.5 py-0 text-[10px] shrink-0 cursor-pointer hover:bg-muted whitespace-nowrap'
          onClick={() => setExpanded(true)}
        >
          +{overflowCount}
        </Badge>
      )}
      {!expanded && overflowCount > 0 && (
        <button
          type='button'
          onClick={() => setExpanded(true)}
          className='shrink-0 text-muted-foreground hover:text-foreground transition-colors'
          aria-label='Alle Schlagworte anzeigen'
        >
          <ChevronDown className='h-3.5 w-3.5' />
        </button>
      )}
      {expanded && (
        <button
          type='button'
          onClick={() => setExpanded(false)}
          className='shrink-0 text-muted-foreground hover:text-foreground transition-colors self-start mt-0.5'
          aria-label='Schlagworte einklappen'
        >
          <ChevronUp className='h-3.5 w-3.5' />
        </button>
      )}
    </div>
  )
}

// ============================================
// Main Component (Pure Composition)
// ============================================

/**
 * ProductInfoContent - Product detail information layout
 *
 * This is a template component that composes molecules and organisms.
 * All sub-components are extracted to their respective atomic folders.
 *
 * Layout:
 * - Left column (xl+): Description, Specifications, Technical data, Categories
 * - Right column: Price cards, Stock, Orders, Statistics, Sets
 */
export function ProductInfoContent({
  product,
  sellData,
  isLoadingSellData = false,
  statistics,
  isLoadingStatistics = false,
  customerId,
  useFamily,
  onUseFamilyChange,
  useVariant = false,
  onUseVariantChange,
  canSeeOriginPrice = false,
  isRestrictedMode = false,
  // Sub-component data (presentational pattern)
  calcRowData,
  sellCardData,
  stockCardData,
  ordersCardData,
  setBacklogCardData,
  downloads,
  isLoadingDownloads,
  sets,
  isLoadingSets,
  articleChangeDetails,
  isLoadingArticleChangeDetails,
  brancheStatistics,
  isLoadingBrancheStatistics,
  heroSection,
  compactHeroSection
}: ProductInfoContentProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true
    const stored = localStorage.getItem(PRODUCT_INFO_SIDEBAR_KEY)
    return stored !== null ? stored === 'true' : true
  })

  const handleToggleSidebar = () => {
    const next = !isSidebarOpen
    localStorage.setItem(PRODUCT_INFO_SIDEBAR_KEY, String(next))
    setIsSidebarOpen(next)
  }

  // Compute search tags once - only render section if there are actual tags
  const searchTags = useMemo(() => {
    if (!product.searchTerms || product.searchTerms.length === 0) return []
    return product.searchTerms.flatMap((term) =>
      (term.value ?? '')
        .split(/[,;]|\sund\s/i)
        .map((t) => t.trim())
        .filter(Boolean)
    )
  }, [product.searchTerms])

  return (
    <div className='h-full flex flex-col rounded-lg border bg-card overflow-hidden'>
      {/* Full Hero Section (large image, AB1/AB2 badges, status, all info chips) */}
      {/* Desktop only */}
      {heroSection && <div className='hidden xl:block'>{heroSection}</div>}

      {/* Compact Hero Section (48px image, title, badges, actions) */}
      {/* Mobile only (<xl) */}
      {compactHeroSection && <div className='block xl:hidden'>{compactHeroSection}</div>}

      {/* Content */}
      <div className='flex-1 flex flex-col gap-3 overflow-hidden px-3 pt-3 pb-2 bg-muted/30'>
        {/* Columns Container */}
        <div className='flex flex-row gap-3 flex-1 min-h-0 overflow-hidden'>
          {/* ============================================ */}
          {/* Left Column - Product Info */}
          {/* ============================================ */}
          {isSidebarOpen ? (
            /* Expanded Sidebar */
            <div className='hidden xl:flex xl:flex-col w-[400px] min-w-[400px] flex-shrink-0 overflow-y-auto scrollbar-hide'>
              <ProductInfoSidebar
                product={product}
                downloads={downloads}
                isLoadingDownloads={isLoadingDownloads}
                collapseAction={
                  <Button
                    variant='ghost'
                    size='icon'
                    onClick={handleToggleSidebar}
                    className='h-6 w-6 text-muted-foreground hover:text-foreground'
                    aria-label='Produktinfo einklappen'
                  >
                    <ChevronLeft className='h-4 w-4' />
                  </Button>
                }
              />
            </div>
          ) : (
            /* Collapsed Sidebar - vertical card labels */
            <div className='hidden xl:flex xl:flex-col gap-1 flex-shrink-0'>
              {['Beschreibung', 'Merkmale', 'Techn. Daten'].map((label, index) => (
                <button
                  key={label}
                  onClick={handleToggleSidebar}
                  className='relative rounded-lg border bg-card px-1 py-2 flex items-center justify-center cursor-pointer hover:bg-muted/50 transition-colors flex-1 min-h-0'
                >
                  {index === 0 && (
                    <ChevronRight className='h-4 w-4 text-muted-foreground absolute top-1 right-0.5' />
                  )}
                  <span className='text-xs font-medium text-muted-foreground whitespace-nowrap [writing-mode:vertical-lr] rotate-180'>
                    {label}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* ============================================ */}
          {/* Right Column - Cards & Statistics */}
          {/* ============================================ */}
          <div className='flex-1 flex flex-col gap-3 min-w-0 overflow-y-auto scrollbar-hide'>
            {/* Loading State - Show Spinner */}
            {isLoadingSellData || !sellData ? (
              <div className='flex-shrink-0'>
                <div className='flex items-center justify-center h-32'>
                  <SpiralSpinner size='lg' />
                </div>
              </div>
            ) : (
              /* Scrollable Cards Section - max 40% of container height */
              <div className='flex-shrink-0'>
                <div className='flex flex-wrap gap-3 items-stretch'>
                  {/* Kunde-Karte ZUERST wenn Kunde vorhanden */}
                  {customerId && (
                    <ProductSellPricesCard
                      sellData={sellData}
                      prices={sellCardData?.prices}
                      isLoading={sellCardData?.isLoadingPrices}
                      customerPrice={sellCardData?.customerPrice}
                      isLoadingPrice={sellCardData?.isLoadingCustomerPrice}
                      customerGroup={sellCardData?.customerGroup}
                      renderAsFlexItems
                      isRestrictedMode={isRestrictedMode}
                    />
                  )}

                  {/* 1. Verkauf + 2. Kalkulation (Preis + ROA) */}
                  {sellData?.costPrice && (
                    <ProductPriceCalculation
                      sellData={sellData}
                      product={product}
                      customerId={customerId}
                      priceFindingData={calcRowData?.priceFindingData}
                      prices={calcRowData?.prices}
                      isPricesLoading={calcRowData?.isLoadingPrices}
                      customerPrice={calcRowData?.customerPrice}
                      renderAsFlexItems
                      isRestrictedMode={isRestrictedMode}
                    />
                  )}

                  {/* 3. Verpackungseinheiten */}
                  {calcRowData?.packagingSize && calcRowData.packagingSize.length > 0 && (
                    <div className='flex-[2] min-w-[480px]'>
                      <VerpackungseinheitenCard
                        packagingSize={calcRowData.packagingSize}
                        canEditPackaging={calcRowData.canEditPackaging}
                        onUpdatePackaging={calcRowData.onUpdatePackaging}
                      />
                    </div>
                  )}

                  {/* 4. Kundenpreise - nur wenn KEIN Kunde (sonst schon oben gerendert) */}
                  {!customerId && (
                    <ProductSellPricesCard
                      sellData={sellData}
                      prices={sellCardData?.prices}
                      isLoading={sellCardData?.isLoadingPrices}
                      customerPrice={sellCardData?.customerPrice}
                      isLoadingPrice={sellCardData?.isLoadingCustomerPrice}
                      customerGroup={sellCardData?.customerGroup}
                      renderAsFlexItems
                      isRestrictedMode={isRestrictedMode}
                    />
                  )}

                  {/* 5. Einkaufspreise */}
                  {canSeeOriginPrice && !isRestrictedMode && (
                    <div className='flex-1 min-w-[280px]'>
                      <ProductPurchasePricesCard
                        sellData={sellData}
                        articleChangeDetails={articleChangeDetails}
                        isLoadingArticleChangeDetails={isLoadingArticleChangeDetails}
                      />
                    </div>
                  )}

                  {/* 6. Lagerbestand */}
                  <div className='flex-1 min-w-[280px]'>
                    <ProductStockCard
                      productId={product.id}
                      creationDate={product.creationDate}
                      stockData={stockCardData?.stockData}
                      isLoading={stockCardData?.isLoadingStock}
                      fullInventoryData={stockCardData?.fullInventoryData}
                      isLoadingFullInventory={stockCardData?.isLoadingFullInventory}
                      statistics={stockCardData?.stockStatistics}
                      onInventoryModalOpen={stockCardData?.onInventoryModalOpen}
                    />
                  </div>

                  {/* 7. Letzte Bestellungen + 8. Offene Bestellungen */}
                  <ProductOrdersCard
                    productId={product.id}
                    openOrders={ordersCardData?.openOrders}
                    isLoading={ordersCardData?.isLoadingOpenOrders}
                    lastOrder={ordersCardData?.lastOrder}
                    isLastOrderLoading={ordersCardData?.isLoadingLastOrder}
                    orderHistory={ordersCardData?.orderHistory}
                    isLoadingHistory={ordersCardData?.isLoadingOrderHistory}
                    onOrderHistoryModalOpen={ordersCardData?.onOrderHistoryModalOpen}
                    renderAsFlexItems
                  />

                  {/* 9. Satz-Rückstände */}
                  {setBacklogCardData?.setBacklogs && setBacklogCardData.setBacklogs.length > 0 && (
                    <ProductSetBacklogCard
                      backlogs={setBacklogCardData.setBacklogs}
                      isLoading={setBacklogCardData.isLoadingSetBacklogs}
                      renderAsFlexItems
                    />
                  )}
                </div>
              </div>
            )}

            {/* StatPivotTable - Always visible, takes remaining space */}
            <div className='flex-shrink-0'>
              {isLoadingStatistics ? (
                <div className='flex items-center justify-center h-64'>
                  <SpiralSpinner size='lg' />
                </div>
              ) : (
                <StatPivotTable<YearlyProductSellStatistic>
                  data={statistics}
                  kpiColumns={productKpiColumns}
                  entityType='product'
                  entityId={product.id}
                  customerId={customerId}
                  creationDate={product.creationDate}
                  showFamilyToggle
                  useFamily={useFamily}
                  onUseFamilyChange={onUseFamilyChange}
                  showVariantToggle={!!product.hasVariations}
                  useVariant={useVariant}
                  onUseVariantChange={onUseVariantChange}
                  brancheStatistics={brancheStatistics}
                  isLoadingBrancheStatistics={isLoadingBrancheStatistics}
                  costPrice={sellData?.costPrice}
                  isRestrictedMode={isRestrictedMode}
                />
              )}
            </div>

            {/* Branchenverteilung - Top 5 Preview */}
            {(brancheStatistics && brancheStatistics.length > 0) || isLoadingBrancheStatistics ? (
              <div className='flex-shrink-0'>
                <BranchenPreview
                  data={brancheStatistics}
                  loading={isLoadingBrancheStatistics}
                  maxItems={5}
                  costPrice={isRestrictedMode ? null : sellData?.costPrice}
                />
              </div>
            ) : null}

            {/* Sätze (wenn Produkt Teil eines Satzes) */}
            {sets && sets.length > 0 && (
              <div className='flex-shrink-0'>
                <ProductSetsCard sets={sets} isLoading={isLoadingSets} />
              </div>
            )}

            {/* Schlagworte - nur auf kleinen Screens (scrollt mit) */}
            {searchTags.length > 0 && (
              <CollapsibleTagRow tags={searchTags} className='xl:hidden' />
            )}
          </div>
        </div>

        {/* Schlagworte - nur auf großen Screens (unter beiden Spalten) */}
        {searchTags.length > 0 && (
          <CollapsibleTagRow tags={searchTags} className='hidden xl:flex' />
        )}
      </div>
    </div>
  )
}

ProductInfoContent.displayName = 'ProductInfoContent'
