'use client'

import * as React from 'react'
import { Badge, type BadgeProps } from '@/components/atomic/atoms/Badge'
import { Dash } from '@/components/atomic/atoms/Dash'

type BadgeVariant = NonNullable<BadgeProps['variant']>
type BadgeSize = NonNullable<BadgeProps['size']>

// ============================================
// Status Configurations
// ============================================

interface StatusConfig {
  label?: string
  variant: BadgeVariant
}

/**
 * Entity status mapping (Aktiv/Inaktiv/Gelöscht)
 * Used for: Products, Customers, Suppliers, Employees
 */
export const ENTITY_STATUS_CONFIG: Record<string, StatusConfig> = {
  Aktiv: { variant: 'success' },
  Inaktiv: { variant: 'secondary' },
  Gelöscht: { variant: 'destructive' }
}

/**
 * Order status mapping (status codes → labels)
 * Used for: Orders, Order positions
 */
export const ORDER_STATUS_CONFIG: Record<string, StatusConfig> = {
  E: { label: 'Erfasst', variant: 'secondary' },
  D: { label: 'Versendet', variant: 'info' },
  B: { label: 'Bestätigt', variant: 'success' },
  L: { label: 'Geliefert', variant: 'success' },
  A: { label: 'Abgebrochen', variant: 'destructive' }
}

// ============================================
// Preset Types
// ============================================

export type StatusPreset = 'entity' | 'order'

const PRESET_CONFIGS: Record<StatusPreset, Record<string, StatusConfig>> = {
  entity: ENTITY_STATUS_CONFIG,
  order: ORDER_STATUS_CONFIG
}

// ============================================
// Component
// ============================================

export interface StatusBadgeProps {
  /** Status value to display */
  status: string | undefined | null
  /** Predefined status configuration */
  preset?: StatusPreset
  /** Custom status configuration (overrides preset) */
  config?: Record<string, StatusConfig>
  /** Badge size */
  size?: BadgeSize
  /** Fallback variant when status is not in config */
  fallbackVariant?: BadgeVariant
  /** Whether to show Dash when status is empty */
  showDash?: boolean
  /** Additional CSS classes */
  className?: string
}

/**
 * StatusBadge - Displays status values with automatic color coding
 *
 * Supports two modes:
 * 1. **Preset mode**: Use `preset="entity"` or `preset="order"` for common patterns
 * 2. **Custom mode**: Provide your own `config` for custom status mappings
 *
 * @example
 * ```tsx
 * // Entity status (Aktiv/Inaktiv/Gelöscht)
 * <StatusBadge status="Aktiv" preset="entity" />
 *
 * // Order status (E/D/B/L/A → labels)
 * <StatusBadge status="B" preset="order" />
 *
 * // Custom config
 * <StatusBadge
 *   status="pending"
 *   config={{ pending: { variant: 'warning' }, done: { variant: 'success' } }}
 * />
 * ```
 */
export function StatusBadge({
  status,
  preset = 'entity',
  config,
  size = 'sm',
  fallbackVariant = 'secondary',
  showDash = true,
  className
}: StatusBadgeProps): React.ReactNode {
  // Handle empty status
  if (!status) {
    return showDash ? <Dash size='sm' /> : null
  }

  // Get configuration
  const statusConfig = config ?? PRESET_CONFIGS[preset]
  const statusInfo = statusConfig[status]

  // Determine variant and label
  const variant = statusInfo?.variant ?? fallbackVariant
  const label = statusInfo?.label ?? status

  return (
    <Badge variant={variant} size={size} className={className}>
      {label}
    </Badge>
  )
}

StatusBadge.displayName = 'StatusBadge'
