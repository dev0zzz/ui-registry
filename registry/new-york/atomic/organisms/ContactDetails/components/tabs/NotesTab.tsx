'use client'

import type { JSX } from 'react'

import type { SpiAnsprechpartner } from '@/api/dtos/spiAnsprechPerson'
import { EditContactButton } from '../modals/EditContactButton'
import { cn } from '@/lib/utils'

// ============================================
// Types
// ============================================

export interface NotesTabProps {
  /** The contact to display notes for */
  contact: SpiAnsprechpartner
  /** Callback to save the contact - parent handles the actual API call */
  onSave: (contact: SpiAnsprechpartner) => Promise<boolean>
  /** Callback after successful save */
  onSuccess?: () => void
}

// ============================================
// Component
// ============================================

/**
 * NotesTab - Tab content showing contact notes
 *
 * Displays the contact's notes in a read-only text area with
 * an edit button to modify them.
 */
export function NotesTab({ contact, onSave, onSuccess }: NotesTabProps): JSX.Element {
  const hasNotes = Boolean(contact.anspComment)

  return (
    <div className='flex gap-6'>
      <EditContactButton selectedTab='notes' contact={contact} onSave={onSave} onSuccess={onSuccess} />
      <div
        className={cn(
          'w-full max-w-prose h-60 p-4 rounded-lg border bg-card',
          !hasNotes && 'text-muted-foreground italic'
        )}
      >
        {hasNotes ? contact.anspComment : 'Noch keine Notizen vorhanden ...'}
      </div>
    </div>
  )
}
