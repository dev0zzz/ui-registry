'use client'

import * as React from 'react'
import Link from 'next/link'
import { Archive, Info, ListOrdered } from 'lucide-react'
import { InfoCard } from '@/components/atomic/molecules/InfoCard'
import { Button } from '@/components/atomic/atoms/Button'
import { SpiralSpinner } from '@/components/atomic/atoms/SpiralSpinner'
import { TooltipStatItem } from '@/components/atomic/atoms/TooltipStatItem'
import {
  TooltipRoot as Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from '@/components/atomic/atoms/Tooltip'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/atomic/atoms/Dialog'
import { InventoryTable } from '@/components/atomic/organisms/InventoryTable'
import type { ProductStockDto } from '@/api/dtos/productStockDto'
import type { YearlyProductSellStatistic } from '@/api/dtos/yearyProductSellStatistic'

// ============================================
// Helpers
// ============================================

/**
 * Calculates the rolling 18-month average from monthly statistics.
 * Uses the last 18 months of data (up to and including current month).
 * Returns 0 if no data is available.
 */
function calculateRolling18MonthAverage(statistics: YearlyProductSellStatistic[] | null | undefined): number {
  if (!statistics || statistics.length === 0) return 0

  const now = new Date()
  const currentYear = now.getFullYear()
  const currentMonth = now.getMonth() + 1 // 1-12

  // Build a map of calendar year-month -> quantity for quick lookup
  // Note: API data uses calendar years directly (the UI transforms for "Gleitend" display)
  const monthlyData = new Map<string, number>()

  for (const yearStat of statistics) {
    const year = parseInt(yearStat.year, 10)
    if (isNaN(year)) continue

    for (const monthStat of yearStat.monthlyStatistics || []) {
      const month = parseInt(monthStat.month, 10)
      // Skip invalid months and month 0 (yearly total, not actual month)
      if (isNaN(month) || month === 0) continue

      const key = `${year}-${month}`
      monthlyData.set(key, monthStat.quantity || 0)
    }
  }

  // Calculate the last 18 calendar months (including current month)
  // and sum up the quantities (0 if no data for that month)
  let totalQuantity = 0

  for (let i = 0; i < 18; i++) {
    // Calculate the target month (going backwards from current)
    let targetMonth = currentMonth - i
    let targetYear = currentYear

    while (targetMonth <= 0) {
      targetMonth += 12
      targetYear -= 1
    }

    const key = `${targetYear}-${targetMonth}`
    totalQuantity += monthlyData.get(key) || 0
  }

  // Average over 18 calendar months (months without sales count as 0)
  return totalQuantity / 18
}

// ============================================
// Types
// ============================================

export interface ProductStockCardProps {
  /** Product ID for external links */
  productId: string
  /** Product creation date for storage duration calculation */
  creationDate?: string | null
  /** Stock data per location */
  stockData?: ProductStockDto[] | null
  /** Whether stock data is loading */
  isLoading?: boolean
  /** Full inventory data for modal */
  fullInventoryData?: ProductStockDto[] | null
  /** Whether full inventory is loading */
  isLoadingFullInventory?: boolean
  /** Statistics for storage duration calculation */
  statistics?: YearlyProductSellStatistic[] | null
  /** Callback when inventory modal opens (for lazy loading) */
  onInventoryModalOpen?: () => void
}

// ============================================
// Constants
// ============================================

const stockInfoTexts: Record<string, string> = {
  Verfügbar: 'Der, zum Verkauf verfügbare, Lagerstand für das jeweilige Lager ( LC | HL | WL ).',
  Rückstand: 'Ein Bedarf durch Kunden, der den derzeit verfügbaren Lagerbestand überschreitet.',
  Bedarf: 'Die Gesamtmenge aller offenen Kundenaufträge.',
  Bestellt: 'Die Gesamtsumme aller offenen Bestellpositionen.',
  Bestand: 'Der Gesamtbestand des Artikels, unabhängig von laufenden Kundenbestellungen.',
  Zugeteilt: 'Die Gesamtmenge aller, in Bearbeitung befindlichen, Kundenaufträge.',
  Lagerdauer:
    'Berechnete Lagerdauer in Monaten: Lagerbestand / Ø Monatsverkauf (letzte 18 Monate). Grün (<6M), Orange (6-18M), Rot (>18M).'
}

// Color classes for modal content (TooltipStatItem handles card content)
const colorClasses: Record<string, string> = {
  success: 'text-success',
  warning: 'text-warning',
  destructive: 'text-destructive',
  primary: 'text-primary',
  default: ''
}

// ============================================
// Component
// ============================================

/**
 * ProductStockCard - Unified stock/inventory display card
 *
 * Shows all stock data in one card with modal for details.
 * Features:
 * - Available, count, ordered, needed, backlog, allocated
 * - Storage duration calculation with color coding
 * - Clickable to open inventory modal
 * - External link to backlog page
 *
 * @example
 * ```tsx
 * <ProductStockCard
 *   productId="1234567"
 *   stockData={stockData}
 *   statistics={statistics}
 *   onInventoryModalOpen={() => fetchFullInventory()}
 * />
 * ```
 */
export function ProductStockCard({
  productId,
  creationDate,
  stockData,
  isLoading = false,
  fullInventoryData,
  isLoadingFullInventory = false,
  statistics,
  onInventoryModalOpen
}: ProductStockCardProps) {
  const [isInventoryModalOpen, setIsInventoryModalOpen] = React.useState(false)

  // Notify parent when modal opens (for lazy loading data)
  const handleOpenInventoryModal = () => {
    setIsInventoryModalOpen(true)
    onInventoryModalOpen?.()
  }

  // Calculate totals
  const totals = React.useMemo(() => {
    if (!stockData || stockData.length === 0) return null
    return {
      available: stockData.reduce((sum, item) => sum + (item.available || 0), 0),
      neededButNotOnStock: stockData.reduce((sum, item) => sum + (item.neededButNotOnStock || 0), 0),
      count: stockData.reduce((sum, item) => sum + (item.count || 0), 0),
      ordered: stockData.reduce((sum, item) => sum + (item.ordered || 0), 0),
      needed: stockData.reduce((sum, item) => sum + (item.needed || 0), 0),
      processed: stockData.reduce((sum, item) => sum + (item.processed || 0), 0)
    }
  }, [stockData])

  // Per-location available breakdown for footer (LC + HL only)
  const locationAvailable = React.useMemo(() => {
    if (!stockData || stockData.length <= 1) return null
    const relevant = stockData
      .filter((item) => (item.location === 'LC' || item.location === 'HL') && item.available != null)
      .map((item) => ({ location: item.location!, available: item.available || 0 }))
    return relevant.length > 1 ? relevant : null
  }, [stockData])

  // Capture current time outside useMemo to avoid impure Date.now() call during render
  const [nowTimestamp] = React.useState(() => Date.now())

  // Calculate storage duration using rolling 18-month average
  const storageDuration = React.useMemo(() => {
    if (!totals) return null

    // New article check (<6 months old)
    if (creationDate) {
      const articleAgeInMonths = (nowTimestamp - new Date(creationDate).getTime()) / (1000 * 60 * 60 * 24 * 30)
      if (articleAgeInMonths < 6) return { value: 'NEU', color: 'default' as const }
    }

    // Calculate rolling 18-month average from monthly statistics
    const monthlyAverage = calculateRolling18MonthAverage(statistics)

    if (monthlyAverage === 0 && totals.count > 0) return { value: '∞', color: 'destructive' as const }
    if (monthlyAverage === 0) return null

    const duration = totals.count / monthlyAverage
    if (!isFinite(duration)) return { value: '∞', color: 'destructive' as const }

    const color: 'success' | 'warning' | 'destructive' | 'default' =
      duration < 6 ? 'success' : duration <= 18 ? 'warning' : 'destructive'

    return { value: String(Math.round(duration)), color }
  }, [totals, statistics, creationDate, nowTimestamp])

  // Loading spinner
  if (isLoading) {
    return (
      <div className='h-full'>
        <InfoCard header='Lager' headerStyle='transparent' className='h-full'>
          <div className='flex items-center justify-center h-16'>
            <SpiralSpinner size='lg' />
          </div>
        </InfoCard>
      </div>
    )
  }

  if (!totals) return null

  type StockColor = 'success' | 'warning' | 'destructive' | 'primary' | 'default'

  // Build main stock items (shown in card content): Verfügbar, Rückstand, Bestellt, Lagerdauer
  const mainItemsRaw = [
    {
      key: 'Verfügbar',
      label: 'Verfügbar',
      value: totals.available as number | string,
      color: (totals.available > 0 ? 'success' : 'destructive') as StockColor
    },
    {
      key: 'Rückstand',
      label: 'Rückstand',
      value: totals.neededButNotOnStock as number | string,
      color: (totals.neededButNotOnStock > 0 ? 'warning' : 'default') as StockColor,
      hideIfZero: true,
      href: totals.neededButNotOnStock > 0 ? `/backlogs?activeTab=positionen&f_artNr=${productId}` : undefined
    },
    {
      key: 'Bestellt',
      label: 'Bestellt',
      value: totals.ordered as number | string,
      color: (totals.ordered > 0 ? 'primary' : 'default') as StockColor,
      hideIfZero: true
    }
  ]

  const mainItems = mainItemsRaw.filter(
    (item) => !item.hideIfZero || (typeof item.value === 'number' && item.value > 0)
  )

  // Add storage duration to main items if applicable
  if (storageDuration && totals.count > 0) {
    mainItems.push({
      key: 'Lagerdauer',
      label: 'Lagerdauer',
      value:
        storageDuration.value === '∞' ? '∞' : storageDuration.value === 'NEU' ? 'NEU' : `${storageDuration.value}M`,
      color: storageDuration.color
    })
  }

  // Build footer items: Bestand, Bedarf, Zugeteilt
  const footerItemsRaw = [
    { key: 'Bestand', value: totals.count },
    { key: 'Bedarf', value: totals.needed, hideIfZero: true },
    { key: 'Zugeteilt', value: totals.processed, hideIfZero: true }
  ]
  const footerItems = footerItemsRaw.filter((item) => !item.hideIfZero || item.value > 0)

  return (
    <>
      {/* Unified Lager Card */}
      <div className='h-full'>
        <InfoCard
          header='Lager'
          headerStyle='transparent'
          headerAction={
            <Button variant='ghost' size='icon' className='h-5 w-5' onClick={handleOpenInventoryModal}>
              <Archive className='h-3 w-3 text-primary' />
            </Button>
          }
          className='h-full'
          footer={
            footerItems.length > 0 ? (
              <div className='flex flex-wrap items-center gap-x-3 gap-y-1'>
                {footerItems.map((item) => (
                  <span key={item.key} className='text-xs'>
                    {item.key}: <span className='font-semibold'>{item.value.toLocaleString('de-DE')}</span>
                  </span>
                ))}
                {locationAvailable && locationAvailable.length > 1 && (
                  <>
                    <span className='text-xs text-muted-foreground/50'>|</span>
                    {locationAvailable.map((loc) => (
                      <span key={loc.location} className='text-xs'>
                        {loc.location}: <span className='font-semibold'>{loc.available.toLocaleString('de-DE')}</span>
                      </span>
                    ))}
                  </>
                )}
              </div>
            ) : undefined
          }
        >
          <div className='flex justify-between h-full'>
            {mainItems.map((item) => {
              const displayValue = typeof item.value === 'number' ? item.value.toLocaleString('de-DE') : item.value
              const linkedValue = item.href ? (
                <Link href={item.href} prefetch={false} className='hover:underline'>
                  {displayValue}
                </Link>
              ) : (
                displayValue
              )
              return (
                <TooltipStatItem
                  key={item.key}
                  value={linkedValue}
                  label={item.label}
                  color={item.color}
                  tooltip={
                    <div>
                      <p className='text-xs font-semibold'>{item.key}</p>
                      <p className='text-xs'>{stockInfoTexts[item.key]}</p>
                    </div>
                  }
                />
              )
            })}
          </div>
        </InfoCard>
      </div>

      {/* Inventory Modal */}
      <Dialog open={isInventoryModalOpen} onOpenChange={setIsInventoryModalOpen}>
        <DialogContent className='max-w-3xl max-h-[80vh] overflow-y-auto'>
          <DialogHeader>
            <DialogTitle>Lagerübersicht</DialogTitle>
          </DialogHeader>

          {/* Summary Grid */}
          <div className='grid grid-cols-3 md:grid-cols-6 gap-4 mb-4 p-4 bg-muted/50 rounded-lg'>
            {[
              { label: 'Verfügbar', value: totals.available, color: totals.available > 0 ? 'success' : 'destructive' },
              { label: 'Bestand', value: totals.count, color: 'default' },
              { label: 'Bestellt', value: totals.ordered, color: totals.ordered > 0 ? 'primary' : 'default' },
              { label: 'Bedarf', value: totals.needed, color: 'default' },
              {
                label: 'Rückstand',
                value: Math.max(0, totals.neededButNotOnStock),
                color: totals.neededButNotOnStock > 0 ? 'warning' : 'default'
              },
              { label: 'Zugeteilt', value: totals.processed, color: 'default' }
            ].map((item) => (
              <div key={item.label} className='flex flex-col'>
                <span className={`text-data-lg ${colorClasses[item.color]}`}>{item.value.toLocaleString('de-DE')}</span>
                <span className='text-xs text-muted-foreground'>{item.label}</span>
              </div>
            ))}
          </div>

          {/* Storage duration info */}
          {storageDuration && totals.count > 0 && (
            <div className='flex items-center gap-2 mb-4 text-sm'>
              <span className='text-muted-foreground'>Lagerdauer:</span>
              <span className={`font-semibold ${colorClasses[storageDuration.color]}`}>
                {storageDuration.value === '∞'
                  ? '∞'
                  : storageDuration.value === 'NEU'
                    ? 'NEU (< 6 Monate)'
                    : `${storageDuration.value} Monate`}
              </span>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className='h-4 w-4 text-muted-foreground cursor-help' />
                  </TooltipTrigger>
                  <TooltipContent className='max-w-xs'>
                    <p className='text-xs'>{stockInfoTexts['Lagerdauer']}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          )}

          {/* Backlog link */}
          {totals.neededButNotOnStock > 0 && (
            <Link
              href={`/backlogs?activeTab=positionen&f_artNr=${productId}`}
              className='inline-flex items-center gap-1 text-sm text-warning hover:underline mb-4'
            >
              <ListOrdered className='h-4 w-4' />
              Rückstände anzeigen ({totals.neededButNotOnStock} Stk)
            </Link>
          )}

          {/* Detailed Inventory Table */}
          <div className='border-t pt-4'>
            <h4 className='font-semibold mb-2'>Lagerbestände nach Standort</h4>
            <p className='text-xs text-muted-foreground mb-4'>
              <span className='font-semibold'>Verfügbar:</span> {stockInfoTexts['Verfügbar']}
            </p>
            <InventoryTable
              productId={productId}
              data={fullInventoryData ?? undefined}
              isLoading={isLoadingFullInventory}
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

ProductStockCard.displayName = 'ProductStockCard'
