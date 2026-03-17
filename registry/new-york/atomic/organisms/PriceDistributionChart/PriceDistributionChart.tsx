'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Bar, Line, ComposedChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'

// Atomic Components
import { Spinner } from '@/components/atomic/atoms/Spinner'
import { Badge } from '@/components/atomic/atoms/Badge'
import { RoaBadge } from '@/components/atomic/atoms/RoaBadge'
import { TurboProvisionBadge } from '@/components/atomic/atoms/TurboProvisionBadge'
import { TophitProvisionBadge } from '@/components/atomic/atoms/TophitProvisionBadge'
import { Dash } from '@/components/atomic/atoms/Dash'
import { Skeleton } from '@/components/atomic/atoms/Skeleton'

// Utilities & Types
import { formatPrice, calculateMargin, calculateRoa } from '@/utilities/format'
import type { PreisFindungDto } from '@/api/dtos/preisFindungDto'
import type { ProductDetailsDto } from '@/api/dtos/productDetailsDto'
import { isTopHitArticle } from '@/utilities/tophitProvisionHelpers'

// ============================================
// Types
// ============================================

export interface PriceDistributionChartProps {
  /** Price finding data */
  priceFinding?: PreisFindungDto | null
  /** Product details (for costPrice/Einstandspreis reference) */
  product?: ProductDetailsDto | null
  /** Loading state */
  isLoading?: boolean
  /** Additional class name */
  className?: string
  /** Whether restricted mode (Kundenmodus) is active - hides ROA badges */
  isRestrictedMode?: boolean
}

interface CustomTickProps {
  x: number
  y: number
  payload: {
    value: string
    index: number
  }
}

// ============================================
// Constants
// ============================================

const FONT_SIZE = {
  XS: 12,
  SM: 14
} as const

// Chart colors are defined as CSS variables in globals.css
// These provide dark mode support automatically
const CHART_COLORS = {
  blue: 'var(--color-chart-blue)',
  cyan: 'var(--color-chart-cyan)',
  teal: 'var(--color-chart-teal)'
} as const

// ============================================
// Helper Functions
// ============================================

function getPercentageChangeColor(change: number): string {
  if (change > 0) return 'text-success'
  if (change < 0) return 'text-destructive'
  return 'text-muted-foreground'
}

// ============================================
// Helper Components
// ============================================

function RoaLegendBadge({ color, content }: { color: string; content: string }) {
  const variant = useMemo(() => {
    switch (color) {
      case 'danger':
        return 'destructive'
      case 'warning':
        return 'warning'
      case 'success':
        return 'success'
      case 'secondary':
        return 'rare'
      default:
        return 'secondary'
    }
  }, [color])

  return (
    <Badge variant={variant} size='sm' className='text-xs'>
      {content}
    </Badge>
  )
}

// ============================================
// Chart Component
// ============================================

