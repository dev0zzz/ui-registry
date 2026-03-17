'use client'

import { useState, useCallback, type JSX } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Upload, FileSpreadsheet, X } from 'lucide-react'
import { useDropzone } from 'react-dropzone'

import { Button } from '@/components/atomic/atoms/Button'
import { Label } from '@/components/atomic/atoms/Label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger
} from '@/components/atomic/atoms/Dialog'
import { SelectRoot, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/atomic/atoms/Select'
import { cn } from '@/lib/utils'

// ============================================
// Types
// ============================================

export type NewCustomerPrefix = 'Schober' | 'Herold'

const PREFIX_OPTIONS: { key: NewCustomerPrefix; value: string }[] = [
  { key: 'Schober', value: 'Schober' },
  { key: 'Herold', value: 'Herold' }
]

const MAX_FILE_SIZE = 20 * 1024 * 1024 // 20MB

// ============================================
// Schema
// ============================================

const importSchema = z.object({
  prefix: z.enum(['Schober', 'Herold'], { required_error: 'Prefix ist erforderlich' }),
  file: z.custom<File>((val) => val instanceof File, 'Datei ist erforderlich')
})

type ImportFormData = z.infer<typeof importSchema>

// ============================================
// Props
// ============================================

/** Response type for onImportCustomers callback */
export interface ImportCustomersResponse {
  success: boolean
  message?: string
}

export interface CampaignImportModalProps {
  /** Callback to import customers */
  onImportCustomers: (formData: FormData) => Promise<ImportCustomersResponse>
  /** Callback when import succeeds */
  onSuccess?: () => void
  /** Callback when import or validation fails */
  onError?: (message: string) => void
}

// ============================================
// Component
// ============================================

export function CampaignImportModal({ onImportCustomers, onSuccess, onError }: CampaignImportModalProps): JSX.Element {
  const [open, setOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const {
    setValue,
    watch,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<ImportFormData>({
    resolver: zodResolver(importSchema),
    defaultValues: {
      prefix: 'Schober'
    }
  })

  const watchedPrefix = watch('prefix')

  // File dropzone
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0]
        if (file.size > MAX_FILE_SIZE) {
          onError?.('Datei ist zu groß. Maximale Größe: 20MB')
          return
        }
        setSelectedFile(file)
        setValue('file', file)
      }
    },
    [setValue, onError]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls']
    },
    maxFiles: 1
  })

  const handleRemoveFile = (): void => {
    setSelectedFile(null)
    setValue('file', undefined as unknown as File)
  }

  const onSubmit = async (data: ImportFormData): Promise<void> => {
    setIsSubmitting(true)

    const formData = new FormData()
    formData.append('file', data.file)
    formData.append('prefix', data.prefix)

    try {
      const response = await onImportCustomers(formData)
      if (!response.success) {
        onError?.(response.message || 'Fehler beim Importieren der Kunden')
        return
      }
      handleClose()
      onSuccess?.()
    } catch {
      onError?.('Fehler beim Importieren der Kunden')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = (): void => {
    reset()
    setSelectedFile(null)
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant='outline'>
          <Upload className='h-4 w-4 mr-2' />
          Import Neukunden
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Import Neukunden</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className='space-y-4'>
          {/* Prefix Selection */}
          <div className='space-y-2'>
            <Label required>Prefix</Label>
            <SelectRoot value={watchedPrefix} onValueChange={(value) => setValue('prefix', value as NewCustomerPrefix)}>
              <SelectTrigger>
                <SelectValue placeholder='Prefix auswählen' />
              </SelectTrigger>
              <SelectContent>
                {PREFIX_OPTIONS.map((option) => (
                  <SelectItem key={option.key} value={option.key}>
                    {option.value}
                  </SelectItem>
                ))}
              </SelectContent>
            </SelectRoot>
          </div>

          {/* File Dropzone */}
          <div className='space-y-2'>
            <Label required>Excel-Datei</Label>
            {selectedFile ? (
              <div className='flex items-center gap-2 p-3 bg-muted rounded-lg border border-border'>
                <FileSpreadsheet className='h-5 w-5 text-success flex-shrink-0' />
                <span className='text-sm flex-1 truncate'>{selectedFile.name}</span>
                <Button type='button' variant='ghost' size='sm' onClick={handleRemoveFile} className='h-6 w-6 p-0'>
                  <X className='h-4 w-4' />
                </Button>
              </div>
            ) : (
              <div
                {...getRootProps()}
                className={cn(
                  'border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors',
                  isDragActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50',
                  errors.file && 'border-destructive'
                )}
              >
                <input {...getInputProps()} />
                <Upload className='h-8 w-8 mx-auto mb-2 text-muted-foreground' />
                <p className='text-sm text-muted-foreground'>
                  {isDragActive ? 'Datei hier ablegen...' : 'Excel-Datei hierher ziehen oder klicken zum Auswählen'}
                </p>
                <p className='text-xs text-muted-foreground mt-1'>Maximale Größe: 20MB</p>
              </div>
            )}
            {errors.file && <p className='text-sm text-destructive'>{errors.file.message as string}</p>}
          </div>

          <DialogFooter>
            <Button type='button' variant='outline' onClick={handleClose}>
              Abbrechen
            </Button>
            <Button type='submit' disabled={isSubmitting || !selectedFile}>
              {isSubmitting ? 'Importiert...' : 'Hochladen'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default CampaignImportModal
