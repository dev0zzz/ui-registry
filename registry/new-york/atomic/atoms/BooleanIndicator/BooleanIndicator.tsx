'use client'

import * as React from 'react'
import { Check, X } from 'lucide-react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const booleanIndicatorVariants = cva('mx-auto', {
  variants: {
    size: {
      sm: 'h-3 w-3',
      default: 'h-4 w-4',
      lg: 'h-5 w-5',
    },
  },
  defaultVariants: {
    size: 'default',
  },
})

export interface BooleanIndicatorProps extends VariantProps<typeof booleanIndicatorVariants> {
  /** Value to display - accepts various boolean representations */
  value: boolean | 'J' | 'N' | '1' | '0' | 0 | 1 | null | undefined
  /** Whether to show X icon for false values (default: true) */
  showFalse?: boolean
  /** Additional CSS classes */
  className?: string
}

/**
 * Normalizes various boolean representations to a boolean value
 */
function normalizeBoolean(value: BooleanIndicatorProps['value']): boolean {
  if (value === true || value === 'J' || value === '1' || value === 1) {
    return true
  }
  return false
}

/**
 * BooleanIndicator - Displays boolean values with Check/X icons
 *
 * Accepts various boolean representations:
 * - `true`, `'J'`, `'1'`, `1` → Check icon (success)
 * - `false`, `'N'`, `'0'`, `0`, `null`, `undefined` → X icon (muted)
 *
 * @example
 * ```tsx
 * // Basic usage
 * <BooleanIndicator value={true} />
 *
 * // With German-style values
 * <BooleanIndicator value="J" />  // Shows Check
 * <BooleanIndicator value="N" />  // Shows X
 *
 * // Hide false indicator
 * <BooleanIndicator value={false} showFalse={false} />  // Renders nothing
 *
 * // Different sizes
 * <BooleanIndicator value={true} size="sm" />
 * <BooleanIndicator value={true} size="lg" />
 * ```
 */
export function BooleanIndicator({
  value,
  size = 'default',
  showFalse = true,
  className,
}: BooleanIndicatorProps): React.ReactNode {
  const isActive = normalizeBoolean(value)

  // If not active and showFalse is false, render nothing
  if (!isActive && !showFalse) {
    return null
  }

  const iconClassName = cn(booleanIndicatorVariants({ size }), className)

  if (isActive) {
    return <Check className={cn(iconClassName, 'text-success')} />
  }

  return <X className={cn(iconClassName, 'text-muted-foreground')} />
}

BooleanIndicator.displayName = 'BooleanIndicator'

export { booleanIndicatorVariants }
