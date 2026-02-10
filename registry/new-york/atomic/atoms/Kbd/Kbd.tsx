'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'

import { Kbd as BaseKbd, KbdGroup as BaseKbdGroup } from '@/components/ui/kbd'
import { cn } from '@/lib/utils'

const kbdVariants = cva('', {
  variants: {
    variant: {
      default: '',
      outline: 'bg-transparent border border-border',
      ghost: 'bg-transparent text-foreground',
    },
    size: {
      sm: 'h-4 min-w-4 text-xs px-1',
      default: '',
      lg: 'h-6 min-w-6 text-sm px-2',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'default',
  },
})

export type KbdProps = React.ComponentProps<'kbd'> &
  VariantProps<typeof kbdVariants> & {
    ref?: React.Ref<HTMLElement>
  }

function Kbd({ className, variant, size, ref, ...props }: KbdProps): React.ReactElement {
  return (
    <BaseKbd ref={ref} className={cn(kbdVariants({ variant, size, className }))} {...props} />
  )
}

export type KbdGroupProps = React.ComponentProps<'kbd'> & {
  ref?: React.Ref<HTMLElement>
  separator?: React.ReactNode
}

function KbdGroup({ className, separator, children, ref, ...props }: KbdGroupProps): React.ReactElement {
  const childrenWithSeparator = React.useMemo(() => {
    if (!separator) return children

    const childArray = React.Children.toArray(children)
    return childArray.reduce<React.ReactNode[]>((acc, child, index) => {
      if (index > 0) {
        acc.push(
          <span key={`sep-${index}`} className="text-muted-foreground text-xs">
            {separator}
          </span>
        )
      }
      acc.push(child)
      return acc
    }, [])
  }, [children, separator])

  return (
    <BaseKbdGroup ref={ref as React.Ref<HTMLDivElement>} className={cn(className)} {...props}>
      {childrenWithSeparator}
    </BaseKbdGroup>
  )
}

export { Kbd, KbdGroup, kbdVariants }
