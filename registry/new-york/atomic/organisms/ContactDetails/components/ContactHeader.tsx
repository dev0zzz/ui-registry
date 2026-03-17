'use client'

import type { JSX } from 'react'

import type { SpiAnsprechpartner } from '@/api/dtos/spiAnsprechPerson'
import { LabelValue } from '@/components/atomic/molecules/LabelValue'
import { cn } from '@/lib/utils'

import { EditContactButton } from './modals/EditContactButton'
import { DeleteContactButton } from './modals/DeleteContactButton'

// ============================================
// Types
// ============================================

export interface ContactHeaderProps {
  /** The contact to display */
  contact: SpiAnsprechpartner
  /** Callback to save the contact - parent handles the actual API call */
  onSave: (contact: SpiAnsprechpartner) => Promise<boolean>
  /** Callback after successful save */
  onSuccess?: () => void
  /** Additional class name */
  className?: string
}

// ============================================
// Component
// ============================================

/**
 * ContactHeader - Header section for contact details
 *
 * Displays:
 * - Full name with salutation and title
 * - Edit and delete action buttons
 * - Contact info (department, function, phone, mobile, fax, email)
 */
export function ContactHeader({ contact, onSave, onSuccess, className }: ContactHeaderProps): JSX.Element {
  // Build full name
  const fullName = [contact.anspAnrede, contact.anspTitel, contact.anspVorname, contact.anspNachname]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      {/* Name + Actions */}
      <div className='flex gap-6 items-center'>
        <h3 className='heading-1'>{fullName}</h3>
        <div className='inline-flex flex-row gap-1'>
          <EditContactButton selectedTab='data' contact={contact} onSave={onSave} onSuccess={onSuccess} />
          <DeleteContactButton contact={contact} />
        </div>
      </div>

      {/* Contact Info */}
      <div className='flex gap-6 flex-1 flex-wrap'>
        <div className='flex flex-col gap-2 min-w-60'>
          <LabelValue label='Abteilung' value={contact.anspAbteilung} />
          <LabelValue label='Funktion' value={contact.anspFunktion} />
        </div>
        <div className='flex flex-col gap-2 min-w-60'>
          <LabelValue label='Mobil' value={contact.anspMobil} />
          <LabelValue label='Telefon' value={contact.anspTel} />
        </div>
        <div className='flex flex-col gap-2 min-w-60'>
          <LabelValue label='Fax' value={contact.anspFax} />
          <LabelValue label='E-Mail' value={contact.anspEmail} />
        </div>
      </div>
    </div>
  )
}
