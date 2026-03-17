'use client'

import * as React from 'react'
import { useCallback, useMemo, useState } from 'react'
import { FileSpreadsheet, Trash2, Edit, ExternalLink, Calendar, User } from 'lucide-react'

import type { PriceListDto } from '@/api/dtos/priceListDto'
import type { SupplierDto } from '@/api/dtos/supplierDto'
import type { PriceListRequest } from '@/api/request/priceListRequest'

// Atomic Components
import { Spinner } from '@/components/atomic/atoms/Spinner'
import { Button } from '@/components/atomic/atoms/Button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription
} from '@/components/atomic/atoms/Dialog'

// Atomic Modals
import { UploadPriceListModal, EditPriceListModal } from '@/components/atomic/organisms/PriceListModals'
import { formatDate } from '@/utilities/date'

// ============================================
// Types
// ============================================

export interface SupplierPriceListTabProps {
  /** Supplier data (needed for some modals) */
  supplier: SupplierDto
  /** Price lists data from parent */
  priceLists: PriceListDto[]
  /** Loading state */
  isLoading: boolean
  /** Callback to refresh price lists */
  onRefresh: () => void
  /** Callback to delete a price list */
  onDelete: (id: string) => Promise<void>
  /** Callback to update a price list */
  onUpdate: (params: PriceListRequest) => Promise<{ success: boolean; message?: string }>
}

// ============================================
// PriceListItem Component
// ============================================

interface PriceListItemProps {
  file: PriceListDto
  onEdit: (id: string) => void
  onDelete: (id: string) => void
}

function PriceListItem({ file, onEdit, onDelete }: PriceListItemProps) {
  const fileExtension = file.fileType?.toLowerCase() || 'pdf'
  const isExcel = ['xlsx', 'xls', 'csv'].includes(fileExtension)

  return (
    <div className='flex items-center justify-between py-3 px-4 border-b border-border hover:bg-muted/30 transition-colors'>
      <div className='flex items-center gap-3 min-w-0 flex-1'>
        {/* File Icon */}
        <div className={`p-2 rounded ${isExcel ? 'bg-success/10' : 'bg-destructive/10'}`}>
          <FileSpreadsheet className={`h-5 w-5 ${isExcel ? 'text-success' : 'text-destructive'}`} />
        </div>

        {/* File Info */}
        <div className='min-w-0 flex-1'>
          <a
            href={file.url}
            target='_blank'
            rel='noopener noreferrer'
            className='font-medium text-sm text-primary hover:underline flex items-center gap-1'
          >
            {file.file}
            <ExternalLink className='h-3 w-3' />
          </a>
          <div className='flex items-center gap-4 text-xs text-muted-foreground mt-1'>
            {file.validFrom && (
              <span className='flex items-center gap-1'>
                <Calendar className='h-3 w-3' />
                {formatDate(file.validFrom)} - {file.validTo ? formatDate(file.validTo) : 'offen'}
              </span>
            )}
            <span className='flex items-center gap-1'>
              <User className='h-3 w-3' />
              {file.createdBy}
            </span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className='flex items-center gap-1'>
        <Button variant='ghost' size='icon' className='h-8 w-8' onClick={() => onEdit(file.id)}>
          <Edit className='h-4 w-4' />
        </Button>
        <Button
          variant='ghost'
          size='icon'
          className='h-8 w-8 text-destructive hover:text-destructive'
          onClick={() => onDelete(file.id)}
        >
          <Trash2 className='h-4 w-4' />
        </Button>
      </div>
    </div>
  )
}

// ============================================
// Delete Confirmation Modal
// ============================================

interface DeleteModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  isDeleting: boolean
}

function DeleteConfirmModal({ isOpen, onClose, onConfirm, isDeleting }: DeleteModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Preisliste löschen</DialogTitle>
          <DialogDescription>
            Sind Sie sicher, dass Sie diese Preisliste löschen möchten? Diese Aktion kann nicht rückgängig gemacht
            werden.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className='gap-2'>
          <Button variant='outline' onClick={onClose} disabled={isDeleting}>
            Abbrechen
          </Button>
          <Button variant='destructive' onClick={onConfirm} disabled={isDeleting}>
            {isDeleting ? <Spinner size='sm' className='mr-2' /> : null}
            Löschen
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ============================================
// Main Component
// ============================================

export function SupplierPriceListTab({
  supplier,
  priceLists,
  isLoading,
  onRefresh,
  onDelete,
  onUpdate
}: SupplierPriceListTabProps): React.JSX.Element {
  const [selectedId, setSelectedId] = useState<string>()
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  // Group by year (newest first)
  const groupedData = useMemo(() => {
    if (!priceLists) return {}
    return priceLists.reduce(
      (acc, item) => {
        const year = new Date(item.year).getFullYear()
        if (!acc[year]) {
          acc[year] = []
        }
        acc[year].push(item)
        return acc
      },
      {} as Record<number, PriceListDto[]>
    )
  }, [priceLists])

  // Get selected file
  const selectedFile = useMemo(() => {
    return priceLists?.find((file) => file.id === selectedId)
  }, [priceLists, selectedId])

  // Open edit modal
  const handleOpenEdit = useCallback((id: string) => {
    setSelectedId(id)
    setIsEditOpen(true)
  }, [])

  // Open delete modal
  const handleOpenDelete = useCallback((id: string) => {
    setSelectedId(id)
    setIsDeleteOpen(true)
  }, [])

  // Delete action
  const handleDelete = useCallback(async () => {
    if (!selectedId) return
    setIsDeleting(true)
    try {
      await onDelete(selectedId)
      onRefresh()
      setIsDeleteOpen(false)
    } finally {
      setIsDeleting(false)
    }
  }, [selectedId, onDelete, onRefresh])

  // Loading state
  if (isLoading) {
    return (
      <div className='flex items-center justify-center h-64'>
        <Spinner size='lg' />
      </div>
    )
  }

  // Empty state
  if (!priceLists || priceLists.length === 0) {
    return (
      <div className='flex flex-col items-center justify-center h-64 gap-3'>
        <FileSpreadsheet className='h-12 w-12 text-muted-foreground' />
        <p className='text-muted-foreground'>Keine Preislisten vorhanden</p>
        <UploadPriceListModal id={supplier.id} invalidate={onRefresh} />
      </div>
    )
  }

  return (
    <div className='flex flex-col gap-3 h-full'>
      {/* Header with Upload Button */}
      <div className='flex justify-end'>
        <UploadPriceListModal id={supplier.id} invalidate={onRefresh} />
      </div>

      {/* Price Lists grouped by year */}
      <div className='flex flex-col gap-6'>
        {Object.entries(groupedData)
          .sort(([yearA], [yearB]) => Number(yearB) - Number(yearA))
          .map(([year, fileList]) => (
            <div key={year} className='bg-card rounded-lg border border-border overflow-hidden'>
              {/* Year Header */}
              <div className='px-4 py-3 bg-muted/30 border-b border-border'>
                <h3 className='heading-2'>{year}</h3>
              </div>

              {/* File List */}
              <div>
                {fileList.map((file) => (
                  <PriceListItem key={file.id} file={file} onEdit={handleOpenEdit} onDelete={handleOpenDelete} />
                ))}
              </div>
            </div>
          ))}
      </div>

      {/* Edit Modal */}
      {selectedFile && (
        <EditPriceListModal
          file={selectedFile}
          isOpen={isEditOpen}
          onOpenChange={setIsEditOpen}
          invalidate={onRefresh}
          onUpdatePriceList={onUpdate}
        />
      )}

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDelete}
        isDeleting={isDeleting}
      />
    </div>
  )
}
