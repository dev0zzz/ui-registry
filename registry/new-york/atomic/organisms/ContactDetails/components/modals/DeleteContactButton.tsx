'use client'

import * as React from 'react'
import { Trash2 } from 'lucide-react'

import { Button } from '@/components/atomic/atoms/Button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from '@/components/atomic/atoms/AlertDialog'
import { cn } from '@/lib/utils'
import { useCustomerContactContext } from '@/contexts/CustomerContactContext'
import type { SpiAnsprechpartner } from '@/api/dtos/spiAnsprechPerson'

// ============================================
// Types
// ============================================

export interface DeleteContactButtonProps {
  /** The contact to delete */
  contact: SpiAnsprechpartner
  /** Additional class name */
  className?: string
}

// ============================================
// Component
// ============================================

/**
 * DeleteContactButton - Button to delete a contact with confirmation
 *
 * Shows a confirmation dialog before deleting the contact.
 * Uses AlertDialog for accessible confirmation pattern.
 */
export function DeleteContactButton({ contact, className }: DeleteContactButtonProps): React.JSX.Element {
  const { handleDelete } = useCustomerContactContext()

  const handleConfirmDelete = React.useCallback(() => {
    if (!contact.anspId) return
    handleDelete(contact.anspId)
  }, [handleDelete, contact.anspId])

  const contactName = [contact.anspTitel, contact.anspVorname, contact.anspNachname].filter(Boolean).join(' ')

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          variant='ghost'
          size='icon'
          className={cn('text-destructive hover:text-destructive hover:bg-destructive/10', className)}
          aria-label='Kontakt löschen'
        >
          <Trash2 className='h-4 w-4' />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Ansprechpartner löschen</AlertDialogTitle>
          <AlertDialogDescription>
            <span className='font-semibold'>{contactName}</span> wirklich löschen? Diese Aktion kann nicht rückgängig
            gemacht werden.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Abbrechen</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirmDelete}
            className='bg-destructive text-destructive-foreground hover:bg-destructive/90'
          >
            <Trash2 className='h-4 w-4 mr-2' />
            Löschen
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
