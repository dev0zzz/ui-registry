'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const skeletonVariants = cva('animate-pulse rounded-md bg-muted', {
  variants: {
    variant: {
      text: 'h-4 w-full',
      circle: 'rounded-full',
      rect: '',
      avatar: 'h-10 w-10 rounded-full',
      button: 'h-10 w-24',
      card: 'h-32 w-full rounded-lg',
    },
    size: {
      xs: '',
      sm: '',
      default: '',
      lg: '',
      xl: '',
    },
  },
  compoundVariants: [
    { variant: 'text', size: 'xs', className: 'h-3' },
    { variant: 'text', size: 'sm', className: 'h-4' },
    { variant: 'text', size: 'default', className: 'h-4' },
    { variant: 'text', size: 'lg', className: 'h-5' },
    { variant: 'text', size: 'xl', className: 'h-6' },
    { variant: 'circle', size: 'xs', className: 'h-6 w-6' },
    { variant: 'circle', size: 'sm', className: 'h-8 w-8' },
    { variant: 'circle', size: 'default', className: 'h-10 w-10' },
    { variant: 'circle', size: 'lg', className: 'h-12 w-12' },
    { variant: 'circle', size: 'xl', className: 'h-16 w-16' },
    { variant: 'avatar', size: 'xs', className: 'h-6 w-6' },
    { variant: 'avatar', size: 'sm', className: 'h-8 w-8' },
    { variant: 'avatar', size: 'default', className: 'h-10 w-10' },
    { variant: 'avatar', size: 'lg', className: 'h-12 w-12' },
    { variant: 'avatar', size: 'xl', className: 'h-16 w-16' },
    { variant: 'button', size: 'sm', className: 'h-8 w-20' },
    { variant: 'button', size: 'default', className: 'h-10 w-24' },
    { variant: 'button', size: 'lg', className: 'h-11 w-28' },
  ],
  defaultVariants: {
    variant: 'rect',
    size: 'default',
  },
})

export interface SkeletonProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof skeletonVariants> {
  ref?: React.Ref<HTMLDivElement>
  lines?: number
  width?: string | number
  height?: string | number
}

function Skeleton({
  className,
  variant,
  size,
  lines = 1,
  width,
  height,
  style,
  ref,
  ...props
}: SkeletonProps): React.JSX.Element {
  const customStyle: React.CSSProperties = {
    ...style,
    ...(width !== undefined && { width: typeof width === 'number' ? `${width}px` : width }),
    ...(height !== undefined && { height: typeof height === 'number' ? `${height}px` : height }),
  }

  const hasCustomStyle = width !== undefined || height !== undefined || style

  if (variant === 'text' && lines > 1) {
    return (
      <div className="space-y-2">
        {Array.from({ length: lines }).map((_, i) => (
          <div
            key={i}
            className={cn(
              skeletonVariants({ variant, size }),
              i === lines - 1 && 'w-4/5',
              i !== lines - 1 && className
            )}
            style={i === lines - 1 ? undefined : (hasCustomStyle ? customStyle : undefined)}
            {...props}
          />
        ))}
      </div>
    )
  }

  return (
    <div
      ref={ref}
      className={cn(skeletonVariants({ variant, size }), className)}
      style={hasCustomStyle ? customStyle : undefined}
      {...props}
    />
  )
}

export { Skeleton, skeletonVariants }
