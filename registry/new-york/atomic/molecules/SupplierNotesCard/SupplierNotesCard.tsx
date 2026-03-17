'use client'

import type { JSX } from 'react'
import { EditableNoteCard } from '@/components/atomic/molecules/EditableNoteCard'

// ============================================
// Types
// ============================================

export interface SupplierNotesCardProps {
  /** Note text to display (from supplier DTO) */
  note?: string | null
  /** Additional className */
  className?: string
  /** Compact mode (smaller min-height) */
  compact?: boolean
}

// ============================================
// Component
// ============================================

/**
 * SupplierNotesCard - Read-only card displaying supplier notes
 *
 * Wrapper around EditableNoteCard in read-only mode.
 */
export function SupplierNotesCard({ note, className, compact = false }: SupplierNotesCardProps): JSX.Element {
  return (
    <EditableNoteCard
      title='Lieferantennotiz'
      note={note}
      className={className}
      compact={compact}
      editable={false}
      emptyMessage='Keine Notiz vorhanden'
    />
  )
}
