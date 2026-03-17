'use client'

import * as React from 'react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { FileSpreadsheet } from 'lucide-react'

import { Button } from '@/components/atomic/atoms/Button'
import { Spinner } from '@/components/atomic/atoms/Spinner'
import { Select } from '@/components/atomic/atoms/Select'
import type { ReportDto } from '@/api/services/reports.service'

// ============================================
// Types
// ============================================

type RowData = Record<string, unknown>

/** Response type for onGetReport callback */
export interface ReportResponse<T = unknown> {
  success: boolean
  message?: string
  data?: T
}

export interface ReportExporterProps {
  /** Available reports */
  reports?: ReportDto[]
  /** Loading state */
  isLoading?: boolean
  /** Callback to fetch report data - called when user clicks export */
  onGetReport: (reportType: string) => Promise<ReportResponse<unknown[]>>
  /** Additional class names */
  className?: string
}

// ============================================
// Component
// ============================================

/**
 * ReportExporter - Component for selecting and exporting reports to Excel
 *
 * Provides a dropdown to select available reports and exports them as Excel files.
 *
 * @example
 * ```tsx
 * <ReportExporter />
 * ```
 */
function ReportExporter({ reports, isLoading, onGetReport, className }: ReportExporterProps): React.JSX.Element {
  const [selectedReport, setSelectedReport] = useState<string>('')
  const [isExporting, setIsExporting] = useState<boolean>(false)

  // Auto-select first report when reports are loaded
  useEffect(() => {
    if (reports && reports.length > 0 && !selectedReport) {
      setSelectedReport(reports[0].type)
    }
  }, [reports, selectedReport])

  // Get selected report name for filename
  const selectedName = useMemo(
    () => reports?.find((item) => item.type === selectedReport)?.name,
    [selectedReport, reports]
  )

  // Export data to Excel
  const handleExportExcel = useCallback(
    async <T,>(data: T) => {
      toast.info('Daten werden exportiert...')
      try {
        const { utils, writeFile } = await import('xlsx')
        const allData = data as RowData[]
        if (!allData.length) {
          toast.warning('Keine Daten zum Exportieren')
          return
        }

        const headerRow = Object.keys(allData[0]).map((key) => key)
        const mapped = allData.map((row) => headerRow.map((key) => row[key]))
        const dataWithHeaders = [headerRow, ...mapped]
        const worksheet = utils.json_to_sheet(dataWithHeaders, { skipHeader: true })
        const workbook = utils.book_new()
        worksheet['!autofilter'] = { ref: `A1:${String.fromCharCode(64 + headerRow.length)}1` }
        utils.book_append_sheet(workbook, worksheet, 'Sheet1')
        const filename = `${selectedName?.replaceAll(' ', '_')}_${new Date().toISOString()}.xlsx`
        writeFile(workbook, filename, { compression: true })
        toast.success('Export erfolgreich')
      } catch (e) {
        if (e instanceof Error) {
          toast.error(e.message)
        } else {
          toast.error('Fehler beim Exportieren der Datei.')
        }
      } finally {
        setIsExporting(false)
      }
    },
    [selectedName]
  )

  // Handle report export
  const handleGetReport = async (): Promise<void> => {
    if (!selectedReport) {
      toast.error('Bitte wähle einen Report aus.')
      return
    }

    try {
      setIsExporting(true)
      const response = await onGetReport(selectedReport)
      if (!response.success) {
        toast.error(response.message ?? 'Fehler beim Laden des Reports.')
        setIsExporting(false)
        return
      }
      await handleExportExcel(response.data)
    } catch (e) {
      if (e instanceof Error) {
        toast.error(e.message)
      } else {
        toast.error('Fehler beim Laden des Reports.')
      }
      setIsExporting(false)
    }
  }

  // Loading state
  if (isLoading) {
    return (
      <div className='flex items-center justify-center p-8'>
        <Spinner size='lg' />
      </div>
    )
  }

  // Empty state
  if (!reports?.length) {
    return <div className='text-muted-foreground'>Für dein Konto sind keine Reports vorhanden!</div>
  }

  return (
    <div className={className}>
      <div className='flex flex-col gap-4'>
        {/* Report Selection */}
        <div className='max-w-lg'>
          <Select
            value={selectedReport}
            onValueChange={setSelectedReport}
            placeholder='Auswertung wählen'
            options={reports.map((report) => ({ value: report.type, label: report.name }))}
            className='w-full'
          />
        </div>

        {/* Export Button */}
        <div>
          <Button
            onClick={handleGetReport}
            isLoading={isExporting}
            disabled={!selectedReport || isExporting}
            className='gap-2'
          >
            <FileSpreadsheet className='h-4 w-4' />
            Abfrage starten
          </Button>
        </div>
      </div>

      {/* Export Overlay */}
      {isExporting && (
        <div className='fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center'>
          <div className='bg-card p-6 rounded-lg shadow-lg flex flex-col items-center gap-4'>
            <Spinner size='lg' />
            <p className='heading-2'>Daten werden exportiert... Bitte die Seite nicht verlassen!</p>
          </div>
        </div>
      )}
    </div>
  )
}

ReportExporter.displayName = 'ReportExporter'

export { ReportExporter }
