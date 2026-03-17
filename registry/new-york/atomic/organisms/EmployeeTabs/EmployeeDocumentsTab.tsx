'use client'

import * as React from 'react'
import { useCallback, useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'

// API & Types
import { gridService } from '@/api/services/grid.service'
import { personalInfoService } from '@/api/services/employee/personalInfo.service'

// Atomic Components
import { SmartGrid } from '@/components/atomic/organisms/SmartGrid'
import type { SmartGridRef, SmartGridEntityHeader } from '@/components/atomic/organisms/SmartGrid/types'
import type {
  EmployeeDocumentGridRow,
  EmployeeDocumentActionsParams
} from '@/components/atomic/organisms/DataGrid/config'

// ============================================
// Types
// ============================================

export interface EmployeeDocumentsTabProps {
  /** Employee ID to filter documents by */
  employeeId: string
  /** Entity header data for SmartGrid (shown when Hero is hidden) */
  entityHeader?: SmartGridEntityHeader
}

// ============================================
// Component
// ============================================

export function EmployeeDocumentsTab({ employeeId, entityHeader }: EmployeeDocumentsTabProps): React.JSX.Element {
  const queryClient = useQueryClient()
  const gridRef = useRef<SmartGridRef>(null)

  // Toggle document status
  const handleToggleStatus = useCallback(
    async (document: EmployeeDocumentGridRow) => {
      try {
        const resp = await personalInfoService.documents.update(employeeId, document.id, !document.isActive)
        if (!resp.data.success) {
          toast.error('Fehler beim Aktualisieren des Dokuments')
          return
        }
        toast.success('Dokument erfolgreich aktualisiert')
        await queryClient.invalidateQueries({
          queryKey: [gridService.employeeDocuments.name, employeeId]
        })
        gridRef.current?.refetch()
      } catch {
        toast.error('Fehler beim Aktualisieren des Dokuments')
      }
    },
    [employeeId, queryClient]
  )

  // Delete handler (placeholder)
  const handleDelete = useCallback((_document: EmployeeDocumentGridRow) => {
    // TODO: Implement delete
    toast.info('Löschen noch nicht implementiert')
  }, [])

  // Actions for the grid
  const actions: EmployeeDocumentActionsParams = {
    onToggleStatus: handleToggleStatus,
    onDelete: handleDelete
  }

  return (
    <div className='flex flex-col h-full overflow-hidden'>
      <SmartGrid
        ref={gridRef}
        preset='employeeDocuments'
        employeeId={employeeId}
        actions={actions as unknown as []}
        gridId='employee-documents'
        entityHeader={entityHeader}
      />
    </div>
  )
}
