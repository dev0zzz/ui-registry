'use client'

import { useState, type JSX } from 'react'
import { FormProvider, type SubmitHandler, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { parse, isValid } from 'date-fns'
import { toast } from 'react-toastify'

import type { PriceListRequest } from '@/api/request/priceListRequest'
import type { PriceListDto } from '@/api/dtos/priceListDto'
import { Button } from '@/components/atomic/atoms/Button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/atomic/atoms/Dialog'
import { Select } from '@/components/atomic/atoms/Select'
import { Combobox } from '@/components/atomic/atoms/Combobox'
import { DatePicker } from '@/components/atomic/atoms/DatePicker'
import { Label } from '@/components/atomic/atoms/Label'

// ============================================
// Constants
// ============================================

const PRICELIST_TYPES = [
  { label: 'Bruttopreisliste', value: 'Bruttopreisliste' },
  { label: 'Nettopreisliste', value: 'Nettopreisliste' },
  { label: 'Verkaufspreise', value: 'Verkaufspreise' }
]

// ============================================
// Schema
// ============================================

type FormFields = {
  year: string
  type: string
  validFrom?: string
  validTo?: string
}

const schema = z.object({
  year: z.string().min(4, { message: 'Ungültiger Wert' }),
  type: z.string().min(1, { message: 'Ungültiger Wert' }),
  validFrom: z.string().min(1, { message: 'Datum erforderlich' }),
  validTo: z.string().optional()
})

// ============================================
// Types
// ============================================

/** Response type for onUpdatePriceList callback */
export interface UpdatePriceListResponse {
  success: boolean
  message?: string
}

export interface EditPriceListModalProps {
  /** Price list data to edit */
  file: PriceListDto
  /** Whether the modal is open */
  isOpen: boolean
  /** Callback when modal open state changes */
  onOpenChange: (open: boolean) => void
  /** Callback to invalidate/refetch data */
  invalidate: () => void
  /** Callback to update the price list */
  onUpdatePriceList: (params: PriceListRequest) => Promise<UpdatePriceListResponse>
}

interface FileName {
  prefix: string
  type: string
  year: string
}

// ============================================
// Component
// ============================================

/**
 * Modal for editing an existing price list.
 *
 * Features:
 * - Edit year/category
 * - Edit price list type
 * - Edit validity date range
 *
 * @example
 * ```tsx
 * <EditPriceListModal
 *   file={priceListData}
 *   isOpen={isOpen}
 *   onOpen={onOpen}
 *   onOpenChange={onOpenChange}
 *   invalidate={() => refetch()}
 * />
 * ```
 */
function EditPriceListModal({
  file,
  isOpen,
  onOpenChange,
  invalidate,
  onUpdatePriceList
}: EditPriceListModalProps): JSX.Element {
  const currentYear = new Date().getFullYear().toString()

  const [fileName, setFileName] = useState<FileName>({
    prefix: file.file.split('_')[0],
    type: file.type,
    year: file.year
  })

  // Helper to convert ISO date string to yyyy-MM-dd format
  const formatInitialDate = (isoDate?: string): string | undefined => {
    if (!isoDate) return undefined
    return isoDate.split('T')[0]
  }

  const methods = useForm<FormFields>({
    resolver: zodResolver(schema),
    defaultValues: {
      year: file.year || currentYear,
      type: file.type || PRICELIST_TYPES[0].value,
      validFrom: formatInitialDate(file.validFrom),
      validTo: formatInitialDate(file.validTo)
    }
  })

  const formValues = useWatch({ control: methods.control })

  const years = [
    { value: (Number(currentYear) + 1).toString(), label: (Number(currentYear) + 1).toString() },
    { value: currentYear, label: currentYear },
    { value: (Number(currentYear) - 1).toString(), label: (Number(currentYear) - 1).toString() },
    { value: 'Sonstige', label: 'Sonstige' }
  ]

  // Helper to parse string date to Date
  const parseStringDate = (dateStr?: string): Date | undefined => {
    if (!dateStr) return undefined
    const parsed = parse(dateStr, 'yyyy-MM-dd', new Date())
    return isValid(parsed) ? parsed : undefined
  }

  const onSubmit: SubmitHandler<FormFields> = async (data) => {
    try {
      const params: PriceListRequest = {
        id: file.id,
        supplierId: file.supplierId,
        type: data.type,
        year: data.year,
        validFrom: parseStringDate(data.validFrom),
        validTo: parseStringDate(data.validTo)
      }
      const resp = await onUpdatePriceList(params)
      if (!resp.success) {
        toast.error('Fehler beim Aktualisieren der Preisliste: ' + (resp.message ?? 'Unbekannter Fehler'))
        return
      }
      onOpenChange(false)
      invalidate()
    } catch (error) {
      console.error('Error submitting form:', error)
    }
  }

  return (
    <FormProvider {...methods}>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className='max-w-2xl bg-card'>
          <form onSubmit={methods.handleSubmit(onSubmit)} className='flex flex-col gap-4'>
            <DialogHeader className='border-b border-border pb-4'>
              <DialogTitle className='heading-2'>Preisliste bearbeiten</DialogTitle>
            </DialogHeader>

            <div className='flex flex-col gap-6 py-4'>
              <div className='flex gap-4'>
                <div className='flex-1 flex flex-col gap-2'>
                  <Label>Jahr *</Label>
                  <Select
                    placeholder='Jahr wählen'
                    options={years}
                    value={formValues.year}
                    onValueChange={(val) => {
                      setFileName({ ...fileName, year: val })
                      methods.setValue('year', val)
                    }}
                  />
                </div>
                <div className='flex-1 flex flex-col gap-2'>
                  <Label>Bezeichnung *</Label>
                  <Combobox
                    placeholder='Typ wählen'
                    options={PRICELIST_TYPES.map((t) => ({ value: t.value, label: t.label }))}
                    value={formValues.type}
                    onChange={(val) => {
                      setFileName({ ...fileName, type: val ?? '' })
                      methods.setValue('type', val ?? '')
                    }}
                  />
                </div>
              </div>

              <div className='flex gap-4'>
                <div className='flex-1 flex flex-col gap-2'>
                  <Label>Gültig von *</Label>
                  <DatePicker
                    placeholder='Datum wählen'
                    value={formValues.validFrom}
                    onChange={(val) => methods.setValue('validFrom', val)}
                  />
                </div>
                <div className='flex-1 flex flex-col gap-2'>
                  <Label>Gültig bis</Label>
                  <DatePicker
                    placeholder='Datum wählen'
                    value={formValues.validTo}
                    onChange={(val) => methods.setValue('validTo', val)}
                  />
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button variant='ghost' size='default' className='w-32' onClick={() => onOpenChange(false)} type='button'>
                Abbrechen
              </Button>
              <Button type='submit' size='default' className='w-32'>
                Speichern
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </FormProvider>
  )
}

EditPriceListModal.displayName = 'EditPriceListModal'

export { EditPriceListModal }
