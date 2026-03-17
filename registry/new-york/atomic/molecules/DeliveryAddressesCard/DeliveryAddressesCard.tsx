'use client'

import type { JSX } from 'react'
import type { DeliveryAddressDto } from '@/api/dtos/deliveryAddressDto'
import { SelectableAddressCard, type AddressField } from '@/components/atomic/molecules/SelectableAddressCard'

// ============================================
// Types
// ============================================

export interface DeliveryAddressesCardProps {
  /** Delivery addresses to display */
  addresses?: DeliveryAddressDto[]
  /** Loading state */
  isLoading?: boolean
  /** Additional class name */
  className?: string
  /** Compact mode */
  compact?: boolean
}

// ============================================
// Constants
// ============================================

const DELIVERY_ADDRESS_FIELDS: AddressField[] = [
  { key: 'title', label: 'Firma' },
  { key: 'address', label: 'Straße' },
  { key: 'postalCode', label: 'PLZ' },
  { key: 'city', label: 'Ort' },
  { key: 'country', label: 'Land', hideEmpty: true }
]

// ============================================
// Component
// ============================================

/**
 * DeliveryAddressesCard - Displays delivery/shipping addresses
 *
 * Wrapper around SelectableAddressCard with delivery-specific configuration.
 */
export function DeliveryAddressesCard({
  addresses,
  isLoading = false,
  className,
  compact = false
}: DeliveryAddressesCardProps): JSX.Element {
  return (
    <SelectableAddressCard
      title='Warenempfänger'
      addresses={addresses}
      isLoading={isLoading}
      className={className}
      compact={compact}
      emptyMessage='Keine Daten vorhanden'
      fields={DELIVERY_ADDRESS_FIELDS}
      getAddressLabel={(addr) => addr.id}
      defaultSelection='second'
      noteDialogTitle={() => 'Empfängernotiz'}
      selectPlaceholder='Empfänger auswählen'
    />
  )
}
