'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'

import {
  Popover as BasePopover,
  PopoverAnchor,
  PopoverContent as BasePopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'

const popoverContentVariants = cva('', {
  variants: {
    size: {
      sm: 'w-56 p-3',
      default: '',
      lg: 'w-96 p-6',
      auto: 'w-auto',
    },
  },
  defaultVariants: {
    size: 'default',
  },
})

export interface PopoverContentProps
  extends React.ComponentProps<typeof BasePopoverContent>,
    VariantProps<typeof popoverContentVariants> {
  ref?: React.Ref<HTMLDivElement>
}

function PopoverContent({ className, size, ref, ...props }: PopoverContentProps): React.ReactElement {
  return (
    <BasePopoverContent ref={ref} className={cn(popoverContentVariants({ size }), className)} {...props} />
  )
}

export interface PopoverProps {
  children: React.ReactNode
  content: React.ReactNode
  side?: 'top' | 'right' | 'bottom' | 'left'
  align?: 'start' | 'center' | 'end'
  sideOffset?: number
  size?: 'sm' | 'default' | 'lg' | 'auto'
  className?: string
  open?: boolean
  onOpenChange?: (open: boolean) => void
  modal?: boolean
}

function Popover({
  children,
  content,
  side = 'bottom',
  align = 'center',
  sideOffset = 4,
  size,
  className,
  open,
  onOpenChange,
  modal,
}: PopoverProps): React.ReactElement {
  return (
    <BasePopover open={open} onOpenChange={onOpenChange} modal={modal}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent side={side} align={align} sideOffset={sideOffset} size={size} className={className}>
        {content}
      </PopoverContent>
    </BasePopover>
  )
}

export {
  Popover,
  PopoverAnchor,
  PopoverContent,
  popoverContentVariants,
  BasePopover as PopoverRoot,
  PopoverTrigger,
}
