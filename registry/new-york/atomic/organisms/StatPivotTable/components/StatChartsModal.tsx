'use client'

import { useEffect, useMemo, useState } from 'react'
import dynamic from 'next/dynamic'
import { BarChart3 } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/atomic/atoms/Dialog'
import { Switch } from '@/components/atomic/atoms/Switch'
import { Skeleton } from '@/components/atomic/atoms/Skeleton'
import type { KpiChartDataPoint, KpiChartSummary } from './KpiChart'
import { cn } from '@/lib/utils'

// Lazy load chart component (heavy Recharts dependency)
const KpiChart = dynamic(() => import('./KpiChart').then((mod) => mod.KpiChart), {
  ssr: false,
  loading: () => <Skeleton className='h-[200px] w-full' />
})
import type { YearlyStatBase, KpiColumnDef } from '../types'
import type { BrancheStatisticDto } from '@/api/dtos/brancheStatisticDto'
import { BranchenPreview } from '@/components/atomic/molecules/BranchenPreview'

// ============================================
// Types
// ============================================

export interface StatChartsModalProps<T extends YearlyStatBase> {
  /** Whether the modal is open */
  isOpen: boolean
  /** Callback when modal should close */
  onClose: () => void
  /** Yearly statistics data */
  data?: T[]
  /** KPI column configuration (used for permission filtering) */
  kpiColumns: KpiColumnDef<T>[]
  /** Permission flags */
  permissions?: {
    canSeeConsumptions?: boolean
  }
  // === Toggle Controls ===
  /** Whether to show the family toggle */
  showFamilyToggle?: boolean
  /** Whether family aggregation is active */
  useFamily?: boolean
  /** Callback when family mode changes */
  onUseFamilyChange?: (value: boolean) => void
  /** Whether to show the variant toggle */
  showVariantToggle?: boolean
  /** Whether variant aggregation is active */
  useVariant?: boolean
  /** Callback when variant mode changes */
  onUseVariantChange?: (value: boolean) => void
  // === Branche Statistics (Product only) ===
  /** Branche statistics data for products */
  brancheStatistics?: BrancheStatisticDto[] | null
  /** Whether branche statistics are loading */
  isLoadingBrancheStatistics?: boolean
  /** Cost price for ROA calculation in Branche table (German format string) */
  costPrice?: string | null
  /** Whether restricted mode (Kundenmodus) is active */
  isRestrictedMode?: boolean
}

interface KpiDefinition {
  id: string
  label: string
  field: string
  format: 'number' | 'currency' | 'percent' | 'integer'
  /** Requires consumption permission to display */
  requiresConsumptionPermission?: boolean
}

// ============================================
// Constants
// ============================================

/** German month abbreviations */
const MONTHS = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez']

/** Colors for year lines - using hex values (Recharts doesn't support CSS variables) */
const YEAR_COLORS = [
  '#3b82f6', // Current year (prominent) - blue
  '#f59e0b', // Previous year - amber (warm vs. cold = strong contrast)
  '#8b5cf6', // 2 years ago - violet (distinct from both)
  '#9ca3af', // Older years - muted gray
  '#6b7280' // Even older - darker gray
] as const

/** Get color for a year based on years ago from current year (consistent across all entities) */
function getYearColor(year: string): string {
  const currentYear = new Date().getFullYear()
  const yearNum = parseInt(year, 10)
  const yearsAgo = currentYear - yearNum
  return YEAR_COLORS[Math.min(Math.max(yearsAgo, 0), YEAR_COLORS.length - 1)]
}

// ============================================
// Helper Functions
// ============================================

/**
 * Transform yearly statistics data to KpiChart format for a single KPI
 */
function transformDataForKpi<T extends YearlyStatBase>(data: T[], field: string): KpiChartDataPoint[] {
  return MONTHS.map((month, monthIndex) => {
    const point: KpiChartDataPoint = { month }

    data.forEach((yearData) => {
      const monthlyData = yearData.monthlyStatistics.find((m) => parseInt(m.month, 10) === monthIndex + 1)

      if (monthlyData) {
        const value = (monthlyData as unknown as Record<string, unknown>)[field]
        if (typeof value === 'number') {
          point[yearData.year] = value
        } else if (typeof value === 'string') {
          const parsed = parseFloat(value)
          point[yearData.year] = isNaN(parsed) ? undefined : parsed
        }
      }
    })

    return point
  })
}

/**
 * Count months with data for a given year and field
 */
