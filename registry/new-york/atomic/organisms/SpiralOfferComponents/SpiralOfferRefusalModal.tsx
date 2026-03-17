'use client'

import { useCallback, useMemo, useState, type FC } from 'react'
import { toast } from 'react-toastify'

// Atomic Components
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription
} from '@/components/atomic/atoms/Dialog'
import { Button } from '@/components/atomic/atoms/Button'
import { Checkbox } from '@/components/atomic/atoms/Checkbox'
import { Label } from '@/components/atomic/atoms/Label'
import { Textarea } from '@/components/atomic/atoms/Textarea'

// Types & Context
import type { SpiralOfferDto } from '@/api/dtos/spiralOfferDto'
import type { ISpiralOfferStatusRequest } from '@/api/request/spiralOfferStatusRequest'
import { useSpiralOfferContext } from './SpiralOfferContext'

// Utilities
import { formatDate } from '@/utilities/date'

// ============================================
// Constants
// ============================================

const REFUSAL_REASONS = [
  'Zu teuer',
  'Zu lange Lieferzeit',
  'Falsch angeboten',
  'Preisauskunft',
  'Sonstiger Grund'
] as const

type RefusalReason = (typeof REFUSAL_REASONS)[number]

// ============================================
// Types
// ============================================

interface SpiralOfferRefusalModalProps {
  /** The offer to refuse */
  offer: SpiralOfferDto
}

// ============================================
// Component
// ============================================

export const SpiralOfferRefusalModal: FC<SpiralOfferRefusalModalProps> = ({ offer }) => {
  const { isRefuseModalOpen, handleRefuseModalToggle, handleSubmit } = useSpiralOfferContext()

  // ============================================
  // State
  // ============================================

  const [selectedReasons, setSelectedReasons] = useState<RefusalReason[]>([])
  const [customReason, setCustomReason] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // ============================================
  // Computed Values
  // ============================================

  const showCustomReasonField = useMemo(() => selectedReasons.includes('Sonstiger Grund'), [selectedReasons])

  const formattedOfferValue = useMemo(
    () =>
      offer.discountedPrice?.toLocaleString('de-DE', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }),
    [offer.discountedPrice]
  )

  // ============================================
  // Handlers
  // ============================================

  const handleReasonToggle = useCallback((reason: RefusalReason) => {
    setSelectedReasons((prev) => (prev.includes(reason) ? prev.filter((r) => r !== reason) : [...prev, reason]))
  }, [])

  const handleClose = useCallback(() => {
    // Reset state
    setSelectedReasons([])
    setCustomReason('')
    setIsSubmitting(false)
    handleRefuseModalToggle()
  }, [handleRefuseModalToggle])

  const handleSubmitRefuse = useCallback(async () => {
    if (selectedReasons.length === 0) {
      toast.error('Bitte wählen Sie mindestens einen Grund aus')
      return
    }

    setIsSubmitting(true)

    const params: ISpiralOfferStatusRequest = {
      id: offer.id,
      status: 'Abgelehnt',
      reasons: selectedReasons.length > 0 ? [...selectedReasons] : undefined,
      diverse: customReason.trim() || undefined
    }

    const success = await handleSubmit(params)

    if (success) {
      handleClose()
    } else {
      setIsSubmitting(false)
    }
  }, [offer.id, selectedReasons, customReason, handleSubmit, handleClose])

  // ============================================
  // Render
  // ============================================

  return (
    <Dialog open={isRefuseModalOpen} onOpenChange={handleClose}>
      <DialogContent className='sm:max-w-md'>
        {/* Header */}
        <DialogHeader>
          <DialogTitle className='heading-1'>Ablehnungsgrund</DialogTitle>
          <DialogDescription asChild>
            <div className='flex flex-col gap-2 pt-2'>
              <div className='flex items-center gap-2'>
                <span className='text-muted-foreground'>Angebotswert:</span>
                <span className='font-semibold text-foreground'>
                  {formattedOfferValue} {offer.currency}
                </span>
              </div>
              {offer.validTo && (
                <div className='flex items-center gap-2'>
                  <span className='text-muted-foreground'>Gültig bis:</span>
                  <span className='font-semibold text-foreground'>{formatDate(offer.validTo)}</span>
                </div>
              )}
            </div>
          </DialogDescription>
        </DialogHeader>

        {/* Body: Reason Checkboxes */}
        <div className='flex flex-col gap-4 py-4'>
          <p className='font-semibold'>Gründe</p>
          <div className='flex flex-col gap-3'>
            {REFUSAL_REASONS.map((reason) => (
              <div key={reason} className='flex items-center gap-2'>
                <Checkbox
                  id={`reason-${reason}`}
                  checked={selectedReasons.includes(reason)}
                  onCheckedChange={() => handleReasonToggle(reason)}
                />
                <Label htmlFor={`reason-${reason}`} className='cursor-pointer'>
                  {reason}
                </Label>
              </div>
            ))}
          </div>

          {/* Custom Reason Textarea */}
          {showCustomReasonField && (
            <Textarea
              placeholder='Bitte geben Sie den Grund an...'
              value={customReason}
              onChange={(e) => setCustomReason(e.target.value)}
              className='mt-2'
            />
          )}
        </div>

        {/* Footer */}
        <DialogFooter className='gap-2 sm:gap-0'>
          <Button variant='outline' onClick={handleClose} disabled={isSubmitting}>
            Abbrechen
          </Button>
          <Button variant='destructive' onClick={handleSubmitRefuse} isLoading={isSubmitting}>
            Ablehnen
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
