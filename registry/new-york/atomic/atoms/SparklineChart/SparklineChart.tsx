'use client'

import * as React from 'react'
import { Area, AreaChart, ResponsiveContainer } from 'recharts'
import { cva, type VariantProps } from 'class-variance-authority'
import { Dash } from '@/components/atomic/atoms/Dash'
import { cn } from '@/lib/utils'

const sparklineVariants = cva('flex items-center gap-2', {
  variants: {
    size: {
      xs: 'h-5',
      sm: 'h-6',
      default: 'h-8',
      lg: 'h-10',
    },
  },
  defaultVariants: {
    size: 'default',
  },
})

const colorConfig = {
  primary: {
    stroke: 'oklch(var(--color-primary-lch))',
    fill: 'oklch(var(--color-primary-lch) / 0.1)',
  },
  success: {
    stroke: 'oklch(var(--color-success-lch))',
    fill: 'oklch(var(--color-success-lch) / 0.1)',
  },
  warning: {
    stroke: 'oklch(var(--color-warning-lch))',
    fill: 'oklch(var(--color-warning-lch) / 0.1)',
  },
  destructive: {
    stroke: 'oklch(var(--color-destructive-lch))',
    fill: 'oklch(var(--color-destructive-lch) / 0.1)',
  },
} as const

export interface SparklineDataPoint {
  value: number
}

export interface SparklineChartProps extends VariantProps<typeof sparklineVariants> {
  data?: SparklineDataPoint[]
  color?: keyof typeof colorConfig
  showValue?: boolean
  currentValue?: number | null
  formatValue?: (value: number) => string
  minChartWidth?: number
  className?: string
  ref?: React.Ref<HTMLDivElement>
}

function defaultFormatValue(value: number): string {
  return value.toLocaleString('de-DE')
}

export function SparklineChart({
  data,
  color = 'primary',
  size,
  showValue = true,
  currentValue,
  formatValue = defaultFormatValue,
  minChartWidth = 80,
  className,
  ref,
}: SparklineChartProps): React.JSX.Element {
  const colors = colorConfig[color]
  const displayValue = currentValue ?? data?.[data.length - 1]?.value ?? null

  if (!data || data.length === 0) {
    return (
      <div ref={ref} className={cn(sparklineVariants({ size }), className)}>
        <Dash size="sm" />
      </div>
    )
  }

  return (
    <div ref={ref} className={cn(sparklineVariants({ size }), 'py-1', className)}>
      {showValue && displayValue !== null && (
        <span className="text-caption font-medium min-w-[4rem] tabular-nums text-foreground">
          {formatValue(displayValue)}
        </span>
      )}
      <div className="flex-1" style={{ minWidth: minChartWidth }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
            <Area
              type="monotone"
              dataKey="value"
              stroke={colors.stroke}
              strokeWidth={1.5}
              fill={colors.fill}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
