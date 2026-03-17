'use client'

import { useState, type JSX } from 'react'
import { Edit, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/atomic/atoms/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/atomic/atoms/Card'
import {
  SelectContent,
  SelectItem,
  SelectRoot as Select,
  SelectTrigger,
  SelectValue
} from '@/components/atomic/atoms/Select'
import { Spinner } from '@/components/atomic/atoms/Spinner'
import { formatDate } from '@/utilities/date'
import { PROCUREMENT_DAYS_OPTIONS, getProcurementDaysLabel } from '@/api/dtos/supplierMetaDto'
import type { UserDtoSimple } from '@/api/dtos/userDto'

// ============================================
// Types
// ============================================

export interface SupplierProcurementCardProps {
  /** Current procurement days value */
  procurementDays?: number | null
  /** User who last updated */
  lastUpdatedBy?: UserDtoSimple | null
  /** Timestamp of last update */
  lastUpdatedAt?: string | null
  /** Loading state */
  isLoading?: boolean
  /** Allow editing (shows edit button when true) */
  editable?: boolean
  /** Callback when save is triggered */
  onSave?: (procurementDays: number) => Promise<void>
  /** Callback after successful save */
  onSuccess?: () => void
  /** Additional class name */
  className?: string
  /** Compact display mode */
  compact?: boolean
}

// ============================================
// Component
// ============================================

/**
 * SupplierProcurementCard - Displays and edits supplier procurement days
 *
 * Shows the current procurement time estimate and allows inline editing
 * via a dropdown selection.
 *
 * @example Read-only mode
 * ```tsx
 * <SupplierProcurementCard
 *   procurementDays={14}
 *   lastUpdatedBy={user}
 *   lastUpdatedAt="2025-01-15T10:00:00Z"
 * />
 * ```
 *
 * @example Editable mode
 * ```tsx
 * <SupplierProcurementCard
 *   procurementDays={meta?.procurementDays}
 *   lastUpdatedBy={meta?.lastUpdatedBy}
 *   lastUpdatedAt={meta?.lastUpdatedAt}
 *   editable={haveAccess(PermissionResource.Supplier, PermissionType.Write)}
 *   onSave={async (days) => {
 *     await updateProcurementDays(days)
 *   }}
 * />
 * ```
 */
export function SupplierProcurementCard({
  procurementDays,
  lastUpdatedBy,
  lastUpdatedAt,
  isLoading = false,
  editable = false,
  onSave,
  onSuccess,
  className,
  compact = false
}: SupplierProcurementCardProps): JSX.Element {
  const [isEditing, setIsEditing] = useState(false)
  const [selectedValue, setSelectedValue] = useState<string>('')
  const [isSaving, setIsSaving] = useState(false)

  const handleEditClick = () => {
    setSelectedValue(procurementDays?.toString() ?? '')
    setIsEditing(true)
  }

  const handleCancel = () => {
    setIsEditing(false)
    setSelectedValue('')
  }

  const handleSave = async () => {
    if (!selectedValue || !onSave) return

    setIsSaving(true)
    try {
      await onSave(parseInt(selectedValue, 10))
      onSuccess?.()
      setIsEditing(false)
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <Card className={cn(compact ? 'h-32' : 'min-h-40', className)}>
        <div className={cn('flex items-center justify-center h-full', compact ? 'h-32' : 'min-h-40')}>
          <Spinner size='lg' />
        </div>
      </Card>
    )
  }

  const hasProcurementDays = procurementDays !== null && procurementDays !== undefined
  const displayLabel = hasProcurementDays ? getProcurementDaysLabel(procurementDays) : null

  return (
    <Card className={cn(compact ? '' : 'min-h-40', className)}>
      <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
        <CardTitle className='text-xs font-medium uppercase tracking-wider text-muted-foreground'>
          Beschaffungszeit
        </CardTitle>
        {editable && onSave && !isEditing && (
          <Button variant='ghost' size='icon' className='h-6 w-6' onClick={handleEditClick}>
            <Edit className='h-4 w-4' />
          </Button>
        )}
      </CardHeader>
      <CardContent className='flex flex-col gap-3'>
        {isEditing ? (
          <>
            <Select value={selectedValue} onValueChange={setSelectedValue}>
              <SelectTrigger className='w-full'>
                <SelectValue placeholder='Beschaffungszeit wählen' />
              </SelectTrigger>
              <SelectContent>
                {PROCUREMENT_DAYS_OPTIONS.map((option) => (
                  <SelectItem key={option.key} value={option.key}>
                    {option.value}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className='flex gap-2 justify-end'>
              <Button variant='outline' size='sm' onClick={handleCancel} disabled={isSaving}>
                Abbrechen
              </Button>
              <Button size='sm' onClick={handleSave} disabled={!selectedValue || isSaving}>
                {isSaving ? <Spinner size='sm' className='mr-2' /> : null}
                Speichern
              </Button>
            </div>
          </>
        ) : (
          <>
            <div className='flex items-center gap-2'>
              <Clock className='h-4 w-4 text-muted-foreground' />
              <span className='text-lg font-semibold'>
                {displayLabel ?? <span className='text-muted-foreground font-normal'>Nicht festgelegt</span>}
              </span>
            </div>

            {(lastUpdatedBy || lastUpdatedAt) && (
              <div className='flex gap-4 mt-2 pt-2 border-t border-border text-xs text-muted-foreground'>
                {lastUpdatedAt && <span>Geändert: {formatDate(lastUpdatedAt)}</span>}
                {lastUpdatedBy && <span>von {lastUpdatedBy.fullName}</span>}
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}

SupplierProcurementCard.displayName = 'SupplierProcurementCard'
