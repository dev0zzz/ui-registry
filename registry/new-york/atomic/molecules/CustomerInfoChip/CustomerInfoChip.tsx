'use client'

import type { JSX } from 'react'
import { InfoChip, type InfoChipProps } from '@/components/atomic/molecules/InfoChip'

// ============================================
// Types
// ============================================

/**
 * Customer data structure for popover display
 * Contains the essential customer information shown in the popover
 */
export interface CustomerData {
  customerName?: string
  street?: string
  postalCode?: string
  city?: string
}

export interface CustomerInfoChipProps
  extends Omit<InfoChipProps, 'label' | 'value' | 'entityType' | 'showInfoIcon' | 'popoverContent'> {
  /** Customer ID (ADR_NR) */
  customerId: string
  /** Optional customer data for popover display */
  customerData?: CustomerData
  /** Label displayed in the chip (default: "Kunde") */
  label?: string
  /** Click handler - by default navigates to customer detail page */
  onClick?: () => void
}

// ============================================
// Component
// ============================================

/**
 * CustomerInfoChip - Displays customer reference as a compact InfoChip
 *
 * Encapsulates the common pattern of displaying a customer ID with:
 * - Entity type "customer" for proper icon display
 * - Optional popover with customer name and address details
 * - Click handler (default: navigate to customer detail page)
 *
 * @example
 * ```tsx
 * // Simple usage - just customer ID
 * <CustomerInfoChip customerId="100234" />
 *
 * // With customer data for popover
 * <CustomerInfoChip
 *   customerId="100234"
 *   customerData={{
 *     customerName: "Max Mustermann GmbH",
 *     street: "Musterstraße 123",
 *     postalCode: "12345",
 *     city: "Berlin"
 *   }}
 * />
 *
 * // Custom click handler
 * <CustomerInfoChip
 *   customerId="100234"
 *   onClick={() => console.log('Customer clicked')}
 * />
 * ```
 */
function CustomerInfoChip({
  customerId,
  customerData,
  label = 'Kunde',
  variant = 'secondary',
  onClick,
  ...props
}: CustomerInfoChipProps): JSX.Element {
  // Default click handler navigates to customer detail page
  const handleClick =
    onClick ??
    (() => {
      window.location.href = `/info/customer/${customerId}`
    })

  const hasPopoverData = !!customerData?.customerName

  // Popover content for customer details
  const popoverContent =
    hasPopoverData && customerData ? (
      <div className='px-2 py-2 flex flex-col gap-1 text-xs'>
        <p className='font-semibold'>{customerData.customerName}</p>
        {customerData.street && <p>{customerData.street}</p>}
        {(customerData.postalCode || customerData.city) && (
          <p>
            {customerData.postalCode} {customerData.city}
          </p>
        )}
      </div>
    ) : undefined

  return (
    <InfoChip
      label={label}
      value={customerId}
      entityType='customer'
      variant={variant}
      onClick={handleClick}
      showInfoIcon={hasPopoverData}
      popoverContent={popoverContent}
      {...props}
    />
  )
}

CustomerInfoChip.displayName = 'CustomerInfoChip'

export { CustomerInfoChip }
