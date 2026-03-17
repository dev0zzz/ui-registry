'use client'

import { useState, useCallback, useRef } from 'react'
import type { WorkSheet } from 'xlsx'
import type { DataGridColumn } from '../types'

// ============================================
// Types
// ============================================

export interface ExportProgress {
  /** Current progress (0-100) */
  value: number
  /** Status message */
  message: string
  /** Export phase */
  phase: 'idle' | 'fetching' | 'processing' | 'creating' | 'complete' | 'error'
}

export interface UseDataGridExportOptions<T> {
  /** Column definitions (for headers and field mapping) */
  columns: DataGridColumn<T>[]
  /** Visible columns (fields to export) */
  visibleColumns?: string[]
  /** File name prefix (without date and extension) */
  fileName: string
  /** Data to export (for client-side mode) */
  data?: T[]
  /** Function to fetch all data (for server-side mode) */
  fetchAllData?: (signal: AbortSignal) => Promise<T[]>
  /** Optional function to get total count before fetching */
  fetchCount?: (signal: AbortSignal) => Promise<number>
}

export interface UseDataGridExportReturn {
  /** Start the export process */
  startExport: () => Promise<void>
  /** Cancel the export */
  cancelExport: () => void
  /** Current progress state */
  progress: ExportProgress
  /** Whether export is in progress */
  isExporting: boolean
  /** Total record count (if known) */
  totalCount: number | null
}

// ============================================
// Hook
// ============================================

