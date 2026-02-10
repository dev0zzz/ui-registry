'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

const quickInfoBarVariants = cva(
  'flex w-full text-sm rounded-lg overflow-hidden',
  {
    variants: {
      variant: {
        default: 'bg-card border border-border shadow-sm',
        highlight: 'bg-primary-light border border-primary/30',
        success: 'bg-success-light border border-success/30',
        warning: 'bg-warning-light border border-warning/30',
        muted: 'bg-muted/30 border border-border',
      },
      layout: {
        horizontal: 'flex-row flex-nowrap',
        wrap: 'flex-row flex-wrap',
      },
      visibility: {
        always: '',
        desktop: 'hidden xl:flex',
      },
    },
    defaultVariants: {
      variant: 'default',
      layout: 'horizontal',
      visibility: 'always',
    },
  }
)

export interface QuickInfoBarProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof quickInfoBarVariants> {
  ref?: React.Ref<HTMLDivElement>
  children: React.ReactNode
  toolbar?: React.ReactNode
}

function QuickInfoBar({
  className,
  variant,
  layout,
  visibility,
  children,
  toolbar,
  ref,
  ...props
}: QuickInfoBarProps): React.ReactElement {
  const layoutClass = layout === 'wrap' ? 'flex-wrap' : 'flex-nowrap'

  return (
    <div
      ref={ref}
      className={cn(
        'flex-col',
        quickInfoBarVariants({ variant, layout: undefined, visibility }),
        className
      )}
      {...props}
    >
      <div className={cn('flex w-full items-stretch', layoutClass)}>
        {children}
      </div>

      {toolbar && (
        <div className="w-full px-3 py-2 border-t border-inherit">
          {toolbar}
        </div>
      )}
    </div>
  )
}

QuickInfoBar.displayName = 'QuickInfoBar'

export { QuickInfoBar, quickInfoBarVariants }
