'use client'

import * as React from 'react'
import { Badge, type BadgeVariant } from '@/components/atomic/atoms/Badge'
import { cn } from '@/lib/utils'

/**
 * Campaign flag reason options
 */
export type CampaignFlagReason = 'Unbearbeitet' | 'Markiert' | 'Konvertiert' | 'Termin' | 'Kein Potenzial' | string

export interface CampaignFlagBadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Campaign flag reason */
  flag?: CampaignFlagReason
  /** Badge size */
  size?: 'sm' | 'default' | 'lg'
  /** Additional CSS classes */
  className?: string
  /** Ref to the underlying Badge element (React 19) */
  ref?: React.Ref<HTMLDivElement>
}

/**
 * Maps campaign flag reason to Badge variant
 */
function getCampaignFlagVariant(flag?: CampaignFlagReason): BadgeVariant {
  switch (flag) {
    case 'Unbearbeitet':
      return 'default'
    case 'Markiert':
      return 'warning'
    case 'Konvertiert':
      return 'success'
    case 'Termin':
      return 'secondary'
    case 'Kein Potenzial':
      return 'destructive'
    default:
      return 'default'
  }
}

/**
 * CampaignFlagBadge - Displays campaign customer flag with automatic color coding
 *
 * Flags:
 * - Unbearbeitet: default (gray)
 * - Markiert: warning (yellow)
 * - Konvertiert: success (green)
 * - Termin: secondary (muted)
 * - Kein Potenzial: destructive (red)
 */
export function CampaignFlagBadge({ flag, size = 'sm', className, ref, ...props }: CampaignFlagBadgeProps) {
  const variant = getCampaignFlagVariant(flag)
  const label = flag || 'Offen'

  return (
    <Badge ref={ref} variant={variant} size={size} className={cn(className)} {...props}>
      {label}
    </Badge>
  )
}

CampaignFlagBadge.displayName = 'CampaignFlagBadge'

export { getCampaignFlagVariant }
