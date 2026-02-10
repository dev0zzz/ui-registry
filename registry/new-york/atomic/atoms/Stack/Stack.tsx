'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const stackVariants = cva(
  'flex flex-col',
  {
    variants: {
      gap: {
        none: 'gap-0',
        xs: 'gap-2',
        sm: 'gap-3',
        md: 'gap-4',
        lg: 'gap-6',
        xl: 'gap-8',
      },
      align: {
        start: 'items-start',
        center: 'items-center',
        end: 'items-end',
        stretch: 'items-stretch',
      },
    },
    defaultVariants: {
      gap: 'md',
      align: 'stretch',
    },
  }
)

export type StackProps = React.HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof stackVariants>

export function Stack({ className, gap, align, ...props }: StackProps) {
  return (
    <div className={cn(stackVariants({ gap, align }), className)} {...props} />
  )
}

export { stackVariants }
