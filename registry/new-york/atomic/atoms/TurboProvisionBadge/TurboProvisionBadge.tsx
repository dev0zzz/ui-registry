'use client'

import { Badge } from '@/components/atomic/atoms/Badge'
import { calculateTurboProvision, getTurboProvisionBadgeVariant } from '@/utilities/turboProvisionHelpers'
import { cn } from '@/lib/utils'

export interface TurboProvisionBadgeProps {
  /** ROA value as percentage (e.g., 45 for 45%) - TurboProvision will be calculated */
  roa?: number
  /** Direct provision value as percentage (e.g., 4.0 for 4%) - skips calculation */
  provision?: number
  /** Badge size - 'xs' for extra small (tooltips, charts), 'sm' default */
  size?: 'xs' | 'sm' | 'default' | 'lg'
  /** Additional CSS classes */
  className?: string
}

/**
 * TurboProvisionBadge - Displays TurboProvision (Mitarbeiter-Provision) with automatic color coding
 *
 * Can accept either:
 * - `roa`: ROA percentage, TurboProvision will be calculated automatically
 * - `provision`: Direct provision percentage value
 *
 * Farbstufen:
 * - < 0%: Verlust (destructive/rot) - theoretischer Verlust bei Verkauf unter EK
 * - >= 8%: Exzellent (rare/lila)
 * - 5-8%: Sehr gut (success/grün)
 * - 2-5%: OK (warning/gelb)
 * - 0-2%: Niedrig (destructive/rot)
 * - 0%: Keine (nicht angezeigt)
 *
 * TurboProvision-Berechnung basiert auf ROA-Tiers (Firmenstandard):
 * | ROA-Bereich | Basis-Provision | Steigerung/% |
 * |-------------|-----------------|--------------|
 * | < 0%        | ROA * 0.1       | (Verlust)    |
 * | 0-9%        | 0%              | 0%           |
 * | 10-45%      | 0.5%            | +0.10%       |
 * | 46-60%      | 4.05%           | +0.05%       |
 * | 61-70%      | 4.83%           | +0.08%       |
 * | 71-90%      | 5.65%           | +0.10%       |
 * | 91-100%     | 8.05%           | +0.50%       |
 */
export function TurboProvisionBadge({ roa, provision, size = 'sm', className }: TurboProvisionBadgeProps) {
  // Calculate provision from ROA if not directly provided
  const calculatedProvision = provision !== undefined ? provision : roa !== undefined ? calculateTurboProvision(roa) : 0

  // Don't render if provision is exactly 0 (negative values are shown as loss indicator)
  if (calculatedProvision === 0) return null

  const variant = getTurboProvisionBadgeVariant(calculatedProvision)

  // Extra small size: custom styling for compact display
  if (size === 'xs') {
    return (
      <Badge variant={variant} size='sm' className={cn('text-[9px] px-1 py-0 h-4', className)}>
        TP {calculatedProvision.toFixed(2)}%
      </Badge>
    )
  }

  return (
    <Badge variant={variant} size={size} className={className}>
      TP {calculatedProvision.toFixed(2)}%
    </Badge>
  )
}

TurboProvisionBadge.displayName = 'TurboProvisionBadge'