function countMonthsWithData<T extends YearlyStatBase>(yearData: T, field: string): number {
  return yearData.monthlyStatistics.filter((m) => {
    const value = (m as unknown as Record<string, unknown>)[field]
    if (typeof value === 'number') {
      return value !== 0
    }
    if (typeof value === 'string') {
      const parsed = parseFloat(value)
      return !isNaN(parsed) && parsed !== 0
    }
    return false
  }).length
}

/**
 * Get list of months that have data for a given year and field
 * Returns array of month strings like ["01", "02", "03"]
 */
function getMonthsWithData<T extends YearlyStatBase>(yearData: T, field: string): string[] {
  return yearData.monthlyStatistics
    .filter((m) => {
      const value = (m as unknown as Record<string, unknown>)[field]
      if (typeof value === 'number') return value !== 0
      if (typeof value === 'string') {
        const parsed = parseFloat(value)
        return !isNaN(parsed) && parsed !== 0
      }
      return false
    })
    .map((m) => m.month)
}

/**
 * Calculate sum of monthly values for a given year and field
 */
function sumMonthlyValues<T extends YearlyStatBase>(yearData: T, field: string): number {
  return yearData.monthlyStatistics.reduce((sum, m) => {
    const value = (m as unknown as Record<string, unknown>)[field]
    if (typeof value === 'number') {
      return sum + value
    }
    if (typeof value === 'string') {
      const parsed = parseFloat(value)
      return isNaN(parsed) ? sum : sum + parsed
    }
    return sum
  }, 0)
}

/**
 * Sum values only for specific months (for YTD comparison)
 */
function sumMonthlyValuesForMonths<T extends YearlyStatBase>(yearData: T, field: string, months: string[]): number {
  return yearData.monthlyStatistics
    .filter((m) => months.includes(m.month))
    .reduce((sum, m) => {
      const value = (m as unknown as Record<string, unknown>)[field]
      if (typeof value === 'number') return sum + value
      if (typeof value === 'string') {
        const parsed = parseFloat(value)
        return isNaN(parsed) ? sum : sum + parsed
      }
      return sum
    }, 0)
}

/**
 * Calculate summary for a KPI using monthly averages for fair year-over-year comparison
 *
 * Problem: Comparing total 2026 (1 month) vs total 2025 (12 months) = -97% → misleading!
 * Solution: Compare monthly averages → fair comparison regardless of months with data
 */
function calculateKpiSummary<T extends YearlyStatBase>(
  data: T[],
  field: string,
  format: KpiDefinition['format']
): KpiChartSummary {
  // Sort data by year (descending) to get current and previous year
  const sortedData = [...data].sort((a, b) => parseInt(b.year) - parseInt(a.year))
  const currentYearData = sortedData[0]
  const previousYearData = sortedData[1]

  if (!currentYearData) {
    return { total: 0, changePercent: null }
  }

  // For percentage KPIs (like ROA), use the yearly average directly
  // For other KPIs, calculate monthly average for fair comparison
  const isPercentKpi = format === 'percent' || field.toLowerCase().includes('average')

  if (isPercentKpi) {
    // Use yearly average value directly (already an average, not a sum)
    const currentValue = (currentYearData as unknown as Record<string, unknown>)[field]
    const currentTotal =
      typeof currentValue === 'number'
        ? currentValue
        : typeof currentValue === 'string'
          ? parseFloat(currentValue) || 0
          : 0

    let changePercent: number | null = null

    if (previousYearData) {
      const previousValue = (previousYearData as unknown as Record<string, unknown>)[field]
      const previousTotal =
        typeof previousValue === 'number'
          ? previousValue
          : typeof previousValue === 'string'
            ? parseFloat(previousValue) || 0
            : 0

      if (previousTotal !== 0) {
        // For percentage KPIs, show absolute change in percentage points
        changePercent = currentTotal - previousTotal
      }
    }

    return { total: currentTotal, changePercent, isAverage: true }
  }

  // For non-percentage KPIs: Calculate monthly average
  const currentMonths = countMonthsWithData(currentYearData, field)
  const currentSum = sumMonthlyValues(currentYearData, field)
  const currentAverage = currentMonths > 0 ? currentSum / currentMonths : 0

  // Calculate change vs previous year using YTD comparison
  // Only compare the same months that have data in the current year
  let changePercent: number | null = null

  if (previousYearData) {
    // Get which months have data in current year
    const currentMonthsWithData = getMonthsWithData(currentYearData, field)

    // Only use those same months from previous year for comparison
    const previousSumYTD = sumMonthlyValuesForMonths(previousYearData, field, currentMonthsWithData)

    // Count how many of those months have data in the previous year
    const previousMonthsYTD = currentMonthsWithData.filter((month) =>
      previousYearData.monthlyStatistics.some((m) => {
        if (m.month !== month) return false
        const value = (m as unknown as Record<string, unknown>)[field]
        if (typeof value === 'number') return value !== 0
        if (typeof value === 'string') {
          const parsed = parseFloat(value)
          return !isNaN(parsed) && parsed !== 0
        }
        return false
      })
    ).length

    const previousAverageYTD = previousMonthsYTD > 0 ? previousSumYTD / previousMonthsYTD : 0

    if (previousAverageYTD !== 0) {
      // Compare monthly averages (YTD)
      changePercent = ((currentAverage - previousAverageYTD) / previousAverageYTD) * 100
    }
  }

  // isMonthlyAverage flag indicates this is Ø/M (monthly average)
  return { total: currentAverage, changePercent, isAverage: true, isMonthlyAverage: true }
}

