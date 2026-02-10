'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Badge as BaseBadge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const badgeVariants = cva('', {
  variants: {
    variant: {
      default: '',
      secondary: '',
      destructive: '',
      outline: '',
      success: 'border-transparent bg-success text-success-foreground shadow hover:bg-success/80',
      warning: 'border-transparent bg-warning text-warning-foreground shadow hover:bg-warning/80',
      info: 'border-transparent bg-primary/10 text-primary shadow hover:bg-primary/20',
    },
    size: {
      sm: 'px-2 py-1 text-xs',
      default: '',
      lg: 'px-3 py-1 text-sm',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'default',
  },
})

const baseVariants = ['default', 'secondary', 'destructive', 'outline'] as const
type BaseVariant = (typeof baseVariants)[number]

/** All available badge variants */
export type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>['variant']>

export interface BadgeProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'size'>,
    VariantProps<typeof badgeVariants> {
  ref?: React.Ref<HTMLDivElement>
  icon?: React.ReactNode
  dot?: boolean
}

function Badge({ className, variant, size, icon, dot, children, ref, ...props }: BadgeProps): React.JSX.Element {
  const isBaseVariant = baseVariants.includes(variant as BaseVariant)

  return (
    <BaseBadge
      ref={ref}
      variant={isBaseVariant ? (variant as BaseVariant) : 'outline'}
      className={cn(badgeVariants({ variant: isBaseVariant ? undefined : variant, size }), className)}
      {...props}
    >
      {dot && <span className={cn('h-2 w-2 rounded-full bg-current shrink-0', children && 'mr-1')} />}
      {icon && !dot && <span className={cn('shrink-0', children && 'mr-1')}>{icon}</span>}
      {children}
    </BaseBadge>
  )
}

export { Badge, badgeVariants }
