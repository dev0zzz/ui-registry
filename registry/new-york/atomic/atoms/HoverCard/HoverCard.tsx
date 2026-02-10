'use client'

import * as React from 'react'

import { cva, type VariantProps } from 'class-variance-authority'

import {
  HoverCard as BaseHoverCard,
  HoverCardContent as BaseHoverCardContent,
  HoverCardTrigger as BaseHoverCardTrigger,
} from '@/components/ui/hover-card'
import { cn } from '@/lib/utils'

const hoverCardContentVariants = cva('', {
  variants: {
    size: {
      sm: 'w-48 p-3',
      default: '',
      lg: 'w-80 p-4',
    },
  },
  defaultVariants: {
    size: 'default',
  },
})

export interface HoverCardContentProps
  extends React.ComponentProps<typeof BaseHoverCardContent>,
    VariantProps<typeof hoverCardContentVariants> {
  ref?: React.Ref<HTMLDivElement>
}

export interface HoverCardProps {
  children: React.ReactNode
  content: React.ReactNode
  side?: 'top' | 'right' | 'bottom' | 'left'
  align?: 'start' | 'center' | 'end'
  sideOffset?: number
  size?: 'sm' | 'default' | 'lg'
  className?: string
  openDelay?: number
  closeDelay?: number
}

const HoverCardRoot = BaseHoverCard
const HoverCardTrigger = BaseHoverCardTrigger

function HoverCardContent({
  className,
  size,
  ref,
  ...props
}: HoverCardContentProps): React.JSX.Element {
  return (
    <BaseHoverCardContent
      ref={ref}
      className={cn(hoverCardContentVariants({ size }), className)}
      {...props}
    />
  )
}

function HoverCard({
  children,
  content,
  side = 'bottom',
  align = 'center',
  sideOffset = 4,
  size,
  className,
  openDelay = 200,
  closeDelay = 100,
}: HoverCardProps): React.JSX.Element {
  return (
    <HoverCardRoot openDelay={openDelay} closeDelay={closeDelay}>
      <HoverCardTrigger asChild>{children}</HoverCardTrigger>
      <HoverCardContent
        side={side}
        align={align}
        sideOffset={sideOffset}
        size={size}
        className={className}
      >
        {content}
      </HoverCardContent>
    </HoverCardRoot>
  )
}

export {
  HoverCard,
  HoverCardContent,
  hoverCardContentVariants,
  HoverCardRoot,
  HoverCardTrigger,
}
