'use client'

import type { JSX } from 'react'
import { useForm, FormProvider, type Resolver, type SubmitHandler, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/atomic/atoms/Dialog'
import { Button } from '@/components/atomic/atoms/Button'
import { Switch } from '@/components/atomic/atoms/Switch'
import { Label } from '@/components/atomic/atoms/Label'
import { spiAnsprechpartnerDefault } from '@/api/dtos/spiAnsprechPerson'
import type { SpiAnsprechpartner } from '@/api/dtos/spiAnsprechPerson'
import { SALUTATIONS } from '@/utilities/constants/titles'
import { handleSetUrlParam } from '@/utilities/misc'
import { useCustomerContactContext } from '@/contexts/CustomerContactContext'
import { type BaseFormValues, baseFormSchema, getPhoneNumber } from '../../config/baseConfig'
import { TextFormInput } from '../forms/TextFormInput'
import { SelectFormField } from '../forms/SelectFormField'
import { PhoneFormInput } from '../forms/PhoneFormInput'

// ============================================
// Types
// ============================================

/** Result returned by onCreate callback */
export interface CreateContactResult {
  success: boolean
  id?: string
}

export interface CreateContactModalProps {
  /** Customer ID to create contact for */
  customerId: string
  /** Whether the modal is open */
  isOpen: boolean
  /** Close the modal */
  onClose: () => void
  /** Callback to create the contact - parent handles the actual API call */
  onCreate: (contact: SpiAnsprechpartner) => Promise<CreateContactResult>
  /** Callback after successful creation (parent handles query invalidation) */
  onSuccess?: () => void
}

// ============================================
// Component
// ============================================

/**
 * CreateContactModal - Modal for creating a new contact
 *
 * Full form with personal info, phone numbers, and email.
 */
export function CreateContactModal({
  customerId,
  isOpen,
  onClose,
  onCreate,
  onSuccess
}: CreateContactModalProps): JSX.Element {
  const { handleSetSelectedContactId } = useCustomerContactContext()
  const resolver: Resolver<BaseFormValues> = zodResolver(baseFormSchema)

  const methods = useForm({
    resolver,
    shouldFocusError: false,
    defaultValues: {
      anspHasEmail: true,
      anspEmail: '',
      anspAnrede: 'Keine Angabe',
      anspTitel: '',
      anspVorname: '',
      anspNachname: '',
      anspAbteilung: '',
      anspFunktion: '',
      anspMobil: '',
      anspMobilCode: '43',
      anspTel: '',
      anspTelCode: '43',
      anspFax: '',
      anspFaxCode: '43'
    }
  })

  const watchedFields = useWatch({ control: methods.control })

  const handleSubmit: SubmitHandler<BaseFormValues> = async (data) => {
    const newContact = spiAnsprechpartnerDefault(customerId)
    newContact.anspAnrede = data.anspAnrede
    newContact.anspTitel = data.anspTitel
    newContact.anspVorname = data.anspVorname
    newContact.anspNachname = data.anspNachname
    newContact.anspAbteilung = data.anspAbteilung
    newContact.anspFunktion = data.anspFunktion
    newContact.anspMobil = getPhoneNumber(data.anspMobilCode, data.anspMobil)
    newContact.anspTel = getPhoneNumber(data.anspTelCode, data.anspTel)
    newContact.anspFax = getPhoneNumber(data.anspFaxCode, data.anspFax)
    newContact.anspHasEmail = data.anspHasEmail
    newContact.anspEmail = data.anspEmail
    const result = await onCreate(newContact)
    if (result.success && result.id) {
      onSuccess?.()
      onClose()
      handleSetUrlParam('contact', result.id)
      handleSetSelectedContactId(Number(result.id))
    }
  }

  // Validation logic
  const isAnspAnredeRequired = (watchedFields.anspNachname ?? '') !== '' || (watchedFields.anspVorname ?? '') !== ''
  const isNameRequired = watchedFields.anspAnrede !== 'Keine Angabe'

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(handleSubmit)} autoComplete='off'>
          <DialogContent className='max-w-4xl'>
            <DialogHeader>
              <DialogTitle>Ansprechpartner erstellen</DialogTitle>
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
              <Button variant='outline' type='button' onClick={onClose}>
                Abbrechen
              </Button>
              <Button
                type='submit'
                disabled={methods.formState.isSubmitting}
                isLoading={methods.formState.isSubmitting}
              >
                Speichern
              </Button>
            </DialogFooter>
          </DialogContent>
        </form>
      </FormProvider>
    </Dialog>
  )
}
