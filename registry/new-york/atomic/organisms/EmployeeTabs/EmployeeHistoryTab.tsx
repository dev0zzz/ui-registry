'use client'

import * as React from 'react'
import { useState, useCallback, useMemo, Fragment } from 'react'

// Atomic Components
import { SmartGrid } from '@/components/atomic/organisms/SmartGrid'
import type { SmartGridEntityHeader } from '@/components/atomic/organisms/SmartGrid/types'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/atomic/atoms/Dialog'
import type {
  EmployeeChangeHistoryGridRow,
  CreateEmployeeChangeHistoryColumnsOptions
} from '@/components/atomic/organisms/DataGrid/config'

// ============================================
// Types
// ============================================

export interface EmployeeHistoryTabProps {
  /** Employee ID to filter history by */
  employeeId: string
  /** Entity header data for SmartGrid (shown when Hero is hidden) */
  entityHeader?: SmartGridEntityHeader
}

// ============================================
// Component
// ============================================

export function EmployeeHistoryTab({ employeeId, entityHeader }: EmployeeHistoryTabProps): React.JSX.Element {
  // Changelog Modal State
  const [isChangelogModalOpen, setIsChangelogModalOpen] = useState(false)
  const [changelogContent, setChangelogContent] = useState<string | null>(null)
  const [changelogTitle, setChangelogTitle] = useState<string>('')

  // Handlers for action buttons
  const handleOpenChangelog = useCallback((row: EmployeeChangeHistoryGridRow) => {
    setChangelogContent(row.changeLog)
    setChangelogTitle(row.name)
    setIsChangelogModalOpen(true)
  }, [])

  const handleDownloadCsv = useCallback((row: EmployeeChangeHistoryGridRow) => {
    if (row.csvData && row.csvData !== '') {
      // Create blob and download
      const blob = new Blob([row.csvData], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `changelog-${row.id}.csv`
      link.click()
      URL.revokeObjectURL(url)
    }
  }, [])

  const handleCloseChangelog = useCallback(() => {
    setIsChangelogModalOpen(false)
    setChangelogContent(null)
    setChangelogTitle('')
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
      <div className='flex flex-col h-full overflow-hidden'>
        <SmartGrid
          preset='employeeHistory'
          employeeId={employeeId}
          actions={actions as unknown as []}
          gridId='employee-history'
          entityHeader={entityHeader}
        />
      </div>

      {/* Changelog Modal */}
      <Dialog open={isChangelogModalOpen} onOpenChange={handleCloseChangelog}>
        <DialogContent className='max-w-3xl max-h-[80vh] overflow-y-auto'>
          <DialogHeader>
            <DialogTitle>Changelog - {changelogTitle}</DialogTitle>
          </DialogHeader>
          <div className='text-sm whitespace-pre-wrap break-words'>{formattedChangelog}</div>
        </DialogContent>
      </Dialog>
    </>
  )
}
