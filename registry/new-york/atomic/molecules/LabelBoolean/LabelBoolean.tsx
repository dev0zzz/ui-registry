'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Check, X } from 'lucide-react'
import type { JSX, ReactNode } from 'react'

import { cn } from '@/lib/utils'

// ============================================
// Variants
// ============================================

const labelBooleanVariants = cva('flex items-center gap-2', {
  variants: {
    size: {
      sm: 'text-xs',
      default: 'text-sm',
      lg: 'text-base',
    },
  },
  defaultVariants: {
    size: 'default',
  },
})

const iconContainerVariants = cva(
  'flex items-center justify-center rounded-full border',
  {
    variants: {
      value: {
        true: 'border-success text-success',
        false: 'border-destructive text-destructive',
      },
      size: {
        sm: 'h-5 w-5',
        default: 'h-6 w-6',
        lg: 'h-7 w-7',
      },
    },
    defaultVariants: {
      value: false,
      size: 'default',
    },
  }
)

const iconSizeMap = {
  sm: 12,
  default: 14,
  lg: 16,
} as const

// ============================================
// Types
// ============================================

export interface LabelBooleanProps extends VariantProps<typeof labelBooleanVariants> {
  /** Label text */
  label: string
  /** Boolean value to display */
  value?: boolean
  /** Show the icon (default: true) */
  showIcon?: boolean
  /** Additional children to render */
  children?: ReactNode
  /** Additional class names */
  className?: string
}

// ============================================
// Component
// ============================================

/**
 * LabelBoolean - Displays a label with a boolean indicator
 *
 * Shows a label with a circular icon (check/X) indicating true/false state.
 * Uses semantic colors (success/destructive) for visual feedback.
 *
 * @example
 * ```tsx
 * <LabelBoolean label="Welcome10 Gutschein" value={true} />
 * <LabelBoolean label="Aktiv" value={false} />
 * ```
 */
export function LabelBoolean({
  label,
  value = false,
  showIcon = true,
  children,
  size = 'default',
  className,
}: LabelBooleanProps): JSX.Element {
  const iconSize = iconSizeMap[size || 'default']
  const Icon = value ? Check : X

  return (
    <div className={cn(labelBooleanVariants({ size }), className)}>
      <span className="text-muted-foreground">{label}:</span>
      {showIcon && (
        <div className={iconContainerVariants({ value, size })}>
          <Icon size={iconSize} strokeWidth={2.5} />
        </div>
      )}
      {children}
    </div>
  )
}
