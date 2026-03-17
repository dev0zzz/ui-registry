'use client'

import { useState, type JSX } from 'react'

import type { SpiAnsprechpartner } from '@/api/dtos/spiAnsprechPerson'
import { LabelValue } from '@/components/atomic/molecules/LabelValue'
import { Switch } from '@/components/atomic/atoms/Switch'
import { Label } from '@/components/atomic/atoms/Label'
import { cn } from '@/lib/utils'

import { EditContactButton } from '../modals/EditContactButton'

// ============================================
// Types
// ============================================

export interface AddressTabProps {
  /** The contact to display address for */
  contact: SpiAnsprechpartner
  /** Customer name for default company field */
  customerName?: string
  /** Callback to save the contact - parent handles the actual API call */
  onSave: (contact: SpiAnsprechpartner) => Promise<boolean>
  /** Callback when custom address toggle changes (parent handles mutation) */
  onToggleCustomAddress?: () => Promise<void>
  /** Callback after successful save */
  onSuccess?: () => void
}

// ============================================
// Component
// ============================================

/**
 * AddressTab - Tab content showing custom shipping address
 *
 * Features:
 * - Toggle to enable/disable custom address
 * - Address fields (company, street, zip, city)
 * - Auto-opens edit modal when enabling custom address
 *
 * This is a presentational component - mutations are handled by the parent.
 */
export function AddressTab({
  contact,
  customerName,
  onSave,
  onToggleCustomAddress,
  onSuccess
}: AddressTabProps): JSX.Element {
  const [showEditOnRender, setShowEditOnRender] = useState(false)
  const isEnabled = contact.anspUseCustomAddress

  // Handle toggle change (parent handles mutation)
  const handleToggleChange = async (): Promise<void> => {
    await onToggleCustomAddress?.()
    // Auto-open edit modal when enabling custom address
    if (!contact.anspUseCustomAddress) {
      setShowEditOnRender(true)
    }
  }

  // Handle modal cancel (revert toggle if not submitted)
  const handleOnCancel = async (onSubmit?: boolean): Promise<void> => {
    if (!showEditOnRender) return
    setShowEditOnRender(false)
    if (!onSubmit) {
      await onToggleCustomAddress?.()
    }
  }

  return (
    <div className='flex flex-col gap-6'>
      {/* Toggle */}
      <div className='flex items-center gap-3'>
        <Switch id='custom-address-toggle' checked={isEnabled} onCheckedChange={handleToggleChange} />
        <Label htmlFor='custom-address-toggle' className='cursor-pointer'>
          Eigene Versandadresse verwenden
        </Label>
      </div>

      {/* Address Content */}
      <div className={cn('flex gap-6', !isEnabled && 'opacity-50')}>
        <EditContactButton
          selectedTab='address'
          contact={contact}
          customerName={customerName}
          onSave={onSave}
          disabled={!isEnabled}
          showOnRender={showEditOnRender}
          handleOnCancel={handleOnCancel}
          onSuccess={onSuccess}
        />

        <div className='flex flex-col gap-3 max-w-96 mt-2'>
          <LabelValue label='Firma' value={contact.anspFirma} />
          <LabelValue label='Straße' value={contact.anspStrasse} />
          <LabelValue label='Postleitzahl' value={contact.anspPlz} />
          <LabelValue label='Stadt' value={contact.anspOrt} />
        </div>
      </div>
    </div>
  )
}
