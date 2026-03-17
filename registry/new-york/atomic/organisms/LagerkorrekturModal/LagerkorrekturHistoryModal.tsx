'use client'

import * as React from 'react'

import { formatDate } from '@/utilities/date'
import type { LagerkorrekturHistoryDto } from '@/api/dtos/lagerkorrekturDto'
import { SpiralSpinner } from '@/components/atomic/atoms/SpiralSpinner'
import { Dash } from '@/components/atomic/atoms/Dash'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/atomic/atoms/Dialog'

export interface LagerkorrekturHistoryModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  artNr: string
  artName: string
  lagNr: string
  history: LagerkorrekturHistoryDto[] | undefined
  isLoading?: boolean
}

export function LagerkorrekturHistoryModal({
  open,
  onOpenChange,
  artNr,
  artName,
  lagNr,
  history,
  isLoading = false
}: LagerkorrekturHistoryModalProps): React.JSX.Element {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-[560px]'>
        <DialogHeader>
          <DialogTitle>Korrektur-Historie</DialogTitle>
          <DialogDescription>
            {artNr} &mdash; {artName} (Lager: {lagNr})
          </DialogDescription>
        </DialogHeader>

        <div className='py-4'>
          {isLoading ? (
            <div className='flex items-center justify-center h-24'>
              <SpiralSpinner size='lg' />
            </div>
          ) : !history || history.length === 0 ? (
            <p className='text-sm text-muted-foreground text-center py-6'>Keine Korrekturen vorhanden.</p>
          ) : (
            <div className='overflow-auto max-h-[400px]'>
              <table className='w-full text-sm'>
                <thead className='sticky top-0 bg-card'>
                  <tr className='border-b border-border text-left'>
                    <th className='py-2 pr-3 font-medium'>Datum</th>
                    <th className='py-2 pr-3 font-medium text-right'>Wert</th>
                    <th className='py-2 pr-3 font-medium'>Begründung</th>
                    <th className='py-2 font-medium'>Benutzer</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((entry) => (
                    <tr key={entry.id} className='border-b border-border/50'>
                      <td className='py-2 pr-3 text-muted-foreground'>{formatDate(entry.createdAt)}</td>
                      <td className='py-2 pr-3 text-right font-semibold'>{entry.correctedAvailable}</td>
                      <td className='py-2 pr-3'>{entry.reason || <Dash size='sm' />}</td>
                      <td className='py-2 text-muted-foreground'>{entry.createdByName || <Dash size='sm' />}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
