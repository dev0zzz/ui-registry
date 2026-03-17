import { useMemo } from 'react'
import { format } from 'date-fns'
import { usePrintMedia } from './usePrintMedia'
import type { SmartGridFilterOptionGroup, SmartGridFilterOption } from '@/components/atomic/organisms/SmartGrid/types'

/**
 * Hook for getting print media filter options grouped by year.
 * Current year is expanded by default, older years are collapsed.
 *
 * @example
 * ```tsx
 * const { groups, isLoading } = usePrintMediaFilterOptions()
 *
 * <SmartGrid
 *   preset="sales"
 *   filterOptionsLoader={[
 *     { filterId: 'printMediaIds', groups, isLoading }
 *   ]}
 * />
 * ```
 */
export function usePrintMediaFilterOptions(): {
  groups: SmartGridFilterOptionGroup[] | undefined
  isLoading: boolean
} {
  const { printMedia, isLoadingPrintMedia } = usePrintMedia()

  const groups = useMemo(() => {
    if (!printMedia || printMedia.length === 0) return undefined

    const currentYear = new Date().getFullYear()
    const PERMANENT_YEAR = 9999
    const PERMANENT_GROUP_LABEL = 'Immer aktiv'

    // Group by year from startDate, keeping startDate for sorting
    // Separate permanent catalogs (endDate year = 9999) from regular ones
    type OptionWithDate = SmartGridFilterOption & { _startDate: Date }
    const permanentOptions: OptionWithDate[] = []
    const grouped: Record<string, OptionWithDate[]> = {}

    printMedia.forEach((pm) => {
      const startDate = new Date(pm.startDate)
      const endDate = new Date(pm.endDate)
      const endYear = endDate.getFullYear()

      const option: OptionWithDate = {
        value: pm.id,
        label: endYear === PERMANENT_YEAR ? pm.title : pm.description ? `${pm.title} - ${pm.description}` : pm.title,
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
    const result: SmartGridFilterOptionGroup[] = []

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
    // Within each year, sort by startDate descending (newest first)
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

  return { groups, isLoading: isLoadingPrintMedia }
}
