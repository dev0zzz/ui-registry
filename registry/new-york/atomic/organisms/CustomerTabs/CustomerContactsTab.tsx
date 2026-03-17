'use client'

import { useState, useCallback, useEffect, type JSX, type ReactNode } from 'react'

import type { SpiAnsprechpartner, SpiAnsprechpartnerShortDto } from '@/api/dtos/spiAnsprechPerson'

// Atomic organisms (presentational)
import { ContactsList, type ContactsQueryParams } from '@/components/atomic/organisms/ContactsList'
import { ContactDetails } from '@/components/atomic/organisms/ContactDetails'

// ============================================
// Types
// ============================================

export interface CustomerContactsTabProps {
  /** Customer ID for add contact functionality */
  customerId: string
  /** Customer name for address modal default company field */
  customerName?: string
  /** Whether customer has flyer enabled (for catalogs modal) */
  customerHasFlyer?: boolean
  /** Entity header for card-style layout (like SmartGrid tabs) */
  entityHeader?: ReactNode
  /** Contacts list data */
  contacts: SpiAnsprechpartnerShortDto[]
  /** Loading state for contacts list */
  isContactsLoading?: boolean
  /** Currently selected contact ID (controlled by parent) */
  selectedContactId?: number | null
  /** Callback when selected contact changes (parent updates state) */
  onSelectedContactChange?: (contactId: number | null) => void
  /** Selected contact detail data */
  contactDetail?: SpiAnsprechpartner | null
  /** Loading state for contact detail */
  isContactDetailLoading?: boolean
  /** Callback when query params change (parent should refetch) */
  onQueryParamsChange?: (params: ContactsQueryParams) => void
  /** Callback to save a contact */
  onSaveContact: (contact: SpiAnsprechpartner) => Promise<boolean>
  /** Callback after successful save */
  onSaveSuccess?: () => void
  /** Callback to create a new contact */
  onCreateContact: (contact: SpiAnsprechpartner) => Promise<{ success: boolean; id?: string }>
  /** Callback after successful creation */
  onCreateSuccess?: () => void
}

// Re-export ContactsQueryParams for consumers
export type { ContactsQueryParams } from '@/components/atomic/organisms/ContactsList'

// ============================================
// Inner Component (uses context)
// ============================================

interface CustomerContactsTabInnerProps {
  customerId: string
  customerName?: string
  customerHasFlyer?: boolean
  entityHeader?: ReactNode
  contacts: SpiAnsprechpartnerShortDto[]
  isContactsLoading?: boolean
  selectedContactId?: number | null
  onSelectedContactChange?: (contactId: number | null) => void
  contactDetail?: SpiAnsprechpartner | null
  isContactDetailLoading?: boolean
  onQueryParamsChange?: (params: ContactsQueryParams) => void
  onSaveContact: (contact: SpiAnsprechpartner) => Promise<boolean>
  onSaveSuccess?: () => void
  onCreateContact: (contact: SpiAnsprechpartner) => Promise<{ success: boolean; id?: string }>
  onCreateSuccess?: () => void
}

function CustomerContactsTabInner({
  customerId,
  customerName,
  customerHasFlyer,
  entityHeader,
  contacts,
  isContactsLoading,
  selectedContactId,
  onSelectedContactChange,
  contactDetail,
  isContactDetailLoading,
  onQueryParamsChange,
  onSaveContact,
  onSaveSuccess,
  onCreateContact,
  onCreateSuccess
}: CustomerContactsTabInnerProps): JSX.Element {
  // Local state for ContactDetails tab
  const [activeTab, setActiveTab] = useState('catalogs')

  // Reset tab when contact changes
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resetting tab state when selected contact changes
    setActiveTab('catalogs')
  }, [selectedContactId])

  // Handle contact selection - notify parent
  const handleContactSelect = useCallback(
    (contactId: number) => {
      onSelectedContactChange?.(contactId)
    },
    [onSelectedContactChange]
  )

  // Tab change handler
  const handleTabChange = useCallback((tab: string) => {
    setActiveTab(tab)
  }, [])

  return (
    <div className='h-full flex flex-col rounded-lg border bg-card overflow-hidden'>
      {/* Entity Header (optional) - genau wie bei CustomerInfoContent */}
      {entityHeader}

      {/* Content mit grauem Hintergrund - h-0 forces flex sizing */}
      <div className='flex flex-1 h-0 min-h-0 overflow-hidden bg-muted/30'>
        {/* Left: Contacts List (presentational) */}
        <ContactsList
          customerId={customerId}
          contacts={contacts}
          isLoading={isContactsLoading}
          onQueryParamsChange={onQueryParamsChange}
          onCreate={onCreateContact}
          onCreateSuccess={onCreateSuccess}
          selectedContactId={selectedContactId ?? null}
          onContactSelect={handleContactSelect}
        />

        {/* Right: Contact Details (presentational) */}
        <ContactDetails
          contact={contactDetail ?? null}
          isLoading={isContactDetailLoading}
          customerName={customerName}
          customerHasFlyer={customerHasFlyer}
          onSave={onSaveContact}
          onSuccess={onSaveSuccess}
          activeTab={activeTab}
          onTabChange={handleTabChange}
        />
      </div>
    </div>
  )
}

// ============================================
// Main Component (provides context)
// ============================================

/**
 * CustomerContactsTab - Master-Detail view for customer contacts (Presentational)
 *
 * Shows contacts in a master-detail layout:
 * - Left: ContactsList (list of contacts for this customer)
 * - Right: ContactDetails (details of selected contact with tabs)
 *
 * This is a presentational template. Data fetching should happen at the Page level
 * using the useCustomerContacts hook.
 *
 * @example
 * ```tsx
 * // In page component:
 * const contactsData = useCustomerContacts({
 *   customerId,
 *   selectedContactId,
 *   queryParams,
 * })
 *
 * <CustomerContactsTab
 *   customerId={customerId}
 *   customerName={customer.customerName}
 *   contacts={contactsData.contacts}
 *   contactDetail={contactsData.contactDetail}
 *   onSaveContact={contactsData.saveContact}
 *   onCreateContact={contactsData.createContact}
 *   // ...
 * />
 * ```
 *
 * Used on /info/customer/[id]?activeTab=contacts
 */
export function CustomerContactsTab({
  customerId,
  customerName,
  customerHasFlyer,
  entityHeader,
  contacts,
  isContactsLoading,
  selectedContactId,
  onSelectedContactChange,
  contactDetail,
  isContactDetailLoading,
  onQueryParamsChange,
  onSaveContact,
  onSaveSuccess,
  onCreateContact,
  onCreateSuccess
}: CustomerContactsTabProps): JSX.Element {
  return (
    <CustomerContactsTabInner
      customerId={customerId}
      customerName={customerName}
      customerHasFlyer={customerHasFlyer}
      entityHeader={entityHeader}
      contacts={contacts}
      isContactsLoading={isContactsLoading}
      selectedContactId={selectedContactId}
      onSelectedContactChange={onSelectedContactChange}
      contactDetail={contactDetail}
      isContactDetailLoading={isContactDetailLoading}
      onQueryParamsChange={onQueryParamsChange}
      onSaveContact={onSaveContact}
      onSaveSuccess={onSaveSuccess}
      onCreateContact={onCreateContact}
      onCreateSuccess={onCreateSuccess}
    />
  )
}
