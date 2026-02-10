'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { ChevronDown } from 'lucide-react'
import {
  Collapsible as BaseCollapsible,
  CollapsibleTrigger as BaseCollapsibleTrigger,
  CollapsibleContent as BaseCollapsibleContent,
} from '@/components/ui/collapsible'
import { cn } from '@/lib/utils'

const collapsibleVariants = cva('', {
  variants: {
    variant: {
      default: '',
      bordered: 'rounded-lg border border-border',
      card: 'rounded-lg border border-border bg-card shadow-sm',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
})

const collapsibleTriggerVariants = cva(
  'flex w-full items-center justify-between text-left transition-colors',
  {
    variants: {
      variant: {
        default: 'hover:text-foreground/80',
        ghost: 'rounded-md px-2 py-2 hover:bg-accent hover:text-accent-foreground',
        subtle: 'text-muted-foreground hover:text-foreground',
      },
      size: {
        sm: 'text-sm py-1',
        default: 'py-2',
        lg: 'text-lg py-3',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

const collapsibleContentVariants = cva(
  'overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down',
  {
    variants: {
      spacing: {
        none: '',
        sm: 'pt-1',
        default: 'pt-2',
        lg: 'pt-4',
      },
    },
    defaultVariants: {
      spacing: 'default',
    },
  }
)

export interface CollapsibleProps
  extends React.ComponentProps<typeof BaseCollapsible>,
    VariantProps<typeof collapsibleVariants> {
  ref?: React.Ref<HTMLDivElement>
}

function Collapsible({ className, variant, ref, ...props }: CollapsibleProps): React.JSX.Element {
  return (
    <BaseCollapsible
      ref={ref}
      className={cn(collapsibleVariants({ variant, className }))}
      {...props}
    />
  )
}

export interface CollapsibleTriggerProps
  extends React.ComponentProps<typeof BaseCollapsibleTrigger>,
    VariantProps<typeof collapsibleTriggerVariants> {
  ref?: React.Ref<HTMLButtonElement>
  /**
   * Whether to show the chevron icon
   * @default true
   */
  showIcon?: boolean
  /**
   * Position of the icon
   * @default 'right'
   */
  iconPosition?: 'left' | 'right'
}

function CollapsibleTrigger({
  className,
  variant,
  size,
  showIcon = true,
  iconPosition = 'right',
  children,
  ref,
  ...props
}: CollapsibleTriggerProps): React.JSX.Element {
  const icon = showIcon && (
    <ChevronDown
      className={cn(
        'size-4 shrink-0 text-muted-foreground transition-transform duration-200',
        'group-data-[state=open]/collapsible:rotate-180'
      )}
    />
  )

  return (
    <BaseCollapsibleTrigger
      ref={ref}
      className={cn(
        'group/collapsible',
        collapsibleTriggerVariants({ variant, size, className })
      )}
      {...props}
    >
      {iconPosition === 'left' && icon}
      <span className="flex-1">{children}</span>
      {iconPosition === 'right' && icon}
    </BaseCollapsibleTrigger>
  )
}

export interface CollapsibleContentProps
  extends React.ComponentProps<typeof BaseCollapsibleContent>,
    VariantProps<typeof collapsibleContentVariants> {
  ref?: React.Ref<HTMLDivElement>
}

function CollapsibleContent({
  className,
  spacing,
  ref,
  ...props
}: CollapsibleContentProps): React.JSX.Element {
  return (
    <BaseCollapsibleContent
      ref={ref}
      className={cn(collapsibleContentVariants({ spacing, className }))}
      {...props}
    />
  )
}

export {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
  collapsibleVariants,
  collapsibleTriggerVariants,
  collapsibleContentVariants,
}