function PriceChart({ data, isTopHit = false, isRestrictedMode = false }: { data: PreisFindungDto; isTopHit?: boolean; isRestrictedMode?: boolean }) {
  // Track when ResponsiveContainer has measured its dimensions
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    // ResponsiveContainer needs ~1 frame to measure parent dimensions
    const timer = requestAnimationFrame(() => setIsReady(true))
    return () => cancelAnimationFrame(timer)
  }, [])

  const chartData = useMemo(
    () =>
      [
        { percent: '5%', price: data._5P, customers: data._5K, invoices: data._5Fz, amount: data._5M },
        { percent: '10%', price: data._10P, customers: data._10K, invoices: data._10Fz, amount: data._10M },
        { percent: '15%', price: data._15P, customers: data._15K, invoices: data._15Fz, amount: data._15M },
        { percent: '20%', price: data._20P, customers: data._20K, invoices: data._20Fz, amount: data._20M },
        { percent: '25%', price: data._25P, customers: data._25K, invoices: data._25Fz, amount: data._25M },
        { percent: '30%', price: data._30P, customers: data._30K, invoices: data._30Fz, amount: data._30M },
        { percent: '35%', price: data._35P, customers: data._35K, invoices: data._35Fz, amount: data._35M },
        { percent: '40%', price: data._40P, customers: data._40K, invoices: data._40Fz, amount: data._40M },
        { percent: '45%', price: data._45P, customers: data._45K, invoices: data._45Fz, amount: data._45M },
        { percent: '50%', price: data._50P, customers: data._50K, invoices: data._50Fz, amount: data._50M },
        { percent: '55%', price: data._55P, customers: data._55K, invoices: data._55Fz, amount: data._55M },
        { percent: '60%', price: data._60P, customers: data._60K, invoices: data._60Fz, amount: data._60M },
        { percent: '65%', price: data._65P, customers: data._65K, invoices: data._65Fz, amount: data._65M },
        { percent: '70%', price: data._70P, customers: data._70K, invoices: data._70Fz, amount: data._70M },
        { percent: '75%', price: data._75P, customers: data._75K, invoices: data._75Fz, amount: data._75M },
        { percent: '80%', price: data._80P, customers: data._80K, invoices: data._80Fz, amount: data._80M },
        { percent: '85%', price: data._85P, customers: data._85K, invoices: data._85Fz, amount: data._85M },
        { percent: '90%', price: data._90P, customers: data._90K, invoices: data._90Fz, amount: data._90M },
        { percent: '95%', price: data._95P, customers: data._95K, invoices: data._95Fz, amount: data._95M }
      ]
        .filter((item) => (item.amount || 0) > 0 || (item.invoices || 0) > 0 || (item.customers || 0) > 0)
        .map((item) => ({
          ...item,
          amount: item.amount || null,
          invoices: item.invoices || null,
          customers: item.customers || null,
          label: item.percent,
          priceLabel: item.price?.toFixed(2) ?? '–',
          margin: calculateRoa(item.price, data.einstandspreis)
        })),
    [data]
  )

  const maxChartValue = useMemo(() => {
    return Math.max(...chartData.map((d) => Math.max(d.customers || 0, d.invoices || 0, d.amount || 0)))
  }, [chartData])

  const XAxisPercent = useCallback(
    (args: unknown) => {
      const { x, y, payload } = args as CustomTickProps
      const dataPoint = chartData[payload.index]
      return (
        <g transform={`translate(${x},${y})`}>
          <text
            x={0}
            y={0}
            dy={16}
            textAnchor='middle'
            fontSize={FONT_SIZE.SM}
            className={`fill-foreground ${dataPoint?.price === null ? 'opacity-40' : ''}`}
          >
            {payload.value}
          </text>
        </g>
      )
    },
    [chartData]
  )

  const XAxisValue = useCallback((args: unknown) => {
    const { x, y, payload } = args as CustomTickProps
    return (
      <g transform={`translate(${x},${y})`}>
        <text
          x={0}
          y={-4}
          dy={16}
          textAnchor='middle'
          fontSize={FONT_SIZE.SM}
          className='font-semibold fill-foreground'
        >
          {payload.value !== '–' ? formatPrice(payload.value) : <Dash />}
        </text>
      </g>
    )
  }, [])

  const XAxisMargin = useCallback(
    (args: unknown) => {
      if (isRestrictedMode) return <g />
      const { x, y, payload } = args as CustomTickProps
      if (!payload) return <g />
      const dataPoint = chartData[payload.index]

      return (
        <g transform={`translate(${x},${y})`} style={{ overflow: 'visible' }}>
          <foreignObject x={-36} y={0} width={76} height={isTopHit ? 66 : 48} style={{ overflow: 'visible' }}>
            <div className='flex flex-col items-center gap-0.5'>
              <RoaBadge roa={dataPoint?.margin || 0} />
              <TurboProvisionBadge roa={dataPoint?.margin || 0} size='xs' />
              {isTopHit && <TophitProvisionBadge roa={dataPoint?.margin || 0} size='xs' />}
            </div>
          </foreignObject>
        </g>
      )
    },
    [chartData, isTopHit, isRestrictedMode]
  )

  return (
    <div className='h-full w-full relative' style={{ contain: 'layout' }}>
      {/* Skeleton overlay until ResponsiveContainer has measured */}
      {!isReady && (
        <div className='absolute inset-0 z-10'>
          <Skeleton variant='rect' className='h-full w-full' />
        </div>
      )}
      <ResponsiveContainer width='100%' height='100%'>
        <ComposedChart data={chartData} margin={{ top: 20, right: 0, left: 0, bottom: 50 }} barGap={6}>
          <YAxis yAxisId='left' hide domain={[0, maxChartValue * 1.1]} />
          <YAxis yAxisId='right' hide domain={[0, maxChartValue * 1.1]} />

          {/* TODO: Animation ist deaktiviert wegen Modal-Flickering. Bei Recharts-Update prüfen ob
              Animation komplett entfernt werden kann (kleinere Bundle-Size) oder ob das Problem gefixt wurde. */}
          <Bar
            yAxisId='right'
            dataKey='invoices'
            className='fill-chart-cyan'
            barSize={16}
            isAnimationActive={false}
            label={{
              position: 'top',
              fill: CHART_COLORS.cyan,
              fontSize: FONT_SIZE.SM,
              fontWeight: 'bold',
              offset: 6
            }}
          />

          <Bar
            yAxisId='right'
            dataKey='customers'
            className='fill-chart-teal'
            barSize={16}
            isAnimationActive={false}
            label={{
              position: 'top',
              fill: CHART_COLORS.teal,
              fontSize: FONT_SIZE.SM,
              fontWeight: 'bold',
              offset: 6
            }}
          />

          <Line
            yAxisId='left'
            type='monotone'
            dataKey='amount'
            isAnimationActive={false}
            className='fill-chart-blue'
            dot={{ className: 'fill-chart-blue' }}
            label={{
              position: 'top',
              className: 'fill-chart-blue',
              fontSize: FONT_SIZE.SM,
              fontWeight: 'bold',
              offset: 35,
              formatter: (value: number) => value.toFixed(0)
            }}
            style={{ transform: 'translateY(-25px)' }}
          />

          <XAxis dataKey='label' tick={XAxisPercent} axisLine={false} tickLine={false} interval={0} />
          <XAxis
            dataKey='priceLabel'
            tick={XAxisValue}
            axisLine={false}
            tickLine={false}
            interval={0}
            xAxisId='price'
          />
          <XAxis
            dataKey='margin'
            stroke='foreground'
            tick={XAxisMargin}
            axisLine={false}
            tickLine={false}
            interval={0}
            xAxisId='margin'
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}

