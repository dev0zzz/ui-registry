'use client'

import { Badge } from '@/components/atomic/atoms/Badge'
import { getRoaBadgeVariant } from '@/utilities/roaHelpers'

export interface RoaBadgeProps {
  /** ROA value as percentage (e.g., 45 for 45%) */
  roa: number
  /** Badge size */
  size?: 'sm' | 'default' | 'lg'
  /** Additional CSS classes */
  className?: string
}

/**
 * RoaBadge - Displays ROA (Return on Assets) with automatic color coding
 *
 * Thresholds:
 * - > 60%: Exzellent (rare/purple)
 * - 40-60%: Sehr gut (success/green)
 * - 15-40%: OK (warning/yellow)
 * - < 15%: Schlecht (destructive/red)
 */
export function RoaBadge({ roa, size = 'sm', className }: RoaBadgeProps) {
  if (roa === 0) return null

  const variant = getRoaBadgeVariant(roa)

  return (
    <Badge variant={variant} size={size} className={className}>
      {Math.round(roa)}%
    </Badge>
  )
}

RoaBadge.displayName = 'RoaBadge'
