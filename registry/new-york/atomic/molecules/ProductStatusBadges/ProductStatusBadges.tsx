'use client'

import { useMemo } from 'react'
import {
  StatusBadgeGroup,
  type StatusBadgeConfig,
  type StatusLinkConfig
} from '@/components/atomic/molecules/StatusBadgeGroup'
import { formatSpiralProductNumber } from '@/utilities/format'

// ============================================
// Types
// ============================================

export interface ProductStatusBadgesProps {
  /** Product status code ('0' = active, '1' = inactive, '9' = deleted) */
  status?: string
  /** Product source ('0' = normal, other = order-related) */
  source?: string
  /** Whether product is visible in webshop */
  shopIndicator?: boolean
  /** Whether purchase is allowed */
  purchaseStatus?: boolean
  /** Reason(s) for purchase block */
  purchaseBlockReason?: string | string[]
  /** Whether selling is allowed */
  sellStatus?: boolean
  /** Reason(s) for sell block */
  sellBlockReason?: string | string[]
  /** Customer ID if product is for specific customer */
  forCustomerId?: string
  /** Predecessor product ID */
  oldProductId?: string
  /** Successor product ID */
  newProductId?: string
  /** Custom class name */
  className?: string
  /** Whether to show all badges or just important ones */
  compact?: boolean
}

// ============================================
// Helper Functions
// ============================================

/**
 * Creates a reason list popover content
 */
function ReasonList({ reasons }: { reasons: string | string[] }) {
  const reasonList = Array.isArray(reasons) ? reasons : [reasons]
  return (
    <div className='space-y-1 text-sm'>
      {reasonList.map((reason, index) => (
        <p key={index}>{reason}</p>
      ))}
    </div>
  )
}

// ============================================
// Component
// ============================================

/**
 * ProductStatusBadges - Displays product status indicators
 *
 * Shows various badges based on product state:
 * - Deleted/Inactive status
 * - Web blocked
 * - Purchase/Sell blocked (with reason popover)
 * - Order-related
 * - Customer-specific
 * - Predecessor/Successor product links
 *
 * This component is a wrapper around StatusBadgeGroup with product-specific configuration.
 *
 * @example
 * ```tsx
 * <ProductStatusBadges
 *   status="0"
 *   shopIndicator={false}
 *   purchaseStatus={false}
 *   purchaseBlockReason="Lieferant nicht mehr verfügbar"
 *   oldProductId="12345"
 * />
 * ```
 */
function ProductStatusBadges({
  status,
  source,
  shopIndicator,
  purchaseStatus,
  purchaseBlockReason,
  sellStatus,
  sellBlockReason,
  forCustomerId,
  oldProductId,
  newProductId,
  className,
  compact = false
}: ProductStatusBadgesProps) {
  const isDeleted = status === '9'
  const isInactive = status === '1'
  const isOrderRelated = source !== '0' && source !== undefined
  const isWebBlocked = shopIndicator === false
  const isPurchaseBlocked = purchaseStatus === false && !isDeleted
  const isSellBlocked = sellStatus === false && !isDeleted

  // Build badge configurations
  const badges = useMemo<StatusBadgeConfig[]>(
    () => [
      {
        id: 'deleted',
        label: 'Gelöscht',
        variant: 'destructive',
        condition: isDeleted
      },
      {
        id: 'inactive',
        label: 'Inaktiv',
        variant: 'warning',
        condition: isInactive
      },
      {
        id: 'order-related',
        label: 'Auftragsbezogen',
        variant: 'warning',
        condition: isOrderRelated,
        hideInCompact: true
      },
      {
        id: 'web-blocked',
        label: 'Web gesperrt',
        variant: 'warning',
        condition: isWebBlocked,
        hideInCompact: true
      },
      {
        id: 'purchase-blocked',
        label: 'EK gesperrt',
        variant: 'destructive',
        condition: isPurchaseBlocked,
        popoverContent: purchaseBlockReason ? <ReasonList reasons={purchaseBlockReason} /> : undefined
      },
      {
        id: 'sell-blocked',
        label: 'VK gesperrt',
        variant: 'destructive',
        condition: isSellBlocked,
        popoverContent: sellBlockReason ? <ReasonList reasons={sellBlockReason} /> : undefined
      }
    ],
    [
      isDeleted,
      isInactive,
      isOrderRelated,
      isWebBlocked,
      isPurchaseBlocked,
      isSellBlocked,
      purchaseBlockReason,
      sellBlockReason
    ]
  )

  // Build link configurations
  const links = useMemo<StatusLinkConfig[]>(
    () => [
      {
        id: 'for-customer',
        label: 'Für KNR',
        href: `/info/customer/${forCustomerId}`,
        entityId: forCustomerId || '',
        variant: 'warning',
        condition: !!forCustomerId
      },
      {
        id: 'predecessor',
        label: 'Vorgänger',
        href: `/info/product/${oldProductId}`,
        entityId: oldProductId || '',
        variant: 'info',
        condition: !!oldProductId,
        formatId: formatSpiralProductNumber,
        hideInCompact: true
      },
      {
        id: 'successor',
        label: 'Nachfolger',
        href: `/info/product/${newProductId}`,
        entityId: newProductId || '',
        variant: 'info',
        condition: !!newProductId,
        formatId: formatSpiralProductNumber
      }
    ],
    [forCustomerId, oldProductId, newProductId]
  )

  return <StatusBadgeGroup badges={badges} links={links} compact={compact} className={className} />
}

ProductStatusBadges.displayName = 'ProductStatusBadges'

export { ProductStatusBadges }
