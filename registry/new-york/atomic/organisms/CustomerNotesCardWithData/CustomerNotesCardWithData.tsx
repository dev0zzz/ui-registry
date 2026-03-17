'use client'

import type { JSX } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { customerService, type CustomerNoteDto } from '@/api/services/customer.service'
import { QUERY_KEYS } from '@/models/queryKeyTypes'
import { EditableNoteCard } from '@/components/atomic/molecules/EditableNoteCard'

// ============================================
// Types
// ============================================

export interface CustomerNoteData {
  /** Customer ID */
  id?: string
  /** Note content */
  note?: string
}

export interface CustomerNotesCardWithDataProps {
  /** Customer ID for save operations */
  customerId: string
  /** Note data to display */
  noteData?: CustomerNoteData | null
  /** Loading state (controlled externally) */
  isLoading?: boolean
  /** Callback when note is updated */
  onUpdate?: () => void
  /** Additional class name */
  className?: string
  /** Compact display mode */
  compact?: boolean
  /** Allow editing */
  editable?: boolean
}

// ============================================
// Component
// ============================================

/**
 * CustomerNotesCardWithData - Connected organism for customer notes with API integration
 *
 * Wraps EditableNoteCard molecule with customer-specific save logic and cache invalidation.
 *
 * @example
 * ```tsx
 * // In a page that fetches note data:
 * const { data: noteData, isLoading, refetch } = useCustomerNote(customerId)
 *
 * <CustomerNotesCardWithData
 *   customerId={customerId}
 *   noteData={noteData}
 *   isLoading={isLoading}
 *   onUpdate={refetch}
 * />
 * ```
 */
function CustomerNotesCardWithData({
  customerId,
  noteData,
  isLoading = false,
  onUpdate,
  className,
  compact = false,
  editable = true
}: CustomerNotesCardWithDataProps): JSX.Element {
  const queryClient = useQueryClient()

  const handleSave = async (note: string) => {
    const dto: CustomerNoteDto = {
      id: customerId,
      note: note || ''
    }
    const resp = await customerService.notes.addOrUpdate(customerId, dto)
    if (!resp.data.success) {
      toast.error(resp.data.message)
      throw new Error(resp.data.message)
    }
    toast.success('Notiz erfolgreich gespeichert')
  }

  const handleSuccess = () => {
    queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.CUSTOMER.NOTE, customerId] })
    onUpdate?.()
  }

  return (
    <EditableNoteCard
      title='Kundennotiz'
      note={noteData?.note}
      isLoading={isLoading}
      className={className}
      compact={compact}
      editable={editable}
      emptyMessage='Noch keine Notiz vorhanden'
      dialogTitle='Kundennotiz bearbeiten'
      placeholder='Notiz eingeben...'
      onSave={handleSave}
      onSuccess={handleSuccess}
    />
  )
}

CustomerNotesCardWithData.displayName = 'CustomerNotesCardWithData'

// ============================================
// Exports
// ============================================

export { CustomerNotesCardWithData }
