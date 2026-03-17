'use client'

import type { JSX } from 'react'
import { useForm, FormProvider, type Resolver, type SubmitHandler } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import { DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/atomic/atoms/Dialog'
import { Button } from '@/components/atomic/atoms/Button'
import { Textarea } from '@/components/atomic/atoms/Textarea'
import { FormField } from '@/components/atomic/molecules/FormField'
import type { SpiAnsprechpartner } from '@/api/dtos/spiAnsprechPerson'
import { type NoteFormValues, noteFormSchema } from '../../config/notesConfig'

// ============================================
// Types
// ============================================

export interface EditNoteModalContentProps {
  /** Close the modal */
  handleClose: () => void
  /** The contact to edit */
  contact: SpiAnsprechpartner
  /** Callback to save the contact - parent handles the actual API call */
  onSave: (contact: SpiAnsprechpartner) => Promise<boolean>
  /** Callback after successful save (parent handles query invalidation) */
  onSuccess?: () => void
}

// ============================================
// Component
// ============================================

/**
 * EditNoteModalContent - Modal content for editing contact notes
 *
 * Simple form with a single textarea for notes.
 */
export function EditNoteModalContent({
  handleClose,
  contact,
  onSave,
  onSuccess
}: EditNoteModalContentProps): JSX.Element {
  const resolver: Resolver<NoteFormValues> = zodResolver(noteFormSchema)

  const methods = useForm({
    resolver,
    shouldFocusError: false,
    defaultValues: {
      anspComment: contact.anspComment ?? ''
    }
  })

  const handleSubmit: SubmitHandler<NoteFormValues> = async (data) => {
    const editedContact = { ...contact }
    editedContact.anspComment = data.anspComment
    const success = await onSave(editedContact)
    if (success) {
      onSuccess?.()
      handleClose()
    }
  }

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(handleSubmit)} autoComplete='off'>
        <DialogContent className='max-w-4xl'>
          <DialogHeader>
            <DialogTitle>Notizen bearbeiten</DialogTitle>
          </DialogHeader>

          <div className='flex flex-col gap-4 py-4'>
            <FormField
              label='Notizen'
              htmlFor='anspComment'
              error={methods.formState.errors?.anspComment?.message?.toString()}
            >
              <Textarea
                id='anspComment'
                className='min-h-[400px]'
                autoComplete='off'
                {...methods.register('anspComment')}
              />
            </FormField>
          </div>

          <DialogFooter>
            <Button variant='outline' type='button' onClick={handleClose}>
              Abbrechen
            </Button>
            <Button type='submit' disabled={methods.formState.isSubmitting} isLoading={methods.formState.isSubmitting}>
              Speichern
            </Button>
          </DialogFooter>
        </DialogContent>
      </form>
    </FormProvider>
  )
}
