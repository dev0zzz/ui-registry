'use client'

import { type JSX } from 'react'
import { BookOpen, FileText, Building2 } from 'lucide-react'

import { cn } from '@/lib/utils'
import type { SpiAnsprechpartner } from '@/api/dtos/spiAnsprechPerson'
import { formatDate } from '@/utilities/date'
import { parseEmail } from '@/utilities/format'

import { Spinner } from '@/components/atomic/atoms/Spinner'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/atomic/atoms/Tabs'

import { ContactHeader } from './components/ContactHeader'
import { CatalogsTab } from './components/tabs/CatalogsTab'
import { NotesTab } from './components/tabs/NotesTab'
import { AddressTab } from './components/tabs/AddressTab'

// ============================================
// Types
// ============================================

/** Props for ContactDetails (strictly presentational - no internal state) */
export interface ContactDetailsProps {
  /** Contact data (required - fetching at page level) */
  contact: SpiAnsprechpartner | null
  /** Loading state */
  isLoading?: boolean
  /** Customer name for address modal default company field */
  customerName?: string
  /** Whether customer has flyer enabled (for catalogs modal) */
  customerHasFlyer?: boolean
  /** Callback to save the contact - parent handles the actual API call */
  onSave: (contact: SpiAnsprechpartner) => Promise<boolean>
  /** Callback when custom address toggle changes (parent handles mutation) */
  onToggleCustomAddress?: () => Promise<void>
  /** Callback after successful save */
  onSuccess?: () => void
  /** Additional class name */
  className?: string
  /** Active tab value (required - parent manages state) */
  activeTab: string
  /** Callback when tab changes (required - parent handles URL updates) */
  onTabChange: (tab: string) => void
}

// ============================================
// Component
// ============================================

/**
 * ContactDetails - Detail view for a selected customer contact
 *
 * Displays comprehensive contact information with tabs:
 * - Catalogs & Services tab
 * - Notes tab
 * - Custom shipping address tab
 *
 * This is a presentational component. Data fetching should happen at the Page level.
 *
 * @example
 * ```tsx
 * <ContactDetails contact={contact} isLoading={isLoading} />
 * ```
 */
export function ContactDetails({
  contact,
  isLoading = false,
  customerName,
  customerHasFlyer,
  onSave,
  onToggleCustomAddress,
  onSuccess,
  className,
  activeTab,
  onTabChange
}: ContactDetailsProps): JSX.Element {
  // Loading state
  if (isLoading) {
    return (
      <div className={cn('flex items-center justify-center h-64 flex-1', className)}>
        <Spinner size='lg' />
      </div>
    )
  }

  // No contact selected/found
  if (!contact) {
    return (
      <div
        className={cn('flex items-center justify-center h-full flex-1 border border-border rounded-lg p-6', className)}
      >
        <p className='text-muted-foreground font-semibold'>Keine Kontakte Vorhanden</p>
      </div>
    )
  }

  return (
    <div className={cn('flex flex-col gap-4 px-6 pb-3 flex-1 min-h-0 overflow-y-hidden', className)}>
      <div className='flex flex-col pt-4 gap-4 flex-1 min-h-0 overflow-y-hidden' key={contact.anspId}>
        {/* Header */}
        <ContactHeader contact={contact} onSave={onSave} onSuccess={onSuccess} className='mb-2' />

        {/* Tabs */}
        <Tabs
          value={activeTab}
          onValueChange={onTabChange}
          variant='underline'
          className='flex flex-col flex-1 overflow-hidden'
        >
          <TabsList className='border-b border-border w-full justify-start'>
            <TabsTrigger value='catalogs' className='gap-2'>
              <BookOpen className='h-4 w-4' />
              Kataloge und Leistungen
            </TabsTrigger>
            <TabsTrigger value='notes' className='gap-2'>
              <FileText className='h-4 w-4' />
              Notizen
            </TabsTrigger>
            <TabsTrigger value='address' className='gap-2'>
              <Building2 className='h-4 w-4' />
              Aussender Versandadresse
            </TabsTrigger>
          </TabsList>

          <div className='flex-1 overflow-y-auto pt-4'>
            <TabsContent value='catalogs' className='mt-0'>
              <CatalogsTab
                contact={contact}
                customerHasFlyer={customerHasFlyer}
                onSave={onSave}
                onSuccess={onSuccess}
              />
            </TabsContent>

            <TabsContent value='notes' className='mt-0'>
              <NotesTab contact={contact} onSave={onSave} onSuccess={onSuccess} />
            </TabsContent>

            <TabsContent value='address' className='mt-0'>
              <AddressTab
                contact={contact}
                customerName={customerName}
                onSave={onSave}
                onToggleCustomAddress={onToggleCustomAddress}
                onSuccess={onSuccess}
              />
            </TabsContent>
          </div>
        </Tabs>
      </div>

      {/* Last edited footer */}
      {contact.anspDtaendg && contact.anspUseraendg && (
        <div className='mt-auto pt-2 shrink-0 text-sm text-muted-foreground'>
          Zuletzt bearbeitet von{' '}
          <span className='font-semibold text-foreground'>{parseEmail(contact.anspUseraendg)}</span> am{' '}
          <span className='font-semibold text-foreground'>{formatDate(contact.anspDtaendg, true)}</span>
        </div>
      )}
    </div>
  )
}
