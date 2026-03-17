'use client'

import { Badge } from '@/components/atomic/atoms/Badge'
import { CustomerProductFlagOption } from '@/api/dtos/customerFlagDto'
import { getFlagOptionName, getFlagColor } from '@/utilities/flagHelpers'

export interface FlagBadgeProps {
  /** Customer product flag option */
  flag: CustomerProductFlagOption
  /** Badge size */
  size?: 'sm' | 'default' | 'lg'
  /** Additional CSS classes */
  className?: string
}

/**
 * Maps StatusColor to Badge variant
 */
const colorToVariant: Record<string, 'default' | 'secondary' | 'success' | 'warning' | 'destructive' | 'info'> = {
  default: 'default',
  primary: 'info',
  secondary: 'secondary',
  success: 'success',
  warning: 'warning',
  danger: 'destructive'
}

/**
 * FlagBadge - Displays CustomerProductFlag with automatic color coding and label
 *
 * Flags:
 * - Flagged (1): Vorgemerkt (success/green)
 * - Marked (2): Besprochen (info/blue)
 * - Ignored (9): Ignoriert (destructive/red)
 * - Deactivated (8): Deaktiviert (destructive/red)
 * - None (0): Ausstehend (warning/yellow)
 */
export function FlagBadge({ flag, size = 'sm', className }: FlagBadgeProps) {
  const label = getFlagOptionName(flag)
  const color = getFlagColor(flag)
  const variant = colorToVariant[color] ?? 'warning'

  return (
    <Badge variant={variant} size={size} className={className}>
      {label}
    </Badge>
  )
}

FlagBadge.displayName = 'FlagBadge'
