'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import {
  Card as BaseCard,
  CardContent as BaseCardContent,
  CardDescription as BaseCardDescription,
  CardFooter as BaseCardFooter,
  CardHeader as BaseCardHeader,
  CardTitle as BaseCardTitle,
} from '@/components/ui/card'
import { cn } from '@/lib/utils'

const cardVariants = cva('', {
  variants: {
    variant: {
      default: '',
      outline: 'shadow-none',
      ghost: 'border-none shadow-none bg-transparent',
      elevated: 'shadow-lg',
    },
    padding: {
      none: '[&>*]:p-0',
      sm: '[&_.card-header]:p-4 [&_.card-content]:p-4 [&_.card-content]:pt-0 [&_.card-footer]:p-4 [&_.card-footer]:pt-0',
      default: '',
      lg: '[&_.card-header]:p-8 [&_.card-content]:p-8 [&_.card-content]:pt-0 [&_.card-footer]:p-8 [&_.card-footer]:pt-0',
    },
  },
  defaultVariants: {
    variant: 'default',
    padding: 'default',
  },
})

export interface CardProps
  extends React.ComponentProps<typeof BaseCard>,
    VariantProps<typeof cardVariants> {
  ref?: React.Ref<HTMLDivElement>
}

function Card({ className, variant, padding, ref, ...props }: CardProps): React.JSX.Element {
  return (
    <BaseCard
      ref={ref}
      className={cn(cardVariants({ variant, padding }), className)}
      {...props}
    />
  )
}

export interface CardHeaderProps extends React.ComponentProps<typeof BaseCardHeader> {
  ref?: React.Ref<HTMLDivElement>
}

function CardHeader({ className, ref, ...props }: CardHeaderProps): React.JSX.Element {
  return <BaseCardHeader ref={ref} className={cn('card-header', className)} {...props} />
}

export interface CardTitleProps extends React.ComponentProps<typeof BaseCardTitle> {
  ref?: React.Ref<HTMLDivElement>
}

function CardTitle({ className, ref, ...props }: CardTitleProps): React.JSX.Element {
  return <BaseCardTitle ref={ref} className={className} {...props} />
}

export interface CardDescriptionProps extends React.ComponentProps<typeof BaseCardDescription> {
  ref?: React.Ref<HTMLDivElement>
}

function CardDescription({ className, ref, ...props }: CardDescriptionProps): React.JSX.Element {
  return <BaseCardDescription ref={ref} className={className} {...props} />
}

export interface CardContentProps extends React.ComponentProps<typeof BaseCardContent> {
  ref?: React.Ref<HTMLDivElement>
}

function CardContent({ className, ref, ...props }: CardContentProps): React.JSX.Element {
  return <BaseCardContent ref={ref} className={cn('card-content', className)} {...props} />
}

export interface CardFooterProps extends React.ComponentProps<typeof BaseCardFooter> {
  ref?: React.Ref<HTMLDivElement>
}

function CardFooter({ className, ref, ...props }: CardFooterProps): React.JSX.Element {
  return <BaseCardFooter ref={ref} className={cn('card-footer', className)} {...props} />
}

export {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  cardVariants,
}
