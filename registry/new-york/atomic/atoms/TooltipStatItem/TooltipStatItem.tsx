'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import {
  TooltipRoot as Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/atomic/atoms/Tooltip'
import { cn } from '@/lib/utils'

const colorVariants = cva('', {
  variants: {
    color: {
      default: '',
      success: 'text-success',
      warning: 'text-warning',
      destructive: 'text-destructive',
      primary: 'text-primary',
    },
  },
  defaultVariants: {
    color: 'default',
  },
})

export interface TooltipStatItemProps extends VariantProps<typeof colorVariants> {
  /** The main value to display (string, number, or ReactNode) */
  value: React.ReactNode
  /** The label shown below the value */
  label: string
  /** Optional secondary label shown below the main label */
  sublabel?: string
  /** Optional badge shown next to the value */
  badge?: React.ReactNode
  /** Optional tooltip content. If provided, the item becomes hoverable with cursor-help */
  tooltip?: React.ReactNode
  /** Additional CSS classes for the container */
  className?: string
  /** Whether to apply color to the entire item or just the value */
  colorEntireItem?: boolean
  /** Value text size class override */
  valueClassName?: string
}

export function TooltipStatItem({
  value,
  label,
  sublabel,
  badge,
  tooltip,
  color = 'default',
  className,
  colorEntireItem = false,
  valueClassName,
}: TooltipStatItemProps) {
  const content = (
    <div className={cn('flex-1 flex flex-col', tooltip && 'cursor-help', colorEntireItem && colorVariants({ color }), className)}>
      <div className="flex items-center gap-1">
        <span className={cn('text-data-lg', !colorEntireItem && colorVariants({ color }), valueClassName)}>{value}</span>
        {badge}
      </div>
      <span className="text-xs text-muted-foreground">{label}</span>
      {sublabel && <span className="text-xs text-muted-foreground">{sublabel}</span>}
    </div>
  )

  if (!tooltip) return content

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>{content}</TooltipTrigger>
        <TooltipContent>{tooltip}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

TooltipStatItem.displayName = 'TooltipStatItem'
