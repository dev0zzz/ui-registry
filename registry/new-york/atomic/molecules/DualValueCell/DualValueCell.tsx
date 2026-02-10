'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Dash } from '@/components/atomic/atoms/Dash'

export interface DualValueCellProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Main value (number to format) */
  mainValue: number | null | undefined
  /** Secondary value (count, subtitle) */
  subtitle?: number | string | null
  /** Formatter for main value */
  mainFormatter?: (val: number) => string
  /** Formatter for subtitle (default: wraps in parentheses with 'x' suffix for numbers) */
  subtitleFormatter?: (val: number | string) => string
  /** Show Dash when both values are empty/zero */
  showDash?: boolean
  /** Size of the Dash when shown */
  dashSize?: 'sm' | 'md' | 'lg'
  /** Additional CSS classes */
  className?: string
  /** Ref to the underlying span element (React 19) */
  ref?: React.Ref<HTMLSpanElement>
}

/**
 * Default main value formatter - formats as German currency (EUR)
 */
const defaultMainFormatter = (val: number): string => {
  return val.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })
}

/**
 * Default subtitle formatter - wraps in parentheses with 'x' suffix for numbers
 */
const defaultSubtitleFormatter = (val: number | string): string => {
  if (typeof val === 'number') {
    return `(${val}x)`
  }
  return `(${val})`
}

/**
 * DualValueCell - Displays a main value with optional subtitle in parentheses.
 *
 * Common pattern for VKM/VKJ columns: "€ 1.234,56 (5x)"
 *
 * @example
 * // Currency with count
 * <DualValueCell mainValue={1234.56} subtitle={5} />
 * // Output: "1.234,56 € (5x)"
 *
 * @example
 * // Custom formatters
 * <DualValueCell
 *   mainValue={100}
 *   subtitle="active"
 *   mainFormatter={(v) => `${v}%`}
 *   subtitleFormatter={(v) => `[${v}]`}
 * />
 * // Output: "100% [active]"
 *
 * @example
 * // Empty values show Dash
 * <DualValueCell mainValue={0} subtitle={0} />
 * // Output: <Dash />
 */
export function DualValueCell({
  mainValue,
  subtitle,
  mainFormatter = defaultMainFormatter,
  subtitleFormatter = defaultSubtitleFormatter,
  showDash = true,
  dashSize = 'sm',
  className,
  ref,
  ...props
}: DualValueCellProps) {
  // Determine if values are "empty"
  const mainEmpty = mainValue === null || mainValue === undefined || mainValue === 0
  const subtitleEmpty = subtitle === null || subtitle === undefined || subtitle === 0 || subtitle === ''

  // Show Dash if both are empty and showDash is true
  if (showDash && mainEmpty && subtitleEmpty) {
    return <Dash size={dashSize} />
  }

  // Format main value
  const formattedMain = !mainEmpty ? mainFormatter(mainValue!) : '—'

  // Format subtitle if present
  const formattedSubtitle = !subtitleEmpty ? subtitleFormatter(subtitle!) : null

  return (
    <span ref={ref} className={cn('tabular-nums', className)} {...props}>
      {formattedMain}
      {formattedSubtitle && <span className="text-muted-foreground ml-1">{formattedSubtitle}</span>}
    </span>
  )
}

DualValueCell.displayName = 'DualValueCell'
