'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Spinner as BaseSpinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'

const spinnerVariants = cva('', {
  variants: {
    variant: {
      default: '',
      primary: 'text-primary',
      muted: 'text-muted-foreground',
      destructive: 'text-destructive',
      success: 'text-success',
      warning: 'text-warning',
    },
    size: {
      xs: 'size-3',
      sm: 'size-4',
      default: 'size-5',
      lg: 'size-6',
      xl: 'size-8',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'default',
  },
})

export interface SpinnerProps
  extends Omit<React.ComponentProps<typeof BaseSpinner>, 'size'>,
    VariantProps<typeof spinnerVariants> {
  ref?: React.Ref<SVGSVGElement>
  label?: string
}

function Spinner({
  className,
  variant,
  size,
  label = 'Loading',
  ref,
  ...props
}: SpinnerProps): React.JSX.Element {
  return (
    <BaseSpinner
      ref={ref}
      aria-label={label}
      className={cn(spinnerVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export interface SpinnerOverlayProps extends React.HTMLAttributes<HTMLDivElement> {
  ref?: React.Ref<HTMLDivElement>
  size?: SpinnerProps['size']
  variant?: SpinnerProps['variant']
  text?: string
  blur?: boolean
}

function SpinnerOverlay({
  className,
  size = 'lg',
  variant = 'primary',
  text,
  blur = false,
  ref,
  ...props
}: SpinnerOverlayProps): React.JSX.Element {
  return (
    <div
      ref={ref}
      className={cn(
        'absolute inset-0 z-50 flex flex-col items-center justify-center bg-background/80',
        blur && 'backdrop-blur-sm',
        className
      )}
      role="status"
      aria-live="polite"
      {...props}
    >
      <Spinner size={size} variant={variant} />
      {text && (
        <p className="mt-2 text-sm text-muted-foreground">{text}</p>
      )}
    </div>
  )
}

export { Spinner, SpinnerOverlay, spinnerVariants }
