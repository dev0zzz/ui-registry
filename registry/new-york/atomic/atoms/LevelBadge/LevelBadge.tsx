'use client'

import * as React from 'react'
import { Badge, type BadgeProps } from '@/components/atomic/atoms/Badge'

type BadgeSize = NonNullable<BadgeProps['size']>

/**
 * Level variant type - subset of BadgeProps variants used for customer/contact levels
 */
export type LevelBadgeVariant = 'secondary' | 'platinum' | 'gold' | 'silver' | 'bronze'

export interface LevelBadgeProps {
  /** Customer/Contact level (A, B, C, D, E or Platin, Gold, Silber, Bronze) */
  level: string | undefined | null
  /** Badge size */
  size?: BadgeSize
  /** Additional CSS classes */
  className?: string
}

/**
 * Maps level values to metallic badge variants
 *
 * Supports:
 * - Letter format: A, B, C, D, E
 * - Word format: Platin, Gold, Silber, Bronze
 */
function getLevelVariant(level: string | undefined | null): LevelBadgeVariant {
  if (!level) return 'secondary'

  const normalized = level.toUpperCase()

  // Letter format (A, B, C, D)
  if (normalized === 'A') return 'platinum'
  if (normalized === 'B') return 'gold'
  if (normalized === 'C') return 'silver'
  if (normalized === 'D') return 'bronze'

  // Word format (Platin, Gold, Silber, Bronze)
  if (normalized.includes('PLATIN')) return 'platinum'
  if (normalized.includes('GOLD')) return 'gold'
  if (normalized.includes('SILBER')) return 'silver'
  if (normalized.includes('BRONZE')) return 'bronze'

  // E and others
  return 'secondary'
}

/**
 * Gets the display label for a level
 * Normalizes letter codes to German words for consistency
 */
function getLevelLabel(level: string | undefined | null): string {
  if (!level) return ''

  // Already a word format, return as-is
  const lower = level.toLowerCase()
  if (lower.includes('platin') || lower.includes('gold') || lower.includes('silber') || lower.includes('bronze')) {
    return level
  }

  // Return letter as-is (A, B, C, D, E)
  return level
}

/**
 * LevelBadge - Displays customer/contact levels with metallic styling
 *
 * Automatically maps level values to appropriate metallic badge variants:
 * - A / Platin → platinum (white metallic)
 * - B / Gold → gold (gold metallic)
 * - C / Silber → silver (silver metallic)
 * - D / Bronze → bronze (bronze metallic)
 * - E / other → secondary (gray)
 *
 * @example
 * ```tsx
 * // Letter format (common for customer levels)
 * <LevelBadge level="A" />  // Platinum
 * <LevelBadge level="B" />  // Gold
 * <LevelBadge level="C" />  // Silver
 * <LevelBadge level="D" />  // Bronze
 * <LevelBadge level="E" />  // Secondary
 *
 * // Word format (common for contact levels)
 * <LevelBadge level="Platin" />   // Platinum
 * <LevelBadge level="Gold" />     // Gold
 * <LevelBadge level="Silber" />   // Silver
 * <LevelBadge level="Bronze" />   // Bronze
 * ```
 */
export function LevelBadge({ level, size = 'sm', className }: LevelBadgeProps): React.ReactNode {
  if (!level) return null

  const variant = getLevelVariant(level)
  const label = getLevelLabel(level)

  return (
    <Badge variant={variant} size={size} className={className}>
      {label}
    </Badge>
  )
}

LevelBadge.displayName = 'LevelBadge'

export { getLevelVariant }
