'use client'

import { cva, type VariantProps } from 'class-variance-authority'

import { Separator as BaseSeparator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'

const separatorVariants = cva('', {
  variants: {
    variant: {
      default: '',
      muted: 'bg-muted',
      accent: 'bg-primary',
      dashed: 'bg-transparent border-border border-dashed [&[data-orientation=horizontal]]:border-t [&[data-orientation=vertical]]:border-l',
    },
    spacing: {
      none: '',
      sm: '[&[data-orientation=horizontal]]:my-2 [&[data-orientation=vertical]]:mx-2',
      default: '[&[data-orientation=horizontal]]:my-4 [&[data-orientation=vertical]]:mx-4',
      lg: '[&[data-orientation=horizontal]]:my-6 [&[data-orientation=vertical]]:mx-6',
    },
  },
  defaultVariants: {
    variant: 'default',
    spacing: 'none',
  },
})

export interface SeparatorProps
  extends React.ComponentProps<typeof BaseSeparator>,
    VariantProps<typeof separatorVariants> {
  ref?: React.Ref<HTMLDivElement>
}

function Separator({
  className,
  variant,
  spacing,
  ref,
  ...props
}: SeparatorProps): React.ReactElement {
  return (
    <BaseSeparator
      ref={ref}
      className={cn(separatorVariants({ variant, spacing, className }))}
      {...props}
    />
  )
}

export { Separator, separatorVariants }