// ============================================
// Main Component
// ============================================

function PriceDistributionChart({ priceFinding, product, isLoading, className, isRestrictedMode = false }: PriceDistributionChartProps) {
  // Calculate totals
  const getTotal = useCallback((priceFindingData: PreisFindungDto, suffix: string): number => {
    if (!priceFindingData) return 0
    return Object.keys(priceFindingData)
      .filter((key) => key.endsWith(suffix))
      .reduce((sum, key) => {
        const value = priceFindingData[key as keyof PreisFindungDto]
        return sum + (typeof value === 'number' ? value : 0)
      }, 0)
  }, [])

  const totalSales = priceFinding ? getTotal(priceFinding, 'M') : 0
  const totalInvoices = priceFinding ? getTotal(priceFinding, 'Fz') : 0
  const totalCustomers = priceFinding ? getTotal(priceFinding, 'K') : 0

  // Average prices for table
  const avgPriceItems = useMemo(() => {
    if (!priceFinding) return []
    return [
      { label: '18M', value: priceFinding.ø18m },
      { label: '12M', value: priceFinding.ø12m },
      { label: '9M', value: priceFinding.ø9m },
      { label: '6M', value: priceFinding.ø6m },
      { label: '3M', value: priceFinding.ø3m }
    ]
  }, [priceFinding])

  const getPercentageChange = useCallback(
    (value: number | undefined): number | null => {
      if (!value || !priceFinding?.ø18m || value === priceFinding.ø18m) return null
      return ((value - priceFinding.ø18m) / priceFinding.ø18m) * 100
    },
    [priceFinding]
  )

  if (isLoading) {
    return (
      <div className='flex items-center justify-center h-full'>
        <Spinner size='lg' />
      </div>
    )
  }

  if (!priceFinding || !product) {
    return <div className='text-muted-foreground'>Keine Daten vorhanden.</div>
  }

  if (!priceFinding.ø18m) {
    return (
      <div className='flex items-center justify-center h-full'>
        <p className='heading-1 text-muted-foreground'>Keine Verkäufe in den letzten 18 Monaten</p>
      </div>
    )
  }

  return (
    <div className={`h-full w-full flex flex-col ${className || ''}`}>
      {/* Header Row */}
      <div className='flex items-start justify-between gap-4 pb-4 border-b mb-4'>
        {/* Left: Letzte 18 Monate Stats + ROA Legend */}
        <div className='flex items-center gap-6'>
          <div className='flex items-center gap-4'>
            <span className='text-sm font-medium'>Letzte 18 Monate:</span>
            <div className='flex items-center gap-2'>
              <div className='w-2.5 h-2.5 rounded-full bg-chart-blue' />
              <span className='text-xs text-muted-foreground'>Menge</span>
              <span className='text-sm font-semibold'>{totalSales.toLocaleString('de-DE')}</span>
            </div>
            <div className='flex items-center gap-2'>
              <div className='w-2.5 h-2.5 rounded-full bg-chart-cyan' />
              <span className='text-xs text-muted-foreground'>Fakt. Zeilen</span>
              <span className='text-sm font-semibold'>{totalInvoices.toLocaleString('de-DE')}</span>
            </div>
            <div className='flex items-center gap-2'>
              <div className='w-2.5 h-2.5 rounded-full bg-chart-teal' />
              <span className='text-xs text-muted-foreground'>Kunden</span>
              <span className='text-sm font-semibold'>{totalCustomers.toLocaleString('de-DE')}</span>
            </div>
          </div>
          {!isRestrictedMode && (
            <div className='flex items-center gap-2'>
              <span className='text-xs text-muted-foreground'>ROA:</span>
              <RoaLegendBadge color='danger' content='< 15%' />
              <RoaLegendBadge color='warning' content='15-40%' />
              <RoaLegendBadge color='success' content='40-60%' />
              <RoaLegendBadge color='secondary' content='> 60%' />
            </div>
          )}
        </div>

        {/* Right: Average Prices */}
        {avgPriceItems.length > 0 && (
          <div className='flex items-center gap-4'>
            <span className='text-sm font-medium'>∅ Preise:</span>
            {avgPriceItems.map((item) => {
              const percentageChange = getPercentageChange(item.value)
              return (
                <div key={item.label} className='flex items-center gap-1'>
                  <span className='text-xs text-muted-foreground'>{item.label}:</span>
                  <span className='text-sm font-semibold'>{item.value ? formatPrice(item.value) : '–'}</span>
                  {!isRestrictedMode && item.value && priceFinding.einstandspreis && (
                    <RoaBadge roa={calculateMargin(item.value, priceFinding.einstandspreis)} />
                  )}
                  {percentageChange !== null && (
                    <span className={`text-xs ${getPercentageChangeColor(percentageChange)}`}>
                      {percentageChange >= 0 ? '+' : ''}
                      {percentageChange.toFixed(1)}%
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Chart */}
      <div className='flex-1 min-h-0'>
        <PriceChart data={priceFinding} isTopHit={isTopHitArticle(product.printMedias)} isRestrictedMode={isRestrictedMode} />
      </div>
    </div>
  )
}

PriceDistributionChart.displayName = 'PriceDistributionChart'

export { PriceDistributionChart }
