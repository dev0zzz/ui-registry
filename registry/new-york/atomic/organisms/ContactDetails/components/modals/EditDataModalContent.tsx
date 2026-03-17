'use client'

import type { JSX } from 'react'
import { useForm, FormProvider, type Resolver, type SubmitHandler, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import { DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/atomic/atoms/Dialog'
import { Button } from '@/components/atomic/atoms/Button'
import { Switch } from '@/components/atomic/atoms/Switch'
import { Label } from '@/components/atomic/atoms/Label'
import type { SpiAnsprechpartner } from '@/api/dtos/spiAnsprechPerson'
import { SALUTATIONS } from '@/utilities/constants/titles'
import { type BaseFormValues, baseFormSchema, getPhoneNumber, getPhoneNumberObject } from '../../config/baseConfig'
import { TextFormInput } from '../forms/TextFormInput'
import { SelectFormField } from '../forms/SelectFormField'
import { PhoneFormInput } from '../forms/PhoneFormInput'

// ============================================
// Types
// ============================================

export interface EditDataModalContentProps {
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
 * EditDataModalContent - Modal content for editing contact data
 *
 * Full form with personal info, phone numbers, and email.
 */
export function EditDataModalContent({
  handleClose,
  contact,
  onSave,
  onSuccess
}: EditDataModalContentProps): JSX.Element {
  const resolver: Resolver<BaseFormValues> = zodResolver(baseFormSchema)

  const methods = useForm({
    resolver,
    shouldFocusError: false,
    defaultValues: {
      anspAnrede: contact.anspAnrede ?? '',
      anspTitel: contact.anspTitel ?? '',
      anspVorname: contact.anspVorname ?? '',
      anspNachname: contact.anspNachname ?? '',
      anspAbteilung: contact.anspAbteilung ?? '',
      anspFunktion: contact.anspFunktion ?? '',
      anspMobil: getPhoneNumberObject(contact.anspMobil ?? '').number,
      anspMobilCode: getPhoneNumberObject(contact.anspMobil ?? '').code,
      anspTel: getPhoneNumberObject(contact.anspTel ?? '').number,
      anspTelCode: getPhoneNumberObject(contact.anspTel ?? '').code,
      anspFax: getPhoneNumberObject(contact.anspFax ?? '').number,
      anspFaxCode: getPhoneNumberObject(contact.anspFax ?? '').code,
      anspHasEmail: contact.anspHasEmail,
      anspEmail: contact.anspEmail ?? ''
    }
  })

  const watchedFields = useWatch({ control: methods.control })

  const handleSubmit: SubmitHandler<BaseFormValues> = async (data) => {
    const editedContact = { ...contact }
    editedContact.anspAnrede = data.anspAnrede
    editedContact.anspTitel = data.anspTitel
    editedContact.anspVorname = data.anspVorname
    editedContact.anspNachname = data.anspNachname
    editedContact.anspAbteilung = data.anspAbteilung
    editedContact.anspFunktion = data.anspFunktion
    editedContact.anspMobil = getPhoneNumber(data.anspMobilCode, data.anspMobil)
    editedContact.anspTel = getPhoneNumber(data.anspTelCode, data.anspTel)
    editedContact.anspFax = getPhoneNumber(data.anspFaxCode, data.anspFax)
    editedContact.anspHasEmail = data.anspHasEmail
    editedContact.anspEmail = data.anspEmail
    const success = await onSave(editedContact)
    if (success) {
      onSuccess?.()
      handleClose()
    }
  }

  // Validation logic
  const isAnspAnredeRequired = (watchedFields.anspNachname ?? '') !== '' || (watchedFields.anspVorname ?? '') !== ''
  const isNameRequired = watchedFields.anspAnrede !== 'Keine Angabe'

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(handleSubmit)} autoComplete='off'>
        <DialogContent className='max-w-4xl'>
          <DialogHeader>
            <DialogTitle>Ansprechpartner bearbeiten</DialogTitle>
          </DialogHeader>

          <div className='flex flex-col sm:flex-row gap-6 py-4'>
            {/* Left Column - Personal Info */}
            <div className='flex flex-col gap-4 flex-1'>
              <SelectFormField label='Anrede' name='anspAnrede' items={SALUTATIONS} required={isAnspAnredeRequired} />
              <TextFormInput label='Titel' name='anspTitel' />
              <TextFormInput label='Vorname' name='anspVorname' />
              <TextFormInput label='Nachname' name='anspNachname' required={isNameRequired} />
              <TextFormInput label='Abteilung' name='anspAbteilung' maxLength={35} required={!isNameRequired} />
              <TextFormInput label='Funktion' name='anspFunktion' />
            </div>

            {/* Right Column - Contact Info */}
            <div className='flex flex-col gap-4 flex-1'>
              <PhoneFormInput label='Mobil' name='anspMobil' codeName='anspMobilCode' />
              <PhoneFormInput label='Telefon' name='anspTel' codeName='anspTelCode' />
              <PhoneFormInput label='Fax' name='anspFax' codeName='anspFaxCode' />

              {/* Email Toggle */}
              <div className='flex items-center gap-2'>
                <Switch
                  id='anspHasEmail'
                  checked={watchedFields.anspHasEmail ?? false}
                  onCheckedChange={(checked) => methods.setValue('anspHasEmail', checked)}
                />
                <Label htmlFor='anspHasEmail' className='cursor-pointer'>
                  Kunde hat Email
                </Label>
              </div>

              {/* Email Input (conditional) */}
              {watchedFields.anspHasEmail && (
                <TextFormInput label='E-Mail' name='anspEmail' type='email' required={watchedFields.anspHasEmail} />
              )}
            </div>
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
