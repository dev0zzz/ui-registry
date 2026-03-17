'use client'

import { useMemo } from 'react'
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis, Tooltip, type TooltipProps } from 'recharts'
import { cn } from '@/lib/utils'

// ============================================
// Types
// ============================================

export interface KpiChartDataPoint {
  month: string
  [year: string]: string | number | undefined
}

export interface KpiChartSummary {
  total: number
  changePercent: number | null
  isAverage?: boolean
  /** True when showing monthly average (Ø/M) for fair year-over-year comparison */
  isMonthlyAverage?: boolean
}

export interface KpiChartProps {
  /** Title of the KPI */
  title: string
  /** Full title for accessibility */
  fullTitle?: string
  /** Chart data with months and year values */
  data: KpiChartDataPoint[]
  /** Years to display (most recent first) */
  years: string[]
  /** Number format type */
  format: 'number' | 'currency' | 'percent' | 'integer'
  /** Summary with total/average and change vs previous year */
  summary: KpiChartSummary
  /** Hide the year legend (for when it's shown globally) */
  hideYearLegend?: boolean
  /** Additional class name */
  className?: string
}

// ============================================
// Constants
// ============================================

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
// Formatting Functions
// ============================================

function formatValue(value: number | undefined | null, format: KpiChartProps['format']): string {
  if (value === undefined || value === null) return '–'

  switch (format) {
    case 'currency':
      return value.toLocaleString('de-DE', {
        style: 'currency',
        currency: 'EUR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      })
    case 'percent':
      return `${value.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`
    case 'integer':
      return Math.round(value).toLocaleString('de-DE')
    default:
      return value.toLocaleString('de-DE')
  }
}

function formatSummaryValue(value: number, format: KpiChartProps['format']): string {
  if (format === 'currency') {
    // Compact format for large values
    if (Math.abs(value) >= 1000000) {
      return `${(value / 1000000).toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}M €`
    }
    if (Math.abs(value) >= 1000) {
      return `${(value / 1000).toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}k €`
    }
    return formatValue(value, format)
  }
  return formatValue(value, format)
}

function formatChangePercent(change: number | null, isPercent: boolean): string | null {
  if (change === null) return null
  const sign = change >= 0 ? '+' : ''
  if (isPercent) {
    // For percentage KPIs, show absolute change in percentage points
    return `${sign}${change.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}pp`
  }
  return `${sign}${change.toLocaleString('de-DE', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}%`
}

// ============================================
// Custom Tooltip Component
// ============================================

interface CustomTooltipContentProps extends TooltipProps<number, string> {
  format: KpiChartProps['format']
  years: string[]
}

function CustomTooltipContent({ active, payload, label, format, years: _years }: CustomTooltipContentProps) {
  if (!active || !payload || payload.length === 0) return null

  // Find the highest value to highlight it
  const maxValue = Math.max(...payload.map((entry) => (entry.value as number) || 0))

  // Sort payload by year descending (newest first) for consistent display
  const sortedPayload = [...payload].sort((a, b) => {
    const yearA = parseInt(a.name || '0', 10)
    const yearB = parseInt(b.name || '0', 10)
    return yearB - yearA
  })

  return (
    <div className='bg-popover border rounded-md shadow-md px-3 py-2 text-xs'>
      <p className='font-medium text-foreground mb-1'>{label}</p>
      <div className='flex flex-col gap-1'>
        {sortedPayload.map((entry) => {
          const color = getYearColor(entry.name || '')
          const value = entry.value as number
          const isHighest = value === maxValue && value > 0

          return (
            <div key={entry.name} className='flex items-center gap-2'>
              <div className='w-2 h-2 rounded-full' style={{ backgroundColor: color }} />
              <span className={isHighest ? 'font-semibold text-foreground' : 'text-muted-foreground'}>
                {entry.name}:
              </span>
              <span
                className={cn('tabular-nums', isHighest ? 'font-bold text-foreground' : 'font-medium text-foreground')}
              >
                {formatValue(value, format)}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ============================================
// Main Component
// ============================================

export function KpiChart({
  title,
  fullTitle,
  data,
  years,
  format,
  summary,
  hideYearLegend = false,
  className
}: KpiChartProps): React.JSX.Element {
  // Calculate Y-axis domain
  const yDomain = useMemo(() => {
    let min = Infinity
    let max = -Infinity

    data.forEach((point) => {
      years.forEach((year) => {
        const value = point[year]
        if (typeof value === 'number' && !isNaN(value)) {
          min = Math.min(min, value)
          max = Math.max(max, value)
        }
      })
    })

    // Add some padding
    if (min === Infinity || max === -Infinity) return [0, 100]
    const padding = (max - min) * 0.1
    return [Math.max(0, min - padding), max + padding]
  }, [data, years])

  // Format summary label
  // Ø/M = monthly average (for fair year-over-year comparison)
  // Ø = average (for percentage KPIs like ROA)
  // Σ = total sum (legacy, no longer used)
  const summaryLabel = summary.isMonthlyAverage ? 'Ø/M' : summary.isAverage ? 'Ø' : 'Σ'
  const changeLabel = formatChangePercent(summary.changePercent, format === 'percent')
  const changeColor =
    summary.changePercent === null ? '' : summary.changePercent >= 0 ? 'text-success' : 'text-destructive'

  return (
    <div className={cn('flex flex-col gap-2 p-3 bg-card border rounded-lg', className)}>
      {/* Header with title and optional year legend */}
      <div className='flex items-center justify-between gap-2'>
        <h4 className='text-sm font-medium text-foreground truncate' title={fullTitle || title}>
          {title}
        </h4>
        {/* Inline year legend (hidden when shown globally) */}
        {!hideYearLegend && (
          <div className='flex items-center gap-2 flex-shrink-0'>
            {years.map((year) => {
              const color = getYearColor(year)
              const isCurrentYear = parseInt(year, 10) === new Date().getFullYear()
              return (
                <div key={year} className='flex items-center gap-1'>
                  <div className='w-3 h-0.5 rounded-full' style={{ backgroundColor: color }} />
                  <span
                    className={`text-[10px] tabular-nums ${isCurrentYear ? 'font-medium text-foreground' : 'text-muted-foreground'}`}
                  >
                    {year}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Chart */}
      <div className='h-[140px] w-full'>
        <ResponsiveContainer width='100%' height='100%'>
          <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 4 }}>
            <XAxis
              dataKey='month'
              tick={{ fontSize: 9, fill: 'oklch(var(--color-muted-foreground-lch))' }}
              axisLine={false}
              tickLine={false}
              interval='preserveStartEnd'
            />
            <YAxis hide domain={yDomain} />
            <Tooltip
              content={<CustomTooltipContent format={format} years={years} />}
              cursor={{ strokeDasharray: '3 3', stroke: 'oklch(var(--color-muted-foreground-lch) / 0.3)' }}
            />
            {/* Render years in reverse order so current year is on top */}
            {[...years].reverse().map((year) => {
              const color = getYearColor(year)
              const isCurrentYear = parseInt(year, 10) === new Date().getFullYear()

              return (
                <Area
                  key={year}
                  type='monotone'
                  dataKey={year}
                  stroke={color}
                  strokeWidth={isCurrentYear ? 2 : 1.5}
                  fill={color}
                  fillOpacity={isCurrentYear ? 0.15 : 0.05}
                  isAnimationActive={false}
                  connectNulls
                />
              )
            })}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Summary */}
      <div className='flex items-center gap-2 text-xs'>
        <span className='text-muted-foreground'>{summaryLabel}</span>
        <span className='font-semibold text-foreground tabular-nums'>{formatSummaryValue(summary.total, format)}</span>
        {changeLabel && <span className={cn('tabular-nums', changeColor)}>({changeLabel} YTD)</span>}
      </div>
    </div>
  )
}

KpiChart.displayName = 'KpiChart'