// ============================================
// Year Legend Component (Interactive)
// ============================================

interface YearLegendProps {
  years: string[]
  visibleYears: Set<string>
  onToggleYear: (year: string) => void
}

function YearLegend({ years, visibleYears, onToggleYear }: YearLegendProps) {
  return (
    <div className='flex items-center gap-2'>
      {years.map((year) => {
        const color = getYearColor(year)
        const isVisible = visibleYears.has(year)
        const isCurrentYear = parseInt(year, 10) === new Date().getFullYear()

        return (
          <button
            key={year}
            type='button'
            onClick={() => onToggleYear(year)}
            className={cn(
              'flex items-center gap-2 px-2 py-1 rounded-md text-xs tabular-nums transition-all',
              'border hover:bg-accent/50',
              isVisible
                ? 'bg-accent/30 border-border'
                : 'bg-transparent border-dashed border-muted-foreground/30 opacity-50',
              isCurrentYear && isVisible && 'font-medium'
            )}
            title={isVisible ? `${year} ausblenden` : `${year} einblenden`}
          >
            <div
              className={cn('w-4 h-0.5 rounded-full transition-opacity', !isVisible && 'opacity-40')}
              style={{ backgroundColor: color }}
            />
            <span className={cn(isVisible ? 'text-foreground' : 'text-muted-foreground')}>{year}</span>
          </button>
        )
      })}
    </div>
  )
}

// ============================================
// Main Component
// ============================================

/** Default number of years to show initially (current year + last 3 years) */
const DEFAULT_VISIBLE_YEARS = 4

