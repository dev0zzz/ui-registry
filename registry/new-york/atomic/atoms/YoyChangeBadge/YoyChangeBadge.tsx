'use client'

import * as React from 'react'
import { ArrowDown, ArrowUp, Minus } from 'lucide-react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const yoyChangeBadgeVariants = cva(
  'inline-flex items-center gap-1 rounded font-medium',
  {
    variants: {
      trend: {
        positive: 'bg-success/10 text-success',
        negative: 'bg-destructive/10 text-destructive',
        neutral: 'bg-muted text-muted-foreground',
      },
      size: {
        sm: 'text-xs px-1 py-0',
        default: 'text-xs px-2 py-1',
        lg: 'text-sm px-2 py-1',
      },
    },
    defaultVariants: {
      trend: 'neutral',
      size: 'default',
    },
  }
)

export interface YoyChangeBadgeProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'>,
    Omit<VariantProps<typeof yoyChangeBadgeVariants>, 'trend'> {
  ref?: React.Ref<HTMLSpanElement>
  value: number
  hideIcon?: boolean
  decimals?: number
  positiveIsBad?: boolean
  showSign?: boolean
  suffix?: string
  neutralThreshold?: number
}

function YoyChangeBadge({
  value,
  hideIcon = false,
  decimals = 1,
  positiveIsBad = false,
  showSign = false,
  suffix = '%',
  neutralThreshold = 0,
  size,
  className,
  ref,
  ...props
}: YoyChangeBadgeProps): React.JSX.Element {
  function getTrend(): 'positive' | 'negative' | 'neutral' {
    if (Math.abs(value) <= neutralThreshold) return 'neutral'
    if (value > 0) return positiveIsBad ? 'negative' : 'positive'
    return positiveIsBad ? 'positive' : 'negative'
  }

  function getIcon(): React.ComponentType<{ className?: string }> {
    if (value > neutralThreshold) return ArrowUp
    if (value < -neutralThreshold) return ArrowDown
    return Minus
  }

  function getIconSize(): string {
    if (size === 'sm') return 'h-3 w-3'
    if (size === 'lg') return 'h-4 w-4'
    return 'h-3 w-3'
  }

  function getSign(): string {
    if (!showSign || value === 0) return ''
    return value > 0 ? '+' : '-'
  }

  const trend = getTrend()
  const Icon = getIcon()
  const formattedValue = Math.abs(value).toFixed(decimals)
  const sign = getSign()
  const iconSize = getIconSize()

  return (
    <span
      ref={ref}
      className={cn(yoyChangeBadgeVariants({ trend, size }), className)}
      {...props}
    >
      {!hideIcon && <Icon className={cn(iconSize, 'shrink-0')} />}
      <span>
        {sign}
        {formattedValue}
        {suffix}
      </span>
    </span>
  )
}

export { YoyChangeBadge, yoyChangeBadgeVariants }