export function useDataGridExport<T>({
  columns,
  visibleColumns,
  fileName,
  data,
  fetchAllData,
  fetchCount
}: UseDataGridExportOptions<T>): UseDataGridExportReturn {
  const [isExporting, setIsExporting] = useState(false)
  const [progress, setProgress] = useState<ExportProgress>({
    value: 0,
    message: '',
    phase: 'idle'
  })
  const [totalCount, setTotalCount] = useState<number | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  const cancelExport = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
    }
    setIsExporting(false)
    setProgress({ value: 0, message: 'Export abgebrochen', phase: 'idle' })
  }, [])

  const startExport = useCallback(async () => {
    if (isExporting) return

    // Create new abort controller
    abortControllerRef.current = new AbortController()
    const signal = abortControllerRef.current.signal

    setIsExporting(true)
    setProgress({ value: 0, message: 'Export wird initialisiert...', phase: 'fetching' })

    try {
      // Dynamic import xlsx only when export is triggered (~600KB)
      const { utils, writeFile } = await import('xlsx')

      // Get count if available
      if (fetchCount) {
        try {
          const count = await fetchCount(signal)
          setTotalCount(count)
        } catch {
          // Ignore count fetch errors
        }
      }

      // Get data to export
      let exportData: T[]

      if (data) {
        // Client-side mode - use provided data
        exportData = data
        setTotalCount(data.length)
      } else if (fetchAllData) {
        // Server-side mode - fetch all data
        setProgress({ value: 5, message: 'Daten werden geladen...', phase: 'fetching' })
        exportData = await fetchAllData(signal)
        setTotalCount(exportData.length)
      } else {
        throw new Error('Keine Daten zum Exportieren vorhanden')
      }

      if (signal.aborted) return

      if (exportData.length === 0) {
        setProgress({ value: 0, message: 'Keine Daten zum Exportieren vorhanden', phase: 'error' })
        setIsExporting(false)
        return
      }

      // Determine columns to export
      setProgress({ value: 10, message: 'Spalten werden konfiguriert...', phase: 'processing' })
      await new Promise((resolve) => setTimeout(resolve, 50))

      const columnsToExport = visibleColumns
        ? columns.filter((col) => visibleColumns.includes(String(col.field)))
        : columns.filter((col) => !col.hidden)

      // Filter out action columns (non-exportable)
      const exportableColumns = columnsToExport.filter((col) => col.type !== 'actions')

      // Build headers and field mapping
      const headers: string[] = []
      const fieldMapping: Array<{ field: string; header: string }> = []

      exportableColumns.forEach((col) => {
        const field = String(col.field)
        const header = col.header || field
        headers.push(header)
        fieldMapping.push({ field, header })
      })

      if (signal.aborted) return

      // Process data in chunks
      setProgress({ value: 15, message: 'Daten werden verarbeitet...', phase: 'processing' })
      await new Promise((resolve) => setTimeout(resolve, 50))

      const chunkSize = 1000
      const processedRows: Record<string, unknown>[] = []

      for (let i = 0; i < exportData.length; i += chunkSize) {
        if (signal.aborted) return

        const chunk = exportData.slice(i, i + chunkSize)

        const processedChunk = chunk.map((row) => {
          const newRow: Record<string, unknown> = {}
          for (const { field, header } of fieldMapping) {
            const value = (row as Record<string, unknown>)[field]
            // Format special values
            if (value === null || value === undefined) {
              newRow[header] = ''
            } else if (typeof value === 'boolean') {
              newRow[header] = value ? 'Ja' : 'Nein'
            } else if (value instanceof Date) {
              newRow[header] = value.toLocaleDateString('de-DE')
            } else {
              newRow[header] = value
            }
          }
          return newRow
        })

        processedRows.push(...processedChunk)

        // Update progress (15-80%)
        const progressValue = 15 + Math.round(((i + chunkSize) / exportData.length) * 65)
        setProgress({
          value: Math.min(progressValue, 80),
          message: `Verarbeitet: ${Math.min(i + chunkSize, exportData.length)} von ${exportData.length} Zeilen`,
          phase: 'processing'
        })

        // Allow UI to update between chunks
        if (i % (chunkSize * 3) === 0) {
          await new Promise((resolve) => setTimeout(resolve, 0))
        }
      }

      if (signal.aborted) return

      // Create worksheet
      setProgress({ value: 85, message: 'Excel-Arbeitsblatt wird erstellt...', phase: 'creating' })
      await new Promise((resolve) => setTimeout(resolve, 50))

      const worksheet: WorkSheet = {}
      const workbook = utils.book_new()

      // Add headers
      headers.forEach((header, colIndex) => {
        const cellRef = utils.encode_cell({ r: 0, c: colIndex })
        worksheet[cellRef] = { v: header, t: 's' }
      })

      // Process rows in chunks for worksheet creation
      const rowChunkSize = 500
      let currentRow = 1

      for (let i = 0; i < processedRows.length; i += rowChunkSize) {
        if (signal.aborted) return

        const rowChunk = processedRows.slice(i, i + rowChunkSize)

        rowChunk.forEach((row, rowIndex) => {
          headers.forEach((header, colIndex) => {
            const cellRef = utils.encode_cell({ r: currentRow + rowIndex, c: colIndex })
            const value = row[header]

            if (value !== null && value !== undefined && value !== '') {
              worksheet[cellRef] = {
                v: value,
                t: typeof value === 'number' ? 'n' : 's'
              }
            }
          })
        })

        currentRow += rowChunk.length

        // Update progress (85-95%)
        const progressValue = 85 + Math.round((i / processedRows.length) * 10)
        setProgress({
          value: Math.min(progressValue, 95),
          message: 'Daten werden in Excel-Format konvertiert...',
          phase: 'creating'
        })

        // Allow UI to breathe
        await new Promise((resolve) => setTimeout(resolve, 0))
      }

      if (signal.aborted) return

      // Set worksheet range
      worksheet['!ref'] = utils.encode_range({
        s: { c: 0, r: 0 },
        e: { c: headers.length - 1, r: processedRows.length }
      })

      // Set autofilter on headers
      setProgress({ value: 96, message: 'Filter werden hinzugefügt...', phase: 'creating' })
      await new Promise((resolve) => setTimeout(resolve, 10))

      const filterRange = utils.encode_range({
        s: { c: 0, r: 0 },
        e: { c: headers.length - 1, r: 0 }
      })
      worksheet['!autofilter'] = { ref: filterRange }

      // Append sheet to workbook
      utils.book_append_sheet(workbook, worksheet, 'Sheet1')

      // Write file
      setProgress({ value: 98, message: 'Datei wird erstellt...', phase: 'creating' })
      await new Promise((resolve) => setTimeout(resolve, 10))

      const dateStr = new Date().toISOString().split('T')[0]
      const fullFileName = `${fileName}_${dateStr}.xlsx`
      writeFile(workbook, fullFileName, { compression: true })

      setProgress({ value: 100, message: 'Export erfolgreich abgeschlossen!', phase: 'complete' })

      // Reset after a short delay
      setTimeout(() => {
        setIsExporting(false)
        setProgress({ value: 0, message: '', phase: 'idle' })
      }, 1500)
    } catch (error) {
      if (signal.aborted) {
        setProgress({ value: 0, message: 'Export abgebrochen', phase: 'idle' })
      } else {
        const message = error instanceof Error ? error.message : 'Fehler beim Exportieren'
        setProgress({ value: 0, message, phase: 'error' })
      }
      setIsExporting(false)
    }
  }, [isExporting, columns, visibleColumns, fileName, data, fetchAllData, fetchCount])

  return {
    startExport,
    cancelExport,
    progress,
    isExporting,
    totalCount
  }
}
