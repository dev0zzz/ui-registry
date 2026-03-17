'use client'

import { useMemo } from 'react'
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

// Atomic Components
import { Spinner } from '@/components/atomic/atoms/Spinner'

// Types
import type { BranchenVerteilungsChartProps, ChartDataItem } from './types'

// Utilities
import { formatThousands, formatPrice } from '@/utilities/format'
import { cn } from '@/lib/utils'

// ============================================
// Constants
// ============================================

const UNASSIGNED_LABEL = 'nicht zugewiesen'

// Chart colors - using CSS variables for dark mode support
const CHART_COLOR = 'var(--color-chart-blue)'
const CHART_COLOR_UNASSIGNED = 'var(--color-chart-muted)'

// ============================================
// Custom Tooltip
// ============================================

interface TooltipPayload {
  name: string
  customerCount: number
  customerPercent: number
  totalQuantity: number
  totalIncome: number
}

function CustomTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: TooltipPayload }> }) {
  if (!active || !payload || !payload.length) return null

  const data = payload[0].payload
  return (
    <div className='bg-popover border rounded-lg shadow-lg p-3 text-sm'>
      <p className='font-semibold mb-2'>{data.name}</p>
      <div className='flex flex-col gap-1 text-muted-foreground'>
        <div className='flex justify-between gap-4'>
          <span>Kunden:</span>
          <span className='font-medium text-foreground'>
            {formatThousands(data.customerCount)} ({data.customerPercent.toFixed(1)}%)
          </span>
        </div>
        <div className='flex justify-between gap-4'>
          <span>Menge:</span>
          <span className='font-medium text-foreground'>{formatThousands(data.totalQuantity)}</span>
        </div>
        <div className='flex justify-between gap-4'>
          <span>Umsatz:</span>
          <span className='font-medium text-foreground'>{formatPrice(data.totalIncome)}</span>
        </div>
      </div>
    </div>
  )
}

// ============================================
// Main Component
// ============================================

function BranchenVerteilungsChart({ data, loading, className }: BranchenVerteilungsChartProps) {
  // Process and sort data
  const chartData = useMemo<ChartDataItem[]>(() => {
    if (!data || data.length === 0) return []

    // Calculate total customers for percentage
    const totalCustomers = data.reduce((sum, item) => sum + item.customerCount, 0)

    // Map and add computed fields
    const mapped = data.map((item) => ({
      name: item.branche ?? UNASSIGNED_LABEL,
      customerCount: item.customerCount,
      customerPercent: totalCustomers > 0 ? (item.customerCount / totalCustomers) * 100 : 0,
      totalQuantity: item.totalQuantity,
      totalIncome: item.totalIncome,
      isUnassigned: item.branche === null
    }))

    // Sort by customerCount descending, but keep "nicht zugewiesen" at the end
    return mapped.sort((a, b) => {
      if (a.isUnassigned && !b.isUnassigned) return 1
      if (!a.isUnassigned && b.isUnassigned) return -1
      return b.customerCount - a.customerCount
    })
  }, [data])

  // Calculate totals for summary
  const totals = useMemo(() => {
    if (!chartData.length) return { customers: 0, quantity: 0, income: 0 }
    return {
      customers: chartData.reduce((sum, item) => sum + item.customerCount, 0),
      quantity: chartData.reduce((sum, item) => sum + item.totalQuantity, 0),
      income: chartData.reduce((sum, item) => sum + item.totalIncome, 0)
    }
  }, [chartData])

  // Loading state
  if (loading) {
    return (
      <div className={cn('flex items-center justify-center h-64 bg-card rounded-lg border', className)}>
        <Spinner size='lg' />
      </div>
    )
  }

  // Empty state
  if (!chartData.length) {
    return (
      <div className={cn('flex items-center justify-center h-64 bg-card rounded-lg border', className)}>
        <p className='text-muted-foreground'>Keine Branchendaten vorhanden</p>
      </div>
    )
  }

  // Calculate dynamic height based on number of branches
  const barHeight = 32
  const chartHeight = Math.max(200, chartData.length * barHeight + 60)

  return (
    <div className={cn('bg-card rounded-lg border p-4', className)}>
      {/* Header */}
      <div className='flex items-center justify-between mb-4'>
        <h3 className='text-sm font-semibold'>Branchenverteilung</h3>
      </div>

      {/* Chart */}
      <div style={{ height: chartHeight }}>
        <ResponsiveContainer width='100%' height='100%'>
          <BarChart data={chartData} layout='vertical' margin={{ top: 0, right: 80, left: 0, bottom: 0 }}>
            <XAxis type='number' hide />
            <YAxis
              type='category'
              dataKey='name'
              width={140}
              tick={{ fontSize: 12, fill: 'var(--foreground)' }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--muted)', opacity: 0.3 }} />
            <Bar
              dataKey='customerCount'
              radius={[0, 4, 4, 0]}
              isAnimationActive={false}
              label={{
                position: 'right',
                fill: 'var(--foreground)',
                fontSize: 12,
                formatter: (value: number) => formatThousands(value)
              }}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.isUnassigned ? CHART_COLOR_UNASSIGNED : CHART_COLOR} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Summary Row */}
      <div className='mt-4 pt-3 border-t flex items-center gap-4 text-xs text-muted-foreground'>
        <span className='font-medium text-foreground'>Gesamt:</span>
        <span>{formatThousands(totals.customers)} Kunden</span>
        <span>·</span>
        <span>{formatThousands(totals.quantity)} Stk</span>
        <span>·</span>
        <span>{formatPrice(totals.income)}</span>
      </div>
    </div>
  )
}

BranchenVerteilungsChart.displayName = 'BranchenVerteilungsChart'

export { BranchenVerteilungsChart }
