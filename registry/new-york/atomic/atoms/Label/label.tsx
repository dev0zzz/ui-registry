'use client'

import { cva, type VariantProps } from 'class-variance-authority'

import { Label as BaseLabel } from '@/components/ui/label'
import { cn } from '@/lib/utils'

const labelVariants = cva('', {
  variants: {
    size: {
      sm: 'text-xs',
      default: '',
      lg: 'text-base',
    },
    error: {
      true: 'text-destructive',
      false: '',
    },
  },
  defaultVariants: {
    size: 'default',
    error: false,
  },
})

export interface LabelProps
  extends React.ComponentProps<typeof BaseLabel>,
    VariantProps<typeof labelVariants> {
  ref?: React.Ref<HTMLLabelElement>
  required?: boolean
  optional?: boolean
  requiredIndicator?: React.ReactNode
  optionalText?: string
}

function Label({
  className,
  size,
  error,
  required,
  optional,
  requiredIndicator = '*',
  optionalText = '(optional)',
  children,
  ref,
  ...props
}: LabelProps): React.ReactElement {
  return (
    <BaseLabel ref={ref} className={cn(labelVariants({ size, error, className }))} {...props}>
      {children}
      {required && (
        <span className="ml-1 text-destructive" aria-hidden="true">
          {requiredIndicator}
        </span>
      )}
      {optional && !required && (
        <span className="ml-1 text-muted-foreground font-normal">{optionalText}</span>
      )}
    </BaseLabel>
  )
}

export { Label, labelVariants }
