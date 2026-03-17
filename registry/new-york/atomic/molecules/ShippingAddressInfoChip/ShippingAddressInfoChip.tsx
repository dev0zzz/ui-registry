'use client'

import * as React from 'react'
import { useMemo } from 'react'
import { Package } from 'lucide-react'
import { InfoChip, type InfoChipProps } from '@/components/atomic/molecules/InfoChip'

// ============================================
// Types
// ============================================

/**
 * Shipping address data structure
 * Matches the API response structure for shipping addresses
 */
export interface ShippingAddress {
  name?: string
  address?: string
  address2?: string
  address3?: string
  address4?: string
  plz?: string
  city?: string
}

export interface ShippingAddressInfoChipProps
  extends Omit<InfoChipProps, 'label' | 'value' | 'icon' | 'showInfoIcon' | 'popoverContent'> {
  /** Shipping address data */
  address: ShippingAddress
  /** Label displayed in the chip (default: "Warenempfänger") */
  label?: string
}

// ============================================
// Component
// ============================================

/**
 * ShippingAddressInfoChip - Displays shipping address as a compact InfoChip
 *
 * Encapsulates the logic to:
 * - Determine if address has data
 * - Determine if address has multiple lines (for popover display)
 * - Format display value (name or address)
 * - Render popover with full address details
 *
 * @example
 * ```tsx
 * <ShippingAddressInfoChip
 *   address={{
 *     name: "Max Mustermann GmbH",
 *     address: "Musterstraße 123",
 *     plz: "12345",
 *     city: "Berlin"
 *   }}
 * />
 * ```
 */
function ShippingAddressInfoChip({
  address,
  label = 'Warenempfänger',
  variant = 'outline',
  ...props
}: ShippingAddressInfoChipProps): React.JSX.Element | null {
  // Calculate address display info
  const addressInfo = useMemo(() => {
    const uniqueLines = new Set(
      [
        address.name,
        address.address,
        address.address2,
        address.address3,
        address.address4,
        address.plz && address.city ? `${address.plz} ${address.city}` : null
      ].filter(Boolean)
    )
    return {
      hasData: !!(address.address || address.name),
      hasMultipleLines: uniqueLines.size > 1,
      displayValue: address.name || address.address || ''
    }
  }, [address])

  // Don't render if no address data
  if (!addressInfo.hasData) {
    return null
  }

  // Popover content for multi-line addresses
  const popoverContent = addressInfo.hasMultipleLines ? (
    <div className='px-2 py-2 flex flex-col gap-1 text-xs'>
      {address.name && <p className='font-semibold'>{address.name}</p>}
      {address.address && address.address !== address.name && <p>{address.address}</p>}
      {address.address2 && <p>{address.address2}</p>}
      {address.address3 && <p>{address.address3}</p>}
      {address.address4 && <p>{address.address4}</p>}
      {address.plz && address.city && (
        <p>
          {address.plz} {address.city}
        </p>
      )}
    </div>
  ) : undefined

  return (
    <InfoChip
      label={label}
      value={addressInfo.displayValue}
      icon={Package}
      variant={variant}
      showInfoIcon={addressInfo.hasMultipleLines}
      popoverContent={popoverContent}
      {...props}
    />
  )
}

ShippingAddressInfoChip.displayName = 'ShippingAddressInfoChip'

export { ShippingAddressInfoChip }
