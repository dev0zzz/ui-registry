'use client'

import * as React from 'react'
import { FileSpreadsheet } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '@/components/atomic/atoms/Dialog'
import { Button } from '@/components/atomic/atoms/Button'
import { Progress } from '@/components/atomic/atoms/Progress'
import type { ExportProgress } from '../hooks/useDataGridExport'

// ============================================
// Types
// ============================================

export interface DataGridExportDialogProps {
  /** Whether the dialog is open */
  open: boolean
  /** Callback to close the dialog */
  onOpenChange: (open: boolean) => void
  /** Current export progress */
  progress: ExportProgress
  /** Total record count (if known) */
  totalCount: number | null
  /** Cancel export callback */
  onCancel: () => void
}

// ============================================
// Component
// ============================================

function DataGridExportDialog({ open, onOpenChange, progress, totalCount, onCancel }: DataGridExportDialogProps) {
  const handleCancel = () => {
    onCancel()
    onOpenChange(false)
  }

  const isComplete = progress.phase === 'complete'
  const isError = progress.phase === 'error'
  const isProcessing = progress.phase !== 'idle' && progress.phase !== 'complete' && progress.phase !== 'error'

  // Close dialog when complete
  React.useEffect(() => {
    if (isComplete) {
      const timer = setTimeout(() => {
        onOpenChange(false)
      }, 1500)
      return () => clearTimeout(timer)
    }
  }, [isComplete, onOpenChange])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2'>
            <FileSpreadsheet className='h-5 w-5 text-success' />
            Daten Export
          </DialogTitle>
          <DialogDescription>
            {isComplete
              ? 'Der Export wurde erfolgreich abgeschlossen.'
              : isError
                ? 'Ein Fehler ist beim Export aufgetreten.'
                : 'Ihre Daten werden exportiert. Bitte schließen Sie das Fenster nicht.'}
          </DialogDescription>
        </DialogHeader>

        <div className='space-y-4 py-4'>
          {/* Record count */}
          {totalCount !== null && (
            <div className='flex items-center justify-between text-sm'>
              <span className='text-muted-foreground'>Anzahl Elemente:</span>
              <span className='font-medium'>{totalCount.toLocaleString('de-DE')}</span>
            </div>
          )}

          {/* Progress bar */}
          <Progress
            value={progress.value}
            variant={isComplete ? 'success' : isError ? 'destructive' : 'default'}
            indeterminate={progress.phase === 'fetching' && progress.value < 10}
            showLabel
          />

          {/* Status message */}
          {progress.message && (
            <p className={`text-sm ${isComplete ? 'text-success' : isError ? 'text-destructive' : 'text-primary'}`}>
              {progress.message}
            </p>
          )}

          {/* Info text */}
          {isProcessing && (
            <p className='text-xs text-muted-foreground'>50.000 Zeilen bedeuten 5-10 Sekunden Wartezeit</p>
          )}
        </div>

        <DialogFooter>
          {isComplete ? (
            <Button variant='outline' onClick={() => onOpenChange(false)}>
              Schließen
            </Button>
          ) : isError ? (
            <Button variant='outline' onClick={() => onOpenChange(false)}>
              Schließen
            </Button>
          ) : (
            <Button variant='destructive' onClick={handleCancel}>
              Export Abbrechen
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

DataGridExportDialog.displayName = 'DataGridExportDialog'

export { DataGridExportDialog }
