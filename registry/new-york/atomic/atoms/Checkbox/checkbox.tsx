'use client'

import { cva, type VariantProps } from 'class-variance-authority'
import { Checkbox as BaseCheckbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'

const checkboxVariants = cva('', {
  variants: {
    size: {
      sm: 'h-4 w-4',
      default: '',
      lg: 'h-5 w-5',
    },
    error: {
      true: 'border-destructive data-[state=checked]:bg-destructive',
      false: '',
    },
  },
  defaultVariants: {
    size: 'default',
    error: false,
  },
})

export interface CheckboxProps
  extends React.ComponentProps<typeof BaseCheckbox>,
    VariantProps<typeof checkboxVariants> {
  ref?: React.Ref<HTMLButtonElement>
}

function Checkbox({
  className,
  size,
  error,
  ref,
  ...props
}: CheckboxProps) {
  return (
    <BaseCheckbox
      ref={ref}
      className={cn(checkboxVariants({ size, error, className }))}
      {...props}
    />
  )
}

export { Checkbox, checkboxVariants }
