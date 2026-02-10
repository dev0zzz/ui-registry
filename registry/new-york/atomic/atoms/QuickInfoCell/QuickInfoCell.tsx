'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

const quickInfoCellVariants = cva('flex flex-col items-start text-left min-w-0', {
  variants: {
    size: {
      sm: '',
      default: '',
      lg: '',
    },
  },
  defaultVariants: {
    size: 'default',
  },
})

const headerVariants = cva('w-full px-2 py-1 text-xs font-medium whitespace-nowrap truncate', {
  variants: {
    size: {
      sm: 'text-xs px-2 py-1',
      default: '',
      lg: 'text-sm px-3 py-2',
    },
    headerStyle: {
      subtle: 'bg-muted/30',
      filled: 'bg-muted border-b border-border',
    },
  },
  defaultVariants: {
    size: 'default',
    headerStyle: 'subtle',
  },
})

const valueVariants = cva(
  'px-2 py-2 text-sm flex items-start justify-start min-h-[32px] max-w-full overflow-hidden',
  {
    variants: {
      size: {
        sm: 'text-xs px-2 py-1 min-h-[24px]',
        default: '',
        lg: 'text-base px-3 py-2 min-h-[40px]',
      },
    },
    defaultVariants: {
      size: 'default',
    },
  }
)

export interface QuickInfoCellProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'>,
    VariantProps<typeof quickInfoCellVariants>,
    VariantProps<typeof headerVariants> {
  ref?: React.Ref<HTMLDivElement>
  header: string
  children: React.ReactNode
  minWidth?: string
  noTruncate?: boolean
  /** Fixed width class (e.g., 'w-14', 'w-16') - disables flex-grow */
  fixedWidth?: string
  /** Flex-grow factor (default: 1). Set to 0 for fixed width columns. */
  flexGrow?: number
}

function QuickInfoCell({
  className,
  header,
  children,
  size,
  headerStyle,
  minWidth,
  noTruncate,
  fixedWidth,
  flexGrow,
  ref,
  ...props
}: QuickInfoCellProps): React.ReactElement {
  // Determine flex class based on fixedWidth/flexGrow
  const flexClass = fixedWidth
    ? `flex-none ${fixedWidth}` // Fixed width: no flex grow
    : flexGrow !== undefined
      ? `flex-[${flexGrow}]` // Custom flex grow
      : 'flex-1' // Default: flex-1

  return (
    <div ref={ref} className={cn(quickInfoCellVariants({ size }), flexClass, minWidth, className)} {...props}>
      <div className={headerVariants({ size, headerStyle })}>{header}</div>
      <div className={valueVariants({ size })}>
        <span className={noTruncate ? 'whitespace-nowrap' : 'break-words'}>{children}</span>
      </div>
    </div>
  )
}

QuickInfoCell.displayName = 'QuickInfoCell'

export { headerVariants, QuickInfoCell, quickInfoCellVariants, valueVariants }
