'use client'

import * as React from 'react'
import { useMemo } from 'react'
import { cn } from '@/lib/utils'
import { InfoCard, type InfoCardProps } from '@/components/atomic/molecules/InfoCard'

// ============================================
// Types
// ============================================

/**
 * Sales statistics data structure from API
 */
export interface SalesStatistics {
  /** Number of contracts/orders */
  contractsCount?: number
  /** Number of webshop orders */
  webshopCount?: number
  /** Total quantity sold */
  quantitySum?: number
  /** Total revenue */
  incomeSum?: number
  /** Gross profit */
  grossProfit?: number
  /** Number of unique customers */
  customerCount?: number
  /** ROA margin percentage */
  margin?: number
  /** Number of ADM who sold */
  admCount?: number
  /** Total number of ADM */
  admCountAll?: number
}

export interface SalesStatisticsBarProps {
  /** Sales statistics data */
  data: SalesStatistics | undefined
  /** Loading state */
  isLoading: boolean
  /** Layout mode: inline (horizontal) or vertical (for mobile drawer) */
  layout?: 'inline' | 'vertical'
  /** Show customer count (default: true, set false for Customer detail view) */
  showCustomerCount?: boolean
  /** Additional CSS classes */
  className?: string
  /** Whether restricted mode (Kundenmodus) is active - hides BGW and ROA cards */
  isRestrictedMode?: boolean
}

/** Statistics card configuration */
interface StatCard {
  id: string
  header: string
  getValue: (data: SalesStatistics | undefined) => string | undefined
  suffix?: string
  accentBorder?: InfoCardProps['accentBorder']
}

// ============================================
// Configuration
// ============================================

/** Statistics cards configuration - single source of truth */
const STAT_CARDS: StatCard[] = [
  {
    id: 'contracts',
    header: 'Aufträge',
    getValue: (d) => d?.contractsCount?.toLocaleString('de-DE'),
    accentBorder: 'primary'
  },
  {
    id: 'webshop',
    header: 'Webaufträge',
    getValue: (d) => d?.webshopCount?.toLocaleString('de-DE')
  },
  {
    id: 'quantity',
    header: 'Menge',
    getValue: (d) => d?.quantitySum?.toLocaleString('de-DE')
  },
  {
    id: 'revenue',
    header: 'Umsatz',
    getValue: (d) => d?.incomeSum?.toLocaleString('de-DE', { maximumFractionDigits: 0 }),
    suffix: '€'
  },
  {
    id: 'profit',
    header: 'BGW',
    getValue: (d) => d?.grossProfit?.toLocaleString('de-DE', { maximumFractionDigits: 0 }),
    suffix: '€',
    accentBorder: 'success'
  },
  {
    id: 'customers',
    header: 'Kundenanzahl',
    getValue: (d) => d?.customerCount?.toLocaleString('de-DE')
  },
  {
    id: 'roa',
    header: 'ROA',
    getValue: (d) => d?.margin?.toLocaleString('de-DE', { maximumFractionDigits: 0 }),
    suffix: '%',
    accentBorder: 'warning'
  },
  {
    id: 'adm',
    header: 'Verkauf ADM / Gesamt',
    getValue: (d) => `${d?.admCount ?? '-'} / ${d?.admCountAll ?? '-'}`
  }
]

// ============================================
// Component
// ============================================

/**
 * SalesStatisticsBar - Statistics display organism for Sales grids
 *
 * Displays key sales metrics (contracts, revenue, profit, ROA, etc.).
 * Use layout="inline" for horizontal strip in DataGrid summaryContent,
 * or layout="vertical" for mobile drawer.
 *
 * This is a pure presentation component - data fetching should happen
 * in the Page component and be passed as props.
 *
 * @example
 * ```tsx
 * // In DataGrid summaryContent (inline)
 * <DataGrid
 *   summaryContent={
 *     <SalesStatisticsBar data={stats} isLoading={loading} layout="inline" />
 *   }
 * />
 *
 * // In mobile drawer (vertical)
 * <SalesStatisticsBar data={stats} isLoading={loading} layout="vertical" />
 *
 * // On customer detail page (hide customer count since it's always 1)
 * <SalesStatisticsBar
 *   data={stats}
 *   isLoading={loading}
 *   showCustomerCount={false}
 * />
 * ```
 */
export function SalesStatisticsBar({
  data,
  isLoading,
  layout = 'inline',
  showCustomerCount = true,
  className,
  isRestrictedMode = false
}: SalesStatisticsBarProps): React.JSX.Element {
  const isInline = layout === 'inline'

  // Filter cards based on props
  const visibleCards = useMemo(() => {
    return STAT_CARDS.filter((card) => {
      if (card.id === 'customers' && !showCustomerCount) {
        return false
      }
      if ((card.id === 'profit' || card.id === 'roa') && isRestrictedMode) {
        return false
      }
      return true
    })
  }, [showCustomerCount, isRestrictedMode])

  const cards = useMemo(
    () =>
      visibleCards.map((card) => (
        <InfoCard
          key={card.id}
          header={card.header}
          value={card.getValue(data)}
          suffix={card.suffix}
          loading={isLoading}
          size={isInline ? 'inline' : undefined}
          accentBorder={card.accentBorder}
          className={isInline ? 'flex-1' : undefined}
        />
      )),
    [data, isLoading, isInline, visibleCards]
  )

  if (isInline) {
    return <div className={cn('hidden lg:flex items-stretch border-b bg-muted/30', className)}>{cards}</div>
  }

  return <div className={cn('space-y-2', className)}>{cards}</div>
}
