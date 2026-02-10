'use client'

import * as React from 'react'
import * as ScrollAreaPrimitive from '@radix-ui/react-scroll-area'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

const scrollAreaVariants = cva('relative', {
  variants: {
    /**
     * Preset heights for common use cases.
     * 'auto' lets height be determined by parent/content.
     */
    size: {
      auto: '',
      xs: 'h-24',
      sm: 'h-40',
      default: 'h-64',
      lg: 'h-96',
      xl: 'h-[480px]',
      full: 'h-full',
    },
  },
  defaultVariants: {
    size: 'auto',
  },
})

export interface ScrollAreaProps
  extends React.ComponentPropsWithoutRef<typeof ScrollAreaPrimitive.Root>,
    VariantProps<typeof scrollAreaVariants> {
  ref?: React.Ref<React.ElementRef<typeof ScrollAreaPrimitive.Root>>
  orientation?: 'vertical' | 'horizontal' | 'both'
  showHorizontalScrollbar?: boolean
  viewportClassName?: string
}

function getViewportOverflowClass(orientation?: 'vertical' | 'horizontal' | 'both'): string {
  switch (orientation) {
    case 'both':
      return '!overflow-auto'
    case 'horizontal':
      return '!overflow-x-auto !overflow-y-hidden'
    default:
      return '!overflow-y-auto !overflow-x-hidden'
  }
}

interface ScrollBarProps
  extends React.ComponentPropsWithoutRef<typeof ScrollAreaPrimitive.ScrollAreaScrollbar> {
  ref?: React.Ref<React.ElementRef<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>>
}

function ScrollBar({ ref, className, orientation = 'vertical', ...props }: ScrollBarProps) {
  return (
    <ScrollAreaPrimitive.ScrollAreaScrollbar
      ref={ref}
      orientation={orientation}
      className={cn(
        'flex touch-none select-none transition-colors',
        orientation === 'vertical' &&
          'h-full w-3 border-l border-l-transparent p-[1px]',
        orientation === 'horizontal' &&
          'h-3 flex-col border-t border-t-transparent p-[1px]',
        className
      )}
      {...props}
    >
      <ScrollAreaPrimitive.ScrollAreaThumb className="relative flex-1 rounded-full bg-border" />
    </ScrollAreaPrimitive.ScrollAreaScrollbar>
  )
}

ScrollBar.displayName = 'ScrollBar'

function ScrollArea({
  ref,
  className,
  children,
  size,
  orientation,
  showHorizontalScrollbar = false,
  viewportClassName,
  ...props
}: ScrollAreaProps): React.ReactElement {
  const showBothScrollbars = orientation === 'both' || showHorizontalScrollbar

  return (
    <ScrollAreaPrimitive.Root
      ref={ref}
      className={cn(scrollAreaVariants({ size }), className)}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
        className={cn('h-full w-full rounded-[inherit]', getViewportOverflowClass(orientation), viewportClassName)}
      >
        {children}
      </ScrollAreaPrimitive.Viewport>
      <ScrollBar />
      {showBothScrollbars && <ScrollBar orientation="horizontal" />}
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  )
}

ScrollArea.displayName = 'ScrollArea'

export { ScrollArea, ScrollBar, scrollAreaVariants }
