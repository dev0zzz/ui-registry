'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import type { JSX, ReactNode } from 'react'

import { Dash } from '@/components/atomic/atoms/Dash'
import { cn } from '@/lib/utils'

// ============================================
// Variants
// ============================================

const labelValueVariants = cva('flex items-center', {
  variants: {
    orientation: {
      horizontal: 'flex-row gap-2',
      vertical: 'flex-col items-start gap-1',
    },
    size: {
      sm: 'text-xs',
      default: 'text-sm',
      lg: 'text-base',
    },
  },
  defaultVariants: {
    orientation: 'horizontal',
    size: 'default',
  },
})

// ============================================
// Types
// ============================================

export interface LabelValueProps extends VariantProps<typeof labelValueVariants> {
  /** Label text */
  label: string
  /** Value to display (string or JSX element) */
  value?: string | ReactNode
  /** Additional children to render after the value */
  children?: ReactNode
  /** Show Dash when value is empty (default: true) */
  showDash?: boolean
  /** Additional class names */
  className?: string
  /** Class names for the label */
  labelClassName?: string
  /** Class names for the value */
  valueClassName?: string
}

// ============================================
// Component
// ============================================

/**
 * LabelValue - Displays a label with its corresponding value
 *
 * A simple molecule for displaying key-value pairs with consistent styling.
 * Shows a dash placeholder when value is empty.
 *
 * @example
 * ```tsx
 * <LabelValue label="Name" value="Max Mustermann" />
 * <LabelValue label="Email" value={<a href="mailto:...">{email}</a>} />
 * <LabelValue label="Status" /> // Shows dash
 * ```
 */
export function LabelValue({
  label,
  value,
  children,
  showDash = true,
  orientation,
  size,
  className,
  labelClassName,
  valueClassName,
}: LabelValueProps): JSX.Element {
  // Check if value is empty (null, undefined, empty string, or '0')
  const isEmpty = value === undefined || value === null || value === '' || value === '0'
  const shouldShowDash = isEmpty && showDash

  return (
    <div className={cn(labelValueVariants({ orientation, size }), className)}>
      <span className={cn('text-muted-foreground', labelClassName)}>{label}:</span>
      <span className={cn('font-semibold flex gap-1 items-center', valueClassName)}>
        {shouldShowDash ? (
          <Dash />
        ) : (
          <>
            {value}
            {children}
          </>
        )}
      </span>
    </div>
  )
}