export function StatChartsModal<T extends YearlyStatBase>({
  isOpen,
  onClose,
  data,
  kpiColumns,
  permissions = { canSeeConsumptions: true },
  // Toggle controls
  showFamilyToggle = false,
  useFamily = false,
  onUseFamilyChange,
  showVariantToggle = false,
  useVariant = false,
  onUseVariantChange,
  // Branche statistics
  brancheStatistics,
  isLoadingBrancheStatistics,
  costPrice,
  isRestrictedMode = false
}: StatChartsModalProps<T>): React.JSX.Element {
  // Derive visible KPIs from kpiColumns prop (dynamic per entity type)
  // Filter out: KPIs requiring consumption permission (if not allowed), restricted KPIs, and non-chartable KPIs
  const visibleKpis = useMemo((): KpiDefinition[] => {
    return kpiColumns
      .filter((kpi) => kpi.chartable !== false) // Exclude derived/average values
      .filter((kpi) => kpi.permission !== 'Consumptions' || permissions?.canSeeConsumptions)
      .filter((kpi) => !(kpi.restricted && isRestrictedMode))
      .map((kpi) => ({
        id: kpi.id,
        label: kpi.headerTitle || kpi.header, // Full name for chart title
        field: kpi.field as string,
        format: kpi.format || 'number'
      }))
  }, [kpiColumns, permissions?.canSeeConsumptions, isRestrictedMode])
  // Filter data to only include actual years (exclude "12 Monate" etc.)
  const yearlyData = useMemo(() => {
    if (!data || data.length === 0) return []
    return data.filter((d) => /^\d{4}$/.test(d.year))
  }, [data])

  // Get years sorted by year (descending - current year first)
  const years = useMemo(() => {
    if (yearlyData.length === 0) return []
    return [...yearlyData].sort((a, b) => parseInt(b.year) - parseInt(a.year)).map((d) => d.year)
  }, [yearlyData])

  // State for visible years (default: first 3 years = most recent)
  const [visibleYears, setVisibleYears] = useState<Set<string>>(() => {
    return new Set(years.slice(0, DEFAULT_VISIBLE_YEARS))
  })

  // Update visible years when data changes (e.g., modal reopened with new data)
  useEffect(() => {
    if (years.length > 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing visible years selection from externally provided years data
      setVisibleYears(new Set(years.slice(0, DEFAULT_VISIBLE_YEARS)))
    }
  }, [years])

  // Toggle year visibility
  const handleToggleYear = (year: string) => {
    setVisibleYears((prev) => {
      const next = new Set(prev)
      if (next.has(year)) {
        // Don't allow hiding all years - keep at least one
        if (next.size > 1) {
          next.delete(year)
        }
      } else {
        next.add(year)
      }
      return next
    })
  }

  // Filter years to only visible ones (maintaining order)
  const filteredYears = useMemo(() => {
    return years.filter((y) => visibleYears.has(y))
  }, [years, visibleYears])

  // Transform data for visible KPIs (using filtered yearlyData)
  const kpiData = useMemo(() => {
    if (yearlyData.length === 0) return {}

    const result: Record<string, { chartData: KpiChartDataPoint[]; summary: KpiChartSummary }> = {}

    visibleKpis.forEach((kpi) => {
      result[kpi.id] = {
        chartData: transformDataForKpi(yearlyData, kpi.field),
        summary: calculateKpiSummary(yearlyData, kpi.field, kpi.format)
      }
    })

    return result
  }, [yearlyData, visibleKpis])

  // Handle dialog close
  const handleOpenChange = (open: boolean) => {
    if (!open) {
      onClose()
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className='max-w-[calc(100%-64px)] w-[calc(100%-64px)] max-h-[calc(100vh-64px)] h-auto flex flex-col p-0 overflow-hidden'>
        <DialogHeader className='px-6 pt-6 pb-4 border-b flex-shrink-0'>
          <div className='flex items-center justify-between gap-4 flex-wrap'>
            <DialogTitle className='flex items-center gap-2'>
              <BarChart3 className='h-5 w-5 text-primary' />
              Statistik-Visualisierung
            </DialogTitle>

            {/* Toggle Controls */}
            <div className='flex items-center gap-3'>
              {/* Family toggle */}
              {showFamilyToggle && onUseFamilyChange && (
                 
                <label className='flex items-center gap-2 cursor-pointer'>
                  <Switch
                    size='sm'
                    checked={useFamily}
                    onCheckedChange={(value) => {
                      onUseFamilyChange(value)
                      // Deactivate variant toggle when family is activated
                      if (value && onUseVariantChange) {
                        onUseVariantChange(false)
                      }
                    }}
                  />
                  <span className='text-xs text-muted-foreground'>Familie</span>
                </label>
              )}

              {/* Variant toggle */}
              {showVariantToggle && onUseVariantChange && (
                 
                <label className='flex items-center gap-2 cursor-pointer'>
                  <Switch
                    size='sm'
                    checked={useVariant}
                    onCheckedChange={(value) => {
                      onUseVariantChange(value)
                      // Deactivate family toggle when variant is activated
                      if (value && onUseFamilyChange) {
                        onUseFamilyChange(false)
                      }
                    }}
                  />
                  <span className='text-xs text-muted-foreground'>Variante</span>
                </label>
              )}

              {/* Year Legend */}
              {years.length > 0 && (
                <YearLegend years={years} visibleYears={visibleYears} onToggleYear={handleToggleYear} />
              )}
            </div>
          </div>
        </DialogHeader>

        {yearlyData.length === 0 ? (
          <div className='flex-1 flex items-center justify-center text-muted-foreground py-16'>
            Keine Daten vorhanden
          </div>
        ) : (
          <div className='flex-1 overflow-y-auto px-6 py-6'>
            {/* Flat grid - all KPIs same size */}
            <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4'>
              {visibleKpis.map((kpi) => (
                <KpiChart
                  key={kpi.id}
                  title={kpi.label}
                  data={kpiData[kpi.id]?.chartData || []}
                  years={filteredYears}
                  format={kpi.format}
                  summary={kpiData[kpi.id]?.summary || { total: 0, changePercent: null }}
                  hideYearLegend
                />
              ))}
            </div>

            {/* Branche Statistics (Product only) */}
            {(brancheStatistics || isLoadingBrancheStatistics) && (
              <div className='mt-6 pt-6 border-t'>
                <BranchenPreview
                  data={brancheStatistics}
                  loading={isLoadingBrancheStatistics}
                  maxItems='all'
                  showTotals
                  costPrice={isRestrictedMode ? null : costPrice}
                  stickyHeader
                />
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

StatChartsModal.displayName = 'StatChartsModal'
