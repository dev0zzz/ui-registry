'use client'

import * as React from 'react'
import { differenceInMonths } from 'date-fns'
import { Badge, type BadgeVariant } from '@/components/atomic/atoms/Badge'
import { cn } from '@/lib/utils'

// ============================================
// Types
// ============================================

/** Age categories for last purchase */
export type PurchaseAgeCategory = '3M' | '6M' | '9M' | '12M' | '18M' | '24M' | '>24M'

export interface LastPurchaseBadgeProps {
  /** Last purchase date (ISO string, Date object, or null) */
  date: string | Date | null | undefined
  /** Additional CSS classes */
  className?: string
}

// ============================================
// Configuration
// ============================================

interface CategoryConfig {
  label: string
  variant: BadgeVariant
}

/**
 * Traffic light color scheme for purchase age:
 * - Green: Recent (0-3 months)
 * - Yellow: Getting old (3-9 months)
 * - Gold/Orange: Old (9-18 months)
 * - Red: Very old (18+ months)
 */
const CATEGORY_CONFIG: Record<PurchaseAgeCategory, CategoryConfig> = {
  '3M': {
    label: '3M',
    variant: 'success'
  },
  '6M': {
    label: '6M',
    variant: 'warning'
  },
  '9M': {
    label: '9M',
    variant: 'warning'
  },
  '12M': {
    label: '12M',
    variant: 'gold'
  },
  '18M': {
    label: '18M',
    variant: 'gold'
  },
  '24M': {
    label: '24M',
    variant: 'destructive'
  },
  '>24M': {
    label: '>24M',
    variant: 'destructive'
  }
}

// ============================================
// Utility Functions
// ============================================

/**
 * Calculate the purchase age category based on the date.
 * Returns null if no date is provided.
 */
export function getPurchaseAgeCategory(date: string | Date | null | undefined): PurchaseAgeCategory | null {
  if (!date) return null

  const purchaseDate = typeof date === 'string' ? new Date(date) : date

  // Check for invalid date
  if (isNaN(purchaseDate.getTime())) return null

  const monthsAgo = differenceInMonths(new Date(), purchaseDate)

  if (monthsAgo <= 3) return '3M'
  if (monthsAgo <= 6) return '6M'
  if (monthsAgo <= 9) return '9M'
  if (monthsAgo <= 12) return '12M'
  if (monthsAgo <= 18) return '18M'
  if (monthsAgo <= 24) return '24M'
  return '>24M'
}

// ============================================
// Component
// ============================================

/**
 * LastPurchaseBadge - Displays how long ago the last purchase was
 *
 * Uses a traffic-light color scheme:
 * - 🟢 Green (success): 0-3 months (recent)
 * - 🟡 Yellow (warning): 3-9 months (getting old)
 * - 🟠 Gold: 9-18 months (old)
 * - 🔴 Red (destructive): 18+ months (very old)
 *
 * @example
 * ```tsx
 * <LastPurchaseBadge date="2024-06-15" />
 * <LastPurchaseBadge date={new Date('2023-01-01')} />
 * <LastPurchaseBadge date={null} /> // Shows "—"
 * ```
 */
export function LastPurchaseBadge({ date, className }: LastPurchaseBadgeProps): React.JSX.Element {
  const category = getPurchaseAgeCategory(date)

  // No date provided - show dash
  if (!category) {
    return <span className={cn('text-muted-foreground', className)}>—</span>
  }

  const config = CATEGORY_CONFIG[category]

  return (
    <Badge variant={config.variant} size='sm' className={className}>
      {config.label}
    </Badge>
  )
}

LastPurchaseBadge.displayName = 'LastPurchaseBadge'
