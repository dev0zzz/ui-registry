'use client'

import { useState, type JSX } from 'react'
import { Edit } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/atomic/atoms/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/atomic/atoms/Card'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/atomic/atoms/Dialog'
import { Spinner } from '@/components/atomic/atoms/Spinner'
import { Textarea } from '@/components/atomic/atoms/Textarea'

// ============================================
// Types
// ============================================

export interface EditableNoteCardProps {
  title: string
  note?: string | null
  isLoading?: boolean
  className?: string
  compact?: boolean
  editable?: boolean
  emptyMessage?: string
  dialogTitle?: string
  placeholder?: string
  onSave?: (note: string) => Promise<void>
  onSuccess?: () => void
}

// ============================================
// Internal: Edit Modal
// ============================================

interface EditNoteModalProps {
  currentNote: string
  placeholder: string
  onClose: () => void
  onSave: (note: string) => Promise<void>
  onSuccess?: () => void
}

function EditNoteModal({
  currentNote,
  placeholder,
  onClose,
  onSave,
  onSuccess,
}: EditNoteModalProps): JSX.Element {
  const [note, setNote] = useState(currentNote)
  const [isPending, setIsPending] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsPending(true)
    try {
      await onSave(note)
      onSuccess?.()
      onClose()
    } finally {
      setIsPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder={placeholder}
        rows={15}
        className="min-h-[300px]"
      />
      <DialogFooter className="gap-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? <Spinner size="sm" className="mr-2" /> : null}
          Save
        </Button>
      </DialogFooter>
    </form>
  )
}

// ============================================
// Component
// ============================================

export function EditableNoteCard({
  title,
  note,
  isLoading = false,
  className,
  compact = false,
  editable = false,
  emptyMessage = 'No note yet',
  dialogTitle = 'Edit Note',
  placeholder = 'Enter note...',
  onSave,
  onSuccess,
}: EditableNoteCardProps): JSX.Element {
  const [isEditOpen, setIsEditOpen] = useState(false)

  if (isLoading) {
    return (
      <Card className={cn(compact ? 'h-32' : 'min-h-64', className)}>
        <div className={cn('flex items-center justify-center h-full', compact ? 'h-32' : 'min-h-64')}>
          <Spinner size="lg" />
        </div>
      </Card>
    )
  }

  const noteText = note || ''
  const hasNote = noteText.length > 0

  return (
    <Card className={cn(compact ? '' : 'min-h-64', className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {title}
        </CardTitle>
        {editable && onSave && (
          <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon" className="h-6 w-6">
                <Edit className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl">
              <DialogHeader>
                <DialogTitle>{dialogTitle}</DialogTitle>
              </DialogHeader>
              <EditNoteModal
                currentNote={noteText}
                placeholder={placeholder}
                onClose={() => setIsEditOpen(false)}
                onSave={onSave}
                onSuccess={onSuccess}
              />
            </DialogContent>
          </Dialog>
        )}
      </CardHeader>
      <CardContent>
        <div className="text-sm whitespace-pre-wrap break-words">
          {hasNote ? noteText : <span className="text-muted-foreground">{emptyMessage}</span>}
        </div>
      </CardContent>
    </Card>
  )
}

EditableNoteCard.displayName = 'EditableNoteCard'
