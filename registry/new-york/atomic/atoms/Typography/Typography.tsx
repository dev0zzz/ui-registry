import { cn } from '@/lib/utils'
import { cva, type VariantProps } from 'class-variance-authority'
import React from 'react'

const typographyVariants = cva('', {
  variants: {
    variant: {
      h1: 'scroll-m-20 text-4xl font-extrabold tracking-tight lg:text-5xl',
      h2: 'scroll-m-20 border-b pb-2 text-3xl font-semibold tracking-tight first:mt-0',
      h3: 'scroll-m-20 text-2xl font-semibold tracking-tight',
      h4: 'scroll-m-20 text-xl font-semibold tracking-tight',
      p: 'leading-7 [&:not(:first-child)]:mt-6',
      lead: 'text-xl text-muted-foreground',
      large: 'text-lg font-semibold',
      small: 'text-sm font-medium leading-none',
      muted: 'text-sm text-muted-foreground',
      blockquote: 'mt-6 border-l-2 pl-6 italic',
    },
  },
  defaultVariants: {
    variant: 'p',
  },
})

export interface TypographyProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof typographyVariants> {
  as?: React.ElementType
  ref?: React.Ref<HTMLElement>
}

export const Typography: React.FC<TypographyProps> = ({
  className,
  variant,
  as,
  ref,
  ...props
}) => {
  const Component = (as || (variant === 'p' ? 'p' : variant === 'blockquote' ? 'blockquote' : 'div')) as React.ElementType

  return (
    <Component
      ref={ref}
      className={cn(typographyVariants({ variant }), className)}
      {...props}
    />
  )
}

Typography.displayName = 'Typography'

export { typographyVariants }
