'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import {
  Tooltip as BaseTooltip,
  TooltipContent as BaseTooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

const tooltipVariants = cva('', {
  variants: {
    variant: {
      default: '',
      info: 'bg-primary text-primary-foreground',
      warning: 'bg-warning text-warning-foreground',
      error: 'bg-destructive text-destructive-foreground',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
})

export interface TooltipProps extends VariantProps<typeof tooltipVariants> {
  content: React.ReactNode
  children: React.ReactNode
  side?: 'top' | 'right' | 'bottom' | 'left'
  align?: 'start' | 'center' | 'end'
  sideOffset?: number
  delayDuration?: number
  disableHoverableContent?: boolean
  className?: string
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

function Tooltip({
  content,
  children,
  variant,
  side = 'top',
  align = 'center',
  sideOffset = 4,
  delayDuration = 200,
  disableHoverableContent,
  className,
  open,
  onOpenChange,
}: TooltipProps): React.JSX.Element {
  return (
    <TooltipProvider delayDuration={delayDuration} disableHoverableContent={disableHoverableContent}>
      <BaseTooltip open={open} onOpenChange={onOpenChange}>
        <TooltipTrigger asChild>
          {children}
        </TooltipTrigger>
        <BaseTooltipContent
          side={side}
          align={align}
          sideOffset={sideOffset}
          className={cn(tooltipVariants({ variant }), className)}
        >
          {content}
        </BaseTooltipContent>
      </BaseTooltip>
    </TooltipProvider>
  )
}

export { TooltipTrigger, TooltipProvider }
export { BaseTooltip as TooltipRoot, BaseTooltipContent as TooltipContent }

export { Tooltip, tooltipVariants }
