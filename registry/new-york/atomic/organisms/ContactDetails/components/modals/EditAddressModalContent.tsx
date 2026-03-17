'use client'

import type { JSX } from 'react'
import { useForm, FormProvider, type Resolver, type SubmitHandler } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import { DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/atomic/atoms/Dialog'
import { Button } from '@/components/atomic/atoms/Button'
import type { SpiAnsprechpartner } from '@/api/dtos/spiAnsprechPerson'
import { type AddressFormValues, addressFormSchema } from '../../config/addressConfig'
import { TextFormInput } from '../forms/TextFormInput'

// ============================================
// Types
// ============================================

export interface EditAddressModalContentProps {
  /** Close the modal */
  handleClose: (onSubmit?: boolean) => void
  /** The contact to edit */
  contact: SpiAnsprechpartner
  /** Customer name for default company field (optional - from parent) */
  customerName?: string
  /** Callback to save the contact - parent handles the actual API call */
  onSave: (contact: SpiAnsprechpartner) => Promise<boolean>
  /** Callback after successful save (parent handles query invalidation) */
  onSuccess?: () => void
}

// ============================================
// Component
// ============================================

/**
 * EditAddressModalContent - Modal content for editing custom delivery address
 *
 * Form with fields for company name, street, postal code, and city.
 */
export function EditAddressModalContent({
  handleClose,
  contact,
  customerName,
  onSave,
  onSuccess
}: EditAddressModalContentProps): JSX.Element {
  const resolver: Resolver<AddressFormValues> = zodResolver(addressFormSchema)

  // Get default company name from contact or customer (passed via props)
  const company = contact.anspFirma && contact.anspFirma !== '' ? contact.anspFirma : (customerName ?? '')

  const methods = useForm({
    resolver,
    shouldFocusError: false,
    defaultValues: {
      anspUseCustomAddress: contact.anspUseCustomAddress,
      anspFirma: company,
      anspStrasse: contact.anspStrasse ?? '',
      anspPlz: contact.anspPlz ?? '',
      anspOrt: contact.anspOrt ?? ''
    }
  })

  const handleSubmit: SubmitHandler<AddressFormValues> = async (data) => {
    const editedContact = { ...contact }
    editedContact.anspUseCustomAddress = true
    editedContact.anspFirma = data.anspFirma
    editedContact.anspStrasse = data.anspStrasse
    editedContact.anspPlz = data.anspPlz
    editedContact.anspOrt = data.anspOrt
    const success = await onSave(editedContact)
    if (success) {
      onSuccess?.()
      handleClose(true)
    }
  }

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(handleSubmit)} autoComplete='off'>
        <DialogContent className='max-w-4xl'>
          <DialogHeader>
            <DialogTitle>Abweichende Lieferadresse bearbeiten</DialogTitle>
          </DialogHeader>

          <div className='flex flex-col gap-4 py-4'>
            <TextFormInput label='Firma' name='anspFirma' required />
            <TextFormInput label='Straße' name='anspStrasse' required />
            <TextFormInput label='PLZ' name='anspPlz' required />
            <TextFormInput label='Stadt' name='anspOrt' required />
          </div>

          <DialogFooter>
            <Button variant='outline' type='button' onClick={() => handleClose()}>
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
