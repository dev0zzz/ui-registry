'use client'

import type { JSX } from 'react'

import type { SpiAnsprechpartner } from '@/api/dtos/spiAnsprechPerson'

import { EditContactButton } from '../modals/EditContactButton'
import { ContactCatalogTable } from '../catalog/ContactCatalogTable'
import { ServicesTable } from '../catalog/ServicesTable'

// ============================================
// Types
// ============================================

export interface CatalogsTabProps {
  /** The contact to display catalogs for */
  contact: SpiAnsprechpartner
  /** Whether customer has flyer enabled (from parent) */
  customerHasFlyer?: boolean
  /** Callback to save the contact - parent handles the actual API call */
  onSave: (contact: SpiAnsprechpartner) => Promise<boolean>
  /** Callback after successful save */
  onSuccess?: () => void
}

// ============================================
// Component
// ============================================

/**
 * CatalogsTab - Tab content showing catalogs and services
 *
 * Displays:
 * - Customer catalogs table (14 catalog types + 3 custom)
 * - Services list (10 service types)
 */
export function CatalogsTab({ contact, customerHasFlyer = false, onSave, onSuccess }: CatalogsTabProps): JSX.Element {
  return (
    <div className='flex gap-6'>
      <EditContactButton
        selectedTab='catalogs'
        contact={contact}
        customerHasFlyer={customerHasFlyer}
        onSave={onSave}
        onSuccess={onSuccess}
      />
      <div className='flex gap-8'>
        {/* Catalogs Table */}
        <div className='min-w-fit max-w-96 w-full'>
          <ContactCatalogTable catalogs={contact.customerCatalogs} customerContactId={contact.anspId} />
        </div>

        {/* Services List */}
        <ServicesTable services={contact.services} customerHasFlyer={customerHasFlyer} />
      </div>
    </div>
  )
}
