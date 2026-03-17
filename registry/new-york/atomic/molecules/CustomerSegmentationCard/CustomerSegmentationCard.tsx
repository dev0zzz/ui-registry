'use client'

import { useState, type JSX } from 'react'
import { cn } from '@/lib/utils'
import { z } from 'zod'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Edit, Info } from 'lucide-react'
import { Spinner } from '@/components/atomic/atoms/Spinner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/atomic/atoms/Card'
import { Button } from '@/components/atomic/atoms/Button'
import { Badge } from '@/components/atomic/atoms/Badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter
} from '@/components/atomic/atoms/Dialog'
import {
  SelectRoot as Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/atomic/atoms/Select'
import { PopoverRoot as Popover, PopoverContent, PopoverTrigger } from '@/components/atomic/atoms/Popover'

// ============================================
// Types
// ============================================

export interface CustomerSegmentation {
  category?: string
  companySize?: string
  interestCategories?: string[]
}

/** Segmentation options for dropdowns */
export interface SegmentationOptions {
  categories: Array<{ id: string; value: string }>
  companySizes: Array<{ id: string; value: string }>
  interestCategories: Array<{ id: string; value: string }>
}

/** Form values for segmentation update */
export interface SegmentationFormValues {
  companySize?: string
  category: string
  interestCategories: string[]
}

export interface CustomerSegmentationCardProps {
  /** Customer ID (used for edit functionality) */
  customerId: string
  /** Segmentation data to display */
  segmentation?: CustomerSegmentation | null
  /** Whether data is loading */
  isLoading?: boolean
  /** Additional className */
  className?: string
  /** Compact mode (no min-height) */
  compact?: boolean
  /** Whether editing is allowed (requires permission) */
  editable?: boolean
  /** Callback when segmentation is updated (called after successful save) */
  onUpdate?: () => void
  /** Segmentation dropdown options (required for editable mode) */
  segmentationOptions?: SegmentationOptions | null
  /** Loading state for segmentation options */
  isLoadingOptions?: boolean
  /** Callback to save segmentation (required for editable mode) */
  onSave?: (values: SegmentationFormValues) => Promise<void>
}

// ============================================
// Form Schema
// ============================================

const formSchema = z.object({
  companySize: z.string().optional().or(z.literal('')),
  category: z.string().min(1, 'Kategorie ist erforderlich'),
  interestCategories: z.array(z.string())
})

type FormValues = z.infer<typeof formSchema>

// ============================================
// Helper Components
// ============================================

function InfoTooltip({ label }: { label: string }): JSX.Element {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant='ghost' size='icon' className='h-4 w-4 p-0'>
          <Info className='h-3 w-3 text-primary' />
        </Button>
      </PopoverTrigger>
      <PopoverContent side='top' className='text-xs px-2 py-1'>
        {label}
      </PopoverContent>
    </Popover>
  )
}

// ============================================
// Edit Modal
// ============================================

interface EditSegmentationModalProps {
  segmentation: CustomerSegmentation | null
  segmentationOptions: SegmentationOptions | null
  isLoadingOptions?: boolean
  onClose: () => void
  onSave: (values: SegmentationFormValues) => Promise<void>
  onSuccess: () => void
}

