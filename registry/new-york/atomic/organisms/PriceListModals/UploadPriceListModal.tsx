'use client'

import { useState, type JSX } from 'react'
import { useWatch, FormProvider, type SubmitHandler, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { parse, isValid } from 'date-fns'
import { toast } from 'react-toastify'
import { Plus } from 'lucide-react'

import { supplierService } from '@/api/services/supplier.service'
import type { PriceListRequest } from '@/api/request/priceListRequest'
import { Button } from '@/components/atomic/atoms/Button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/atomic/atoms/Dialog'
import { Select } from '@/components/atomic/atoms/Select'
import { Combobox } from '@/components/atomic/atoms/Combobox'
import { DatePicker } from '@/components/atomic/atoms/DatePicker'
import { Label } from '@/components/atomic/atoms/Label'
import { FileDropzone } from '@/components/atomic/molecules/FileDropzone'

// ============================================
// Constants
// ============================================

const PRICELIST_TYPES = [
  { label: 'Bruttopreisliste', value: 'Bruttopreisliste' },
  { label: 'Nettopreisliste', value: 'Nettopreisliste' },
  { label: 'Verkaufspreise', value: 'Verkaufspreise' }
]

const MAX_FILE_SIZE = 20 * 1024 * 1024

// ============================================
// Schema
// ============================================

type FormFields = {
  year: string
  type: string
  validFrom?: string
  validTo?: string
  files: File[]
}

const schema = z.object({
  year: z.string().min(4, { message: 'Ungültiger Wert' }),
  type: z.string().min(1, { message: 'Ungültiger Wert' }),
  validFrom: z.string().min(1, { message: 'Datum erforderlich' }),
  validTo: z.string().optional(),
  files:
    typeof window !== 'undefined'
      ? z.optional(
          z
            .array(z.instanceof(File))
            .refine((files: File[]) => (files.length > 0 ? files[0].size <= MAX_FILE_SIZE : true), 'Max size is 20MB.')
        )
      : z.optional(z.any())
})

// ============================================
// Types
// ============================================

export interface UploadPriceListModalProps {
  /** Supplier ID */
  id: string
  /** Supplier name (for filename prefix) */
  name?: string
  /** Callback to invalidate/refetch data */
  invalidate: () => void
  /** Show only icon without text */
  iconOnly?: boolean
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
 * Modal for uploading a new price list.
 *
 * Features:
 * - Year/category selection
 * - Price list type autocomplete
 * - Date range selection
 * - File upload with drag & drop
 * - Automatic filename preview
 *
 * @example
 * ```tsx
 * <UploadPriceListModal
 *   id="12345"
 *   name="Supplier Name"
 *   invalidate={() => refetch()}
 * />
 * ```
 */
function UploadPriceListModal({ id, name, invalidate, iconOnly = false }: UploadPriceListModalProps): JSX.Element {
  const [isOpen, setIsOpen] = useState(false)
  const currentYear = new Date().getFullYear().toString()

  const [fileName, setFileName] = useState<FileName>({
    prefix: name ?? id,
    type: 'Bruttopreisliste',
    year: currentYear
  })

  const methods = useForm<FormFields>({
    resolver: zodResolver(schema),
    defaultValues: {
      year: currentYear,
      type: 'Bruttopreisliste',
      validFrom: undefined,
      validTo: undefined,
      files: []
    }
  })

  const formValues = useWatch({ control: methods.control })
  const files = formValues.files || []

  const years = [
    { value: (Number(currentYear) + 1).toString(), label: (Number(currentYear) + 1).toString() },
    { value: currentYear, label: currentYear },
    { value: (Number(currentYear) - 1).toString(), label: (Number(currentYear) - 1).toString() },
    { value: 'Allgemein', label: 'Allgemein' }
  ]

  const handleOnClose = (): void => {
    methods.reset()
    setIsOpen(false)
  }

  // Helper to parse string date to Date
  const parseStringDate = (dateStr?: string): Date | undefined => {
    if (!dateStr) return undefined
    const parsed = parse(dateStr, 'yyyy-MM-dd', new Date())
    return isValid(parsed) ? parsed : undefined
  }

  const onSubmit: SubmitHandler<FormFields> = async (data) => {
    try {
      const params: PriceListRequest = {
        supplierId: id,
        type: data.type,
        year: data.year,
        validFrom: parseStringDate(data.validFrom),
        validTo: parseStringDate(data.validTo),
        file: data.files[0]
      }
      const resp = await supplierService.addPriceList(params)
      if (!resp.data.success) {
        toast.error('Fehler beim Hochladen der Preisliste: ' + (resp.data.message ?? 'Unbekannter Fehler'))
        return
      }
      handleOnClose()
      invalidate()
    } catch (error) {
      toast.error(
        'Fehler beim Hochladen der Preisliste: ' + (error instanceof Error ? error.message : 'Unbekannter Fehler')
      )
    }
  }

  return (
    <FormProvider {...methods}>
      <Button
        variant='default'
        size={iconOnly ? 'icon' : 'default'}
        onClick={() => setIsOpen(true)}
        className={iconOnly ? '' : 'mt-3 min-w-fit'}
      >
        <Plus className='size-4' />
        {!iconOnly && <span className='ml-2'>Preisliste hinzufügen</span>}
      </Button>

      <Dialog open={isOpen} onOpenChange={(open) => !open && handleOnClose()}>
        <DialogContent className='max-w-2xl bg-card'>
          <form onSubmit={methods.handleSubmit(onSubmit)} className='flex flex-col gap-4'>
            <DialogHeader className='border-b border-border pb-4'>
              <DialogTitle className='heading-2'>Preisliste hinzufügen</DialogTitle>
            </DialogHeader>

            <div className='flex flex-col gap-6 py-4'>
              <div className='flex gap-4'>
                <div className='flex-1 flex flex-col gap-2'>
                  <Label>Jahr / Kategorie *</Label>
                  <Select
                    placeholder='Jahr wählen'
                    options={years}
                    defaultValue={currentYear}
                    onValueChange={(val) => {
                      setFileName({ ...fileName, year: val })
                      methods.setValue('year', val)
                    }}
                    size='lg'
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
                    size='lg'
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
                    size='lg'
                  />
                </div>
                <div className='flex-1 flex flex-col gap-2'>
                  <Label>Gültig bis</Label>
                  <DatePicker
                    placeholder='Datum wählen'
                    value={formValues.validTo}
                    onChange={(val) => methods.setValue('validTo', val)}
                    size='lg'
                  />
                </div>
              </div>

              <FileDropzone<FormFields> name='files' allowedDocumentTypes='documents' />

              <div className='flex flex-col gap-2 my-4 pb-1 border-b-2 border-muted-foreground border-dotted'>
                <p className='text-muted-foreground text-sm'>Umbenannter Dateiname:</p>
                <p className='text-lg'>
                  {fileName.prefix}_{fileName.type || '...'}_{fileName.year}
                  {files[0] && `.${files[0]?.name?.split('.').pop()}`}
                </p>
              </div>
            </div>

            <DialogFooter>
              <Button variant='ghost' size='default' className='w-32' onClick={handleOnClose} type='button'>
                Abbrechen
              </Button>
              <Button type='submit' size='default' className='w-32' disabled={!files.length}>
                Speichern
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </FormProvider>
  )
}

UploadPriceListModal.displayName = 'UploadPriceListModal'

export { UploadPriceListModal }
