'use client'

import * as React from 'react'
import { usePrintMedia } from '@/hooks/campaigns/usePrintMedia'
import {
  MultiSelectCombobox,
  type MultiSelectGroup,
  type MultiSelectOption
} from '@/components/atomic/atoms/MultiSelectCombobox'
import { format } from 'date-fns'
import { cn } from '@/lib/utils'

export interface PrintMediaFilterProps {
  /** Selected PrintMedia IDs */
  value: string[]
  /** Callback when selection changes */
  onChange: (value: string[]) => void
  /** Placeholder text */
  placeholder?: string
  /** Size variant */
  size?: 'sm' | 'default' | 'lg'
  /** Disabled state */
  disabled?: boolean
  /** Additional className */
  className?: string
}

/**
 * Filter component for selecting PrintMedia/Catalogs.
 * Fetches available PrintMedia from API and displays them in a multi-select combobox.
 * Catalogs are grouped by year with collapsible sections. Current year is expanded by default.
 *
 * @example
 * ```tsx
 * const [selectedCatalogs, setSelectedCatalogs] = useState<string[]>([])
 *
 * <PrintMediaFilter
 *   value={selectedCatalogs}
 *   onChange={setSelectedCatalogs}
 *   placeholder="Katalog wählen..."
 * />
 * ```
 */
function PrintMediaFilter({
  value,
  onChange,
  placeholder = 'Katalog wählen...',
  size = 'default',
  disabled = false,
  className
}: PrintMediaFilterProps) {
  const { printMedia, isLoadingPrintMedia } = usePrintMedia()

  const groupedByYear = React.useMemo(() => {
    if (!printMedia || printMedia.length === 0) return []

    const currentYear = new Date().getFullYear()
    const PERMANENT_YEAR = 9999
    const PERMANENT_GROUP_LABEL = 'Immer aktiv'

    // Separate permanent catalogs (endDate year = 9999) from regular ones
    type OptionWithDate = MultiSelectOption & { _startDate: Date }
    const permanentOptions: OptionWithDate[] = []
    const grouped: Record<string, OptionWithDate[]> = {}

    printMedia.forEach((pm) => {
      const startDate = new Date(pm.startDate)
      const endDate = new Date(pm.endDate)
      const endYear = endDate.getFullYear()

      const option: OptionWithDate = {
        value: pm.id,
        label: pm.title,
        description:
          endYear === PERMANENT_YEAR
            ? `${pm.itemsCount} Artikel`
            : `${format(startDate, 'dd.MM.yy')} - ${format(endDate, 'dd.MM.yy')} (${pm.itemsCount} Artikel)`,
        _startDate: startDate
      }

      if (endYear === PERMANENT_YEAR) {
        permanentOptions.push(option)
      } else {
        const year = startDate.getFullYear().toString()
        if (!grouped[year]) grouped[year] = []
        grouped[year].push(option)
      }
    })

    // Build result: "Immer aktiv" first (if any), then years descending
    const result: MultiSelectGroup[] = []

    if (permanentOptions.length > 0) {
      result.push({
        label: PERMANENT_GROUP_LABEL,
        options: permanentOptions
          .sort((a, b) => b._startDate.getTime() - a._startDate.getTime())
          .map(({ _startDate, ...opt }) => opt),
        defaultExpanded: true
      })
    }

    // Add year groups sorted descending (newest first)
    Object.entries(grouped)
      .sort(([a], [b]) => Number(b) - Number(a))
      .forEach(([year, options]) => {
        result.push({
          label: year,
          options: options
            .sort((a, b) => b._startDate.getTime() - a._startDate.getTime())
            .map(({ _startDate, ...opt }) => opt),
          defaultExpanded: year === currentYear.toString()
        })
      })

    return result
  }, [printMedia])

  return (
    <MultiSelectCombobox
      groups={groupedByYear}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      searchPlaceholder='Katalog suchen...'
      emptyMessage='Keine Kataloge gefunden.'
      isLoading={isLoadingPrintMedia}
      disabled={disabled}
      size={size}
      className={cn(className)}
    />
  )
}

PrintMediaFilter.displayName = 'PrintMediaFilter'

export { PrintMediaFilter }
