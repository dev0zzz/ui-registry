'use client'

import type { JSX } from 'react'
import { useCallback, useMemo } from 'react'
import { useForm, FormProvider, type Resolver, type SubmitHandler } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import { DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/atomic/atoms/Dialog'
import { Button } from '@/components/atomic/atoms/Button'
import type { SpiAnsprechpartner } from '@/api/dtos/spiAnsprechPerson'
import { CustomerCatalog, type CustomerCatalogType } from '@/api/dtos/customerCatalog'
import { ContactService, type ContactServiceType } from '@/api/dtos/contactService'
import {
  type CatalogsAndServicesFormValues,
  catalogsAndServicesFormSchema,
  SERVICE_TYPES
} from '../../config/catalogsAndServicesConfig'
import { CATALOG_TYPES } from '../catalog/ContactCatalogTable'
import { CatalogNumberInput } from '../forms/CatalogNumberInput'
import { SwitchFormField } from '../forms/SwitchFormField'

// ============================================
// Types
// ============================================

export interface EditCatalogsModalContentProps {
  /** Close the modal */
  handleClose: () => void
  /** The contact to edit */
  contact: SpiAnsprechpartner
  /** Whether customer has flyer enabled (from parent) */
  customerHasFlyer?: boolean
  /** Callback to save the contact - parent handles the actual API call */
  onSave: (contact: SpiAnsprechpartner) => Promise<boolean>
  /** Callback after successful save (parent handles query invalidation) */
  onSuccess?: () => void
}

// ============================================
// Service Labels
// ============================================

const SERVICE_LABELS: Record<ContactServiceType, string> = {
  Catalog: 'Katalog',
  Flyer: 'Aussender',
  HebeTech: 'HebeTech',
  Kalibrieren: 'Kalibrieren',
  Drehmomentprüfung: 'Drehmomentprüfung',
  PSA: 'PSA',
  Elektrogeräte: 'Elektrogeräte',
  CT: 'CHECK+TRACK',
  Automaten: 'Automaten',
  WebShop: 'Webshop angesprochen'
}

// ============================================
// Component
// ============================================

/**
 * EditCatalogsModalContent - Modal content for editing catalogs and services
 *
 * Complex form with catalog amounts (stepper inputs) and service toggles.
 */
export function EditCatalogsModalContent({
  handleClose,
  contact,
  customerHasFlyer = false,
  onSave,
  onSuccess
}: EditCatalogsModalContentProps): JSX.Element {
  const resolver: Resolver<CatalogsAndServicesFormValues> = zodResolver(catalogsAndServicesFormSchema)

  // Get catalogs for current year
  const catalogsThisYear: CustomerCatalog[] = useMemo(() => {
    return contact.customerCatalogs.filter((c) => c.year === new Date().getFullYear())
  }, [contact.customerCatalogs])

  // Helper to get catalog by type
  const getCatalog = useCallback(
    (type: CustomerCatalogType) => {
      return catalogsThisYear.find((c) => c.type === type && c.year === new Date().getFullYear())
    },
    [catalogsThisYear]
  )

  // Helper to get service by type
  const getService = useCallback(
    (type: ContactServiceType) => {
      return contact.services.find((c) => c.type === type)
    },
    [contact.services]
  )

  const methods = useForm({
    resolver,
    shouldFocusError: false,
    defaultValues: {
      // Catalog amounts
      Softcover: getCatalog('Softcover')?.amount ?? 0,
      Hardcover: getCatalog('Hardcover')?.amount ?? 0,
      Tophit: getCatalog('Tophit')?.amount ?? 0,
      Arbeitschutz: getCatalog('Arbeitschutz')?.amount ?? 0,
      Hebezeug: getCatalog('Hebezeug')?.amount ?? 0,
      Spanabhebung: getCatalog('Spanabhebung')?.amount ?? 0,
      Makita: getCatalog('Makita')?.amount ?? 0,
      Munk: getCatalog('Munk')?.amount ?? 0,
      Rau: getCatalog('Rau')?.amount ?? 0,
      Service: getCatalog('Service')?.amount ?? 0,
      Zerspanung: getCatalog('Zerspanung')?.amount ?? 0,
      Custom1: getCatalog('Custom1')?.amount ?? 0,
      Custom2: getCatalog('Custom2')?.amount ?? 0,
      Custom3: getCatalog('Custom3')?.amount ?? 0,
      // Custom names
      Custom1Name: getCatalog('Custom1')?.customName ?? '',
      Custom2Name: getCatalog('Custom2')?.customName ?? '',
      Custom3Name: getCatalog('Custom3')?.customName ?? '',
      // Services
      Catalog: getService('Catalog')?.enabled ?? false,
      Flyer: getService('Flyer')?.enabled ?? false,
      HebeTech: getService('HebeTech')?.enabled ?? false,
      Kalibrieren: getService('Kalibrieren')?.enabled ?? false,
      Drehmomentprüfung: getService('Drehmomentprüfung')?.enabled ?? false,
      PSA: getService('PSA')?.enabled ?? false,
      Elektrogeräte: getService('Elektrogeräte')?.enabled ?? false,
      CT: getService('CT')?.enabled ?? false,
      Automaten: getService('Automaten')?.enabled ?? false,
      WebShop: getService('WebShop')?.enabled ?? false
    }
  })

  const handleSubmit: SubmitHandler<CatalogsAndServicesFormValues> = async (data) => {
    const editedContact = { ...contact }

    // Update service flags on contact
    if (editedContact.anspGebiet1 !== data.HebeTech) editedContact.anspGebiet1 = data.HebeTech
    if (editedContact.anspGebiet2 !== data.Kalibrieren) editedContact.anspGebiet2 = data.Kalibrieren
    if (editedContact.anspGebiet3 !== data.Drehmomentprüfung) editedContact.anspGebiet3 = data.Drehmomentprüfung
    if (editedContact.anspGebiet4 !== data.PSA) editedContact.anspGebiet4 = data.PSA
    if (editedContact.anspGebiet5 !== data.Elektrogeräte) editedContact.anspGebiet5 = data.Elektrogeräte
    if (editedContact.anspGebiet6 !== data.CT) editedContact.anspGebiet6 = data.CT
    if (editedContact.anspGebiet7 !== data.Automaten) editedContact.anspGebiet7 = data.Automaten
    // Inverse the value for these
    if (editedContact.anspKeinkatalog !== !data.Catalog) editedContact.anspKeinkatalog = !data.Catalog
    if (editedContact.anspKeinaussender !== !data.Flyer) editedContact.anspKeinaussender = !data.Flyer

    // Update catalogs
    CATALOG_TYPES.forEach((type) => {
      const oldValue = editedContact.customerCatalogs.find(
        (c) => c.type === type && c.year === new Date().getFullYear()
      )
      const newFormValue = data[type as keyof CatalogsAndServicesFormValues] as number

      if (!oldValue && newFormValue > 0) {
        const customName =
          type === 'Custom1' ? data.Custom1Name : type === 'Custom2' ? data.Custom2Name : data.Custom3Name
        editedContact.customerCatalogs.push(
          new CustomerCatalog(type, contact.anspId, new Date().getFullYear(), newFormValue, customName)
        )
      }
      if (oldValue) {
        editedContact.customerCatalogs = [
          ...editedContact.customerCatalogs.filter((c) => c.type !== type),
          {
            ...oldValue,
            amount: newFormValue,
            customName:
              type === 'Custom1'
                ? data.Custom1Name
                : type === 'Custom2'
                  ? data.Custom2Name
                  : type === 'Custom3'
                    ? data.Custom3Name
                    : oldValue.customName
          }
        ]
      }
    })

    // Update services
    SERVICE_TYPES.forEach((type) => {
      const oldValue = editedContact.services.find((c) => c.type === type)
      const newFormValue = data[type as keyof CatalogsAndServicesFormValues] as boolean

      if (!oldValue && newFormValue) {
        editedContact.services.push(new ContactService(type, contact.anspId, newFormValue))
      }
      if (oldValue) {
        editedContact.services = [
          ...editedContact.services.filter((c) => c.type !== type),
          {
            ...oldValue,
            enabled: newFormValue
          }
        ]
      }
    })

    const success = await onSave(editedContact)
    if (success) {
      onSuccess?.()
      handleClose()
    }
  }

  // Catalog labels mapping
  const CATALOG_LABELS: Record<CustomerCatalogType, string> = {
    Softcover: 'Softcover',
    Hardcover: 'Hardcover',
    Tophit: 'Top Hit',
    Arbeitschutz: 'Arbeitschutz',
    Hebezeug: 'Hebezeug',
    Spanabhebung: 'Spanabhebung',
    Makita: 'Makita',
    Munk: 'Munk',
    Rau: 'Rau',
    Service: 'Service',
    Zerspanung: 'Zerspanung',
    Custom1: 'Custom1',
    Custom2: 'Custom2',
    Custom3: 'Custom3'
  }

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(handleSubmit)} autoComplete='off'>
        <DialogContent className='max-w-4xl'>
          <DialogHeader>
            <DialogTitle>Kataloge und Dienstleistungen bearbeiten</DialogTitle>
          </DialogHeader>

          <div className='flex flex-col sm:flex-row gap-6 py-4'>
            {/* Left Column - Catalogs */}
            <div className='flex flex-col gap-2 flex-1'>
              {CATALOG_TYPES.map((type) => (
                <CatalogNumberInput
                  key={type}
                  label={CATALOG_LABELS[type]}
                  name={type as keyof CatalogsAndServicesFormValues}
                />
              ))}
            </div>

            {/* Right Column - Services */}
            <div className='flex flex-col gap-4 flex-1'>
              {SERVICE_TYPES.map((type) => (
                <SwitchFormField
                  key={type}
                  label={SERVICE_LABELS[type]}
                  name={type}
                  disabled={type === 'Flyer' && !customerHasFlyer}
                />
              ))}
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