function EditSegmentationModal({
  segmentation,
  segmentationOptions,
  isLoadingOptions,
  onClose,
  onSave,
  onSuccess
}: EditSegmentationModalProps) {
  const [isPending, setIsPending] = useState(false)

  const {
    handleSubmit,
    setValue,
    control,
    formState: { errors }
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      companySize: segmentation?.companySize || '',
      category: segmentation?.category || '',
      interestCategories: segmentation?.interestCategories || []
    }
  })

  const watchedFields = useWatch({ control })

  const onSubmit = async (values: FormValues) => {
    setIsPending(true)
    try {
      await onSave({
        companySize: values.companySize,
        category: values.category,
        interestCategories: values.interestCategories
      })
      onSuccess()
      onClose()
    } catch {
      // Error handling is done in the onSave callback
    } finally {
      setIsPending(false)
    }
  }

  if (isLoadingOptions) {
    return (
      <div className='flex items-center justify-center py-8'>
        <Spinner size='lg' />
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className='flex flex-col gap-4'>
      {/* Category Select */}
      <div className='space-y-2'>
        <label htmlFor='category-select' className='text-sm font-medium'>
          Firmenkategorie *
        </label>
        <Select value={watchedFields.category} onValueChange={(value) => setValue('category', value)}>
          <SelectTrigger id='category-select' className={errors.category ? 'border-destructive' : ''}>
            <SelectValue placeholder='Kategorie auswählen' />
          </SelectTrigger>
          <SelectContent>
            {segmentationOptions?.categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.value}>
                {cat.value}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.category && <p className='text-xs text-destructive'>{errors.category.message}</p>}
      </div>

      {/* Company Size Select */}
      <div className='space-y-2'>
        <label htmlFor='company-size-select' className='text-sm font-medium'>
          Firmengröße
        </label>
        <Select value={watchedFields.companySize || ''} onValueChange={(value) => setValue('companySize', value)}>
          <SelectTrigger id='company-size-select'>
            <SelectValue placeholder='Größe auswählen' />
          </SelectTrigger>
          <SelectContent>
            {segmentationOptions?.companySizes.map((size) => (
              <SelectItem key={size.id} value={size.value}>
                {size.value}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Interest Categories Multi-Select */}
      <div className='space-y-2'>
        <label htmlFor='interest-categories-select' className='text-sm font-medium'>
          Interessensgruppe(n)
        </label>
        <div className='flex gap-2 flex-wrap min-h-[40px] p-2 border rounded-md'>
          {watchedFields.interestCategories && watchedFields.interestCategories.length > 0 ? (
            watchedFields.interestCategories.map((cat) => (
              <Badge key={cat} variant='default' className='bg-primary text-white'>
                {cat}
              </Badge>
            ))
          ) : (
            <span className='text-warning text-sm'>Keine Angabe</span>
          )}
        </div>
        <Select
          value=''
          onValueChange={(value) => {
            const current = watchedFields.interestCategories || []
            if (current.includes(value)) {
              setValue(
                'interestCategories',
                current.filter((c) => c !== value)
              )
            } else {
              setValue('interestCategories', [...current, value])
            }
          }}
        >
          <SelectTrigger id='interest-categories-select'>
            <SelectValue placeholder='Gruppe hinzufügen/entfernen' />
          </SelectTrigger>
          <SelectContent>
            {segmentationOptions?.interestCategories.map((cat) => (
              <SelectItem key={cat.id} value={cat.value}>
                {watchedFields.interestCategories?.includes(cat.value) ? '✓ ' : ''}
                {cat.value}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <DialogFooter className='gap-2'>
        <Button type='button' variant='outline' onClick={onClose}>
          Schließen
        </Button>
        <Button type='submit' disabled={isPending || !!errors.category}>
          {isPending ? <Spinner size='sm' className='mr-2' /> : null}
          Speichern
        </Button>
      </DialogFooter>
    </form>
  )
}

// ============================================
// Main Component
// ============================================

/**
 * CustomerSegmentationCard - Displays customer segmentation in a card
 *
 * Presentational component that displays segmentation data.
 * Data fetching and mutations should happen in the parent component.
 *
 * For editable mode, provide:
 * - segmentationOptions: dropdown options
 * - onSave: mutation handler
 *
 * @example
 * ```tsx
 * // Read-only mode:
 * <CustomerSegmentationCard
 *   customerId={customerId}
 *   segmentation={segmentation}
 *   isLoading={isLoading}
 *   editable={false}
 * />
 *
 * // Editable mode (use CustomerSegmentationCardWithData organism):
 * <CustomerSegmentationCard
 *   customerId={customerId}
 *   segmentation={segmentation}
 *   isLoading={isLoading}
 *   segmentationOptions={options}
 *   isLoadingOptions={isLoadingOptions}
 *   onSave={handleSave}
 *   onUpdate={refetch}
 *   editable
 * />
 * ```
 */
export function CustomerSegmentationCard({
  customerId: _customerId,
  segmentation,
  isLoading = false,
  className,
  compact = false,
  editable = true,
  onUpdate,
  segmentationOptions,
  isLoadingOptions,
  onSave
}: CustomerSegmentationCardProps) {
  const [isEditOpen, setIsEditOpen] = useState(false)

  // Editable mode requires onSave callback
  const canEdit = editable && !!onSave

  if (isLoading) {
    return (
      <Card className={cn(compact ? 'h-32' : 'min-h-64', className)}>
        <div className={cn('flex items-center justify-center h-full', compact ? 'h-32' : 'min-h-64')}>
          <Spinner size='lg' />
        </div>
      </Card>
    )
  }

  return (
    <Card className={cn(compact ? '' : 'min-h-64', className)}>
      <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
        <CardTitle className='text-xs font-medium uppercase tracking-wider text-muted-foreground'>
          Segmentierung
        </CardTitle>
        {canEdit && (
          <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
            <DialogTrigger asChild>
              <Button variant='ghost' size='icon' className='h-6 w-6'>
                <Edit className='h-4 w-4' />
              </Button>
            </DialogTrigger>
            <DialogContent className='max-w-md'>
              <DialogHeader>
                <DialogTitle>Daten ändern</DialogTitle>
              </DialogHeader>
              <EditSegmentationModal
                segmentation={segmentation || null}
                segmentationOptions={segmentationOptions || null}
                isLoadingOptions={isLoadingOptions}
                onClose={() => setIsEditOpen(false)}
                onSave={onSave}
                onSuccess={() => onUpdate?.()}
              />
            </DialogContent>
          </Dialog>
        )}
      </CardHeader>
      <CardContent className='space-y-4'>
        {/* Category & Company Size Row */}
        <div className='flex gap-4 text-sm'>
          {/* Category */}
          <div className='flex items-center gap-1'>
            <span className={segmentation?.category ? 'font-semibold' : 'text-warning font-semibold'}>
              {segmentation?.category || 'Keine Angabe *'}
            </span>
            <InfoTooltip label='Firmenkategorie' />
          </div>

          {/* Company Size */}
          <div className='flex items-center gap-1'>
            <span className={segmentation?.companySize ? 'font-semibold' : 'text-warning font-semibold'}>
              {segmentation?.companySize || 'Keine Angabe *'}
            </span>
            <InfoTooltip label='Firmengröße' />
          </div>
        </div>

        {/* Interest Categories */}
        <div className='flex gap-2 flex-wrap items-center'>
          {segmentation?.interestCategories && segmentation.interestCategories.length > 0 ? (
            segmentation.interestCategories.map((cat) => (
              <Badge key={cat} size='sm' className='bg-primary text-white'>
                {cat}
              </Badge>
            ))
          ) : (
            <span className='text-warning font-semibold text-sm'>Keine Angabe *</span>
          )}
          <InfoTooltip label='Interessensgruppe(n)' />
        </div>
      </CardContent>
    </Card>
  )
}
