'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'

import { RadioGroup as BaseRadioGroup, RadioGroupItem as BaseRadioGroupItem } from '@/components/ui/radio-group'
import { cn } from '@/lib/utils'

import { Label } from '../Label'

const radioGroupVariants = cva('', {
  variants: {
    orientation: {
      vertical: 'grid gap-2',
      horizontal: 'flex flex-wrap gap-4',
    },
  },
  defaultVariants: {
    orientation: 'vertical',
  },
})

const radioItemVariants = cva('', {
  variants: {
    size: {
      sm: 'h-4 w-4 [&_svg]:h-3 [&_svg]:w-3',
      default: 'h-4 w-4 [&_svg]:h-4 [&_svg]:w-4',
      lg: 'h-5 w-5 [&_svg]:h-4 [&_svg]:w-4',
    },
    error: {
      true: 'border-destructive text-destructive focus-visible:ring-destructive',
      false: '',
    },
  },
  defaultVariants: {
    size: 'default',
    error: false,
  },
})

export interface RadioGroupProps
  extends Omit<React.ComponentProps<typeof BaseRadioGroup>, 'orientation'>,
    VariantProps<typeof radioGroupVariants> {
  ref?: React.Ref<HTMLDivElement>
}

function RadioGroup({ className, orientation = 'vertical', ref, ...props }: RadioGroupProps): React.ReactElement {
  return <BaseRadioGroup ref={ref} className={cn(radioGroupVariants({ orientation }), className)} {...props} />
}

export interface RadioGroupItemProps
  extends React.ComponentProps<typeof BaseRadioGroupItem>,
    VariantProps<typeof radioItemVariants> {
  ref?: React.Ref<HTMLButtonElement>
  label?: string
}

function RadioGroupItem({
  className,
  size,
  error,
  label,
  id,
  ref,
  ...props
}: RadioGroupItemProps): React.ReactElement {
  const generatedId = React.useId()
  const itemId = id ?? generatedId

  if (label) {
    return (
      <div className="flex items-center gap-2">
        <BaseRadioGroupItem
          ref={ref}
          id={itemId}
          className={cn(radioItemVariants({ size, error }), className)}
          {...props}
        />
        <Label htmlFor={itemId} size={size} error={error ?? undefined} className="cursor-pointer font-normal">
          {label}
        </Label>
      </div>
    )
  }

  return (
    <BaseRadioGroupItem ref={ref} id={itemId} className={cn(radioItemVariants({ size, error }), className)} {...props} />
  )
}

export { RadioGroup, radioGroupVariants, RadioGroupItem, radioItemVariants }
