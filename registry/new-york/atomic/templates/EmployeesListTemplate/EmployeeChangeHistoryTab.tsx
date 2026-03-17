'use client'

import * as React from 'react'
import { useState, useCallback, useMemo, Fragment } from 'react'

// Atomic Components
import { SmartGrid } from '@/components/atomic/organisms/SmartGrid'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/atomic/atoms/Dialog'
import type {
  EmployeeChangeHistoryGridRow,
  CreateEmployeeChangeHistoryColumnsOptions
} from '@/components/atomic/organisms/DataGrid/config'

// ============================================
// Types
// ============================================

export interface EmployeeChangeHistoryTabProps {
  /** Initial search text from URL params */
  initialSearchText?: string | null
  /** Filter by specific employee ID */
  employeeId?: string
}

// ============================================
// Component
// ============================================

export function EmployeeChangeHistoryTab({
  initialSearchText,
  employeeId
}: EmployeeChangeHistoryTabProps): React.JSX.Element {
  // Changelog Modal State
  const [isChangelogModalOpen, setIsChangelogModalOpen] = useState(false)
  const [changelogContent, setChangelogContent] = useState<string | null>(null)

  // Handlers for action buttons
  const handleOpenChangelog = useCallback((row: EmployeeChangeHistoryGridRow) => {
    setChangelogContent(row.changeLog)
    setIsChangelogModalOpen(true)
  }, [])

  const handleDownloadCsv = useCallback((row: EmployeeChangeHistoryGridRow) => {
    if (row.csvData) {
      window.open(row.csvData, '_blank')
    }
  }, [])

  const handleCloseChangelog = useCallback(() => {
    setIsChangelogModalOpen(false)
    setChangelogContent(null)
  }, [])

  // Actions for the grid
  const actions: CreateEmployeeChangeHistoryColumnsOptions = {
    onOpenChangelog: handleOpenChangelog,
    onDownloadCsv: handleDownloadCsv
  }

  // Format changelog content for safe display
  const formattedChangelog = useMemo(() => {
    if (!changelogContent) return null
    return changelogContent.split(/\r?\n/).map((line, index) => (
      <Fragment key={index}>
        {line}
        <br />
      </Fragment>
    ))
  }, [changelogContent])

  return (
    <>
      <SmartGrid
        preset='employeeChangeHistory'
        employeeId={employeeId}
        initialSearchText={initialSearchText}
        actions={actions as unknown as []}
        gridId='employee-change-history-list'
        persistColumnState
      />

      {/* Changelog Modal */}
      <Dialog open={isChangelogModalOpen} onOpenChange={handleCloseChangelog}>
        <DialogContent className='max-w-2xl max-h-[80vh] overflow-auto'>
          <DialogHeader>
            <DialogTitle>Changelog</DialogTitle>
          </DialogHeader>
          <div className='text-sm font-mono whitespace-pre-wrap'>{formattedChangelog}</div>
        </DialogContent>
      </Dialog>
    </>
  )
}
