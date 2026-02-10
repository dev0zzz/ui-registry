'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Switch as BaseSwitch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'

const switchVariants = cva('', {
  variants: {
    size: {
      sm: 'h-4 w-7 [&>span]:h-3 [&>span]:w-3 [&>span]:data-[state=checked]:translate-x-3',
      default: '',
      lg: 'h-6 w-11 [&>span]:h-5 [&>span]:w-5 [&>span]:data-[state=checked]:translate-x-5',
    },
    error: {
      true: 'data-[state=checked]:bg-destructive',
      false: '',
    },
  },
  defaultVariants: {
    size: 'default',
    error: false,
  },
})

export interface SwitchProps
  extends React.ComponentProps<typeof BaseSwitch>,
    VariantProps<typeof switchVariants> {
  ref?: React.Ref<HTMLButtonElement>
}

function Switch({ className, size, error, ref, ...props }: SwitchProps): React.JSX.Element {
  return (
    <BaseSwitch
      ref={ref}
      className={cn(switchVariants({ size, error, className }))}
      {...props}
    />
  )
}

export { Switch, switchVariants }
