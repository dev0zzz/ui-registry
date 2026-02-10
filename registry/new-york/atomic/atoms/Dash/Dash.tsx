'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const dashVariants = cva('text-muted-foreground select-none', {
  variants: {
    size: {
      sm: 'text-xs',
      md: 'text-sm',
      lg: 'text-base',
    },
  },
  defaultVariants: {
    size: 'md',
  },
})

export interface DashProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof dashVariants> {
  ref?: React.Ref<HTMLSpanElement>
}

function Dash({ className, size, ref, ...props }: DashProps): React.JSX.Element {
  return (
    <span
      ref={ref}
      className={cn(dashVariants({ size, className }))}
      aria-label="Kein Wert"
      {...props}
    >
      –
    </span>
  )
}

export { Dash, dashVariants }
