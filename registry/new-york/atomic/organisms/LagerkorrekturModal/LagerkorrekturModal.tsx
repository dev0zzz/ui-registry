'use client'

import * as React from 'react'

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription
} from '@/components/atomic/atoms/Dialog'
import { Button } from '@/components/atomic/atoms/Button'
import { Input } from '@/components/atomic/atoms/Input'
import { Textarea } from '@/components/atomic/atoms/Textarea'
import { Label } from '@/components/atomic/atoms/Label'

export interface LagerkorrekturModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  artNr: string
  artName: string
  lagNr: string
  onSubmit: (correctedAvailable: number, reason?: string) => void
  isSubmitting?: boolean
}

export function LagerkorrekturModal({
  open,
  onOpenChange,
  artNr,
  artName,
  lagNr,
  onSubmit,
  isSubmitting = false
}: LagerkorrekturModalProps): React.JSX.Element {
  const [value, setValue] = React.useState('')
  const [reason, setReason] = React.useState('')

  React.useEffect(() => {
    if (open) {
      setValue('')
      setReason('')
    }
  }, [open])

  const handleSubmit = () => {
    const num = Number(value)
    if (isNaN(num)) return
    onSubmit(num, reason || undefined)
  }

  const isValid = value !== '' && !isNaN(Number(value))

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-[420px]'>
        <DialogHeader>
          <DialogTitle>Bestand korrigieren</DialogTitle>
          <DialogDescription>
            {artNr} &mdash; {artName} (Lager: {lagNr})
          </DialogDescription>
        </DialogHeader>

        <div className='space-y-4 py-4'>
          <div className='space-y-2'>
            <Label htmlFor='correctedAvailable'>Verfügbar korrigiert</Label>
            <Input
              id='correctedAvailable'
              type='number'
              placeholder='z.B. 42'
              value={value}
              onChange={(e) => setValue(e.target.value)}
              autoFocus
            />
          </div>

          <div className='space-y-2'>
            <Label htmlFor='reason'>Begründung (optional)</Label>
            <Textarea
              id='reason'
              placeholder='z.B. Inventur durchgeführt...'
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant='outline' onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            Abbrechen
          </Button>
          <Button onClick={handleSubmit} disabled={!isValid || isSubmitting}>
            {isSubmitting ? 'Speichere...' : 'Speichern'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
