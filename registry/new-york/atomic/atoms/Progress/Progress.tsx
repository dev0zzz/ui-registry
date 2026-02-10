'use client'

import * as React from 'react'
// Note: We use Radix primitives directly because ui/progress doesn't expose
// the Indicator for variant-based color customization
import * as ProgressPrimitive from '@radix-ui/react-progress'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

const progressVariants = cva('', {
  variants: {
    variant: {
      default: 'relative w-full overflow-hidden rounded-full bg-primary/20',
      success: 'relative w-full overflow-hidden rounded-full bg-success/20',
      warning: 'relative w-full overflow-hidden rounded-full bg-warning/20',
      destructive: 'relative w-full overflow-hidden rounded-full bg-destructive/20',
    },
    size: {
      sm: 'h-1',
      default: 'h-2',
      lg: 'h-3',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'default',
  },
})

const indicatorVariants = cva('', {
  variants: {
    variant: {
      default: 'h-full flex-1 transition-all bg-primary',
      success: 'h-full flex-1 transition-all bg-success',
      warning: 'h-full flex-1 transition-all bg-warning',
      destructive: 'h-full flex-1 transition-all bg-destructive',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
})

export interface ProgressProps
  extends Omit<React.ComponentProps<typeof ProgressPrimitive.Root>, 'value'>,
    VariantProps<typeof progressVariants> {
  ref?: React.Ref<HTMLDivElement>
  value?: number
  indeterminate?: boolean
  showLabel?: boolean
}

function Progress({
  className,
  variant,
  size,
  value,
  indeterminate = false,
  showLabel = false,
  ref,
  ...props
}: ProgressProps): React.ReactElement {
  const indicatorStyle = indeterminate
    ? { animation: 'progress-slide 1.5s ease-in-out infinite' }
    : { transform: `translateX(-${100 - (value || 0)}%)` }

  return (
    <div className="relative">
      {showLabel && !indeterminate && (
        <div className="flex justify-between text-xs text-muted-foreground mb-1">
          <span>Fortschritt</span>
          <span>{Math.round(value ?? 0)}%</span>
        </div>
      )}
      <ProgressPrimitive.Root
        ref={ref}
        value={indeterminate ? undefined : value}
        className={cn(progressVariants({ variant, size }), className)}
        {...props}
      >
        <ProgressPrimitive.Indicator
          className={cn(indicatorVariants({ variant }), indeterminate && 'w-1/3 animate-pulse')}
          style={indicatorStyle}
        />
      </ProgressPrimitive.Root>
    </div>
  )
}

export { Progress, progressVariants }
