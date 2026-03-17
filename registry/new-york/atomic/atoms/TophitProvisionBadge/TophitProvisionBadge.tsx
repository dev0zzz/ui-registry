'use client'

import { Badge } from '@/components/atomic/atoms/Badge'
import { calculateTophitProvision, getTophitProvisionBadgeVariant } from '@/utilities/tophitProvisionHelpers'
import { cn } from '@/lib/utils'

export interface TophitProvisionBadgeProps {
  /** ROA value as percentage (e.g., 45 for 45%) - TophitProvision will be calculated */
  roa?: number
  /** Direct provision value as percentage (e.g., 1.42 for 1.42%) - skips calculation */
  provision?: number
  /** Badge size - 'xs' for extra small (tooltips, charts), 'sm' default */
  size?: 'xs' | 'sm' | 'default' | 'lg'
  /** Additional CSS classes */
  className?: string
}

/**
 * TophitProvisionBadge - Displays Tophit-Prämie with automatic color coding
 *
 * Gilt NUR für Artikel die im TopHit-Katalog (Printmedien) sind.
 * Die Prüfung ob ein Artikel TopHit ist erfolgt AUSSERHALB dieser Komponente
 * (über `isTopHitArticle()` aus tophitProvisionHelpers).
 *
 * Can accept either:
 * - `roa`: ROA percentage, TophitProvision will be calculated automatically
 * - `provision`: Direct provision percentage value
 *
 * Farbstufen (gleich wie TurboProvision):
 * - < 0%: Verlust (destructive/rot)
 * - >= 8%: Exzellent (rare/lila)
 * - 5-8%: Sehr gut (success/grün)
 * - 2-5%: OK (warning/gelb)
 * - 0-2%: Niedrig (destructive/rot)
 * - 0%: Keine (nicht angezeigt)
 *
 * TophitProvision-Berechnung basiert auf ROA-Tiers:
 * | ROA-Bereich | Basis-Prämie | Steigerung/% |
 * |-------------|-------------|--------------|
 * | 0-45%       | 0%          | 0%           |
 * | 46-60%      | 1,00%       | +0,03%       |
 * | 61-70%      | 1,47%       | +0,05%       |
 * | 71-90%      | 2,02%       | +0,10%       |
 * | 91-100%     | 4,42%       | +0,50%       |
 */
export function TophitProvisionBadge({ roa, provision, size = 'sm', className }: TophitProvisionBadgeProps) {
  const calculatedProvision =
    provision !== undefined ? provision : roa !== undefined ? calculateTophitProvision(roa) : 0

  // Don't render if provision is exactly 0 (negative values are shown as loss indicator)
  if (calculatedProvision === 0) return null

  const variant = getTophitProvisionBadgeVariant(calculatedProvision)

  if (size === 'xs') {
    return (
      <Badge variant={variant} size='sm' className={cn('text-[9px] px-1 py-0 h-4', className)}>
        TH {calculatedProvision.toFixed(2)}%
      </Badge>
    )
  }

  return (
    <Badge variant={variant} size={size} className={className}>
      TH {calculatedProvision.toFixed(2)}%
    </Badge>
  )
}

TophitProvisionBadge.displayName = 'TophitProvisionBadge'
