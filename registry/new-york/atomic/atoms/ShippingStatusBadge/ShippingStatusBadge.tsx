'use client'

import * as React from 'react'
import { Badge, type BadgeProps } from '@/components/atomic/atoms/Badge'
import { Dash } from '@/components/atomic/atoms/Dash'

type BadgeSize = NonNullable<BadgeProps['size']>

/** Keywords that indicate unavailable status */
const NOT_AVAILABLE_KEYWORDS = ['nicht lagernd', 'nicht verfügbar']

export interface ShippingStatusBadgeProps {
  /** Shipping status text */
  status: string | undefined | null
  /** Badge size */
  size?: BadgeSize
  /** Whether to show Dash when status is empty */
  showDash?: boolean
  /** Additional CSS classes */
  className?: string
}

/**
 * Checks if the status indicates unavailability
 */
function isUnavailable(status: string): boolean {
  const lowerStatus = status.toLowerCase()
  return NOT_AVAILABLE_KEYWORDS.some((keyword) => lowerStatus.includes(keyword))
}

/**
 * ShippingStatusBadge - Displays shipping/availability status
 *
 * Automatically detects unavailable statuses and shows them in destructive color.
 * Available statuses are shown in success color.
 *
 * Unavailable keywords: "nicht lagernd", "nicht verfügbar"
 *
 * @example
 * ```tsx
 * // Available status
 * <ShippingStatusBadge status="Lagernd" />       // success (green)
 * <ShippingStatusBadge status="Sofort lieferbar" />
 *
 * // Unavailable status
 * <ShippingStatusBadge status="Nicht lagernd" />  // destructive (red)
 * <ShippingStatusBadge status="Nicht verfügbar" />
 *
 * // Empty status
 * <ShippingStatusBadge status={undefined} />  // Shows Dash
 * <ShippingStatusBadge status="" showDash={false} />  // Renders nothing
 * ```
 */
export function ShippingStatusBadge({
  status,
  size = 'sm',
  showDash = true,
  className
}: ShippingStatusBadgeProps): React.ReactNode {
  if (!status) {
    return showDash ? <Dash size='sm' /> : null
  }

  const variant = isUnavailable(status) ? 'destructive' : 'success'

  return (
    <Badge variant={variant} size={size} className={className}>
      {status}
    </Badge>
  )
}

ShippingStatusBadge.displayName = 'ShippingStatusBadge'
