'use client'

import * as React from 'react'
import { AlertTriangle } from 'lucide-react'
import { Badge, type BadgeProps } from '@/components/atomic/atoms/Badge'
import { Dash } from '@/components/atomic/atoms/Dash'

type BadgeSize = NonNullable<BadgeProps['size']>

export interface WarningBadgeProps {
  /** Whether to show the warning badge */
  show: boolean
  /** Warning label text (default: "Warning") */
  label?: string
  /** Badge size */
  size?: BadgeSize
  /** Whether to show Dash when not showing warning */
  showDash?: boolean
  /** Additional CSS classes */
  className?: string
}

export function WarningBadge({
  show,
  label = 'Warning',
  size = 'sm',
  showDash = true,
  className,
}: WarningBadgeProps): React.ReactNode {
  if (!show) {
    return showDash ? <Dash size="sm" /> : null
  }

  return (
    <Badge
      variant="warning"
      size={size}
      icon={<AlertTriangle className="w-3 h-3" />}
      className={className}
    >
      {label}
    </Badge>
  )
}

WarningBadge.displayName = 'WarningBadge'
