import type { DataGridFilter, DataGridFilterValues } from '../types'

/**
 * Information about a single active filter
 */
export interface ActiveFilterInfo {
  /** Filter ID */
  id: string
  /** Display label */
  label: string
  /** Human-readable display value */
  displayValue: string
}

/**
 * Extracts active filters from filter values with human-readable display values.
 * Shared utility used by DataGridFilterDrawer and ActiveFilterBadges.
 *
 * @param values - Current filter values
 * @param filters - Filter definitions
 * @returns Array of active filter info objects
 */
export function getActiveFilters(values: DataGridFilterValues, filters: DataGridFilter[]): ActiveFilterInfo[] {
  const result: ActiveFilterInfo[] = []

  Object.entries(values).forEach(([key, value]) => {
    if (value === undefined || value === '') return

    const filter = filters.find((f) => f.id === key)
    if (!filter) return

    // Get display value based on filter type
    let displayValue: string
    if (filter.type === 'select' && filter.options) {
      const option = filter.options.find((o) => o.value === value)
      displayValue = option?.label ?? String(value)
    } else if (filter.type === 'boolean') {
      displayValue = value === true ? 'Ja' : 'Nein'
    } else if (filter.type === 'multiselect' && typeof value === 'string') {
      const selectedValues = value.split(',')
      // Look for labels in both flat options and grouped options
      const findLabel = (val: string): string => {
        // First try flat options
        const flatOption = filter.options?.find((o) => o.value === val)
        if (flatOption) return flatOption.label
        // Then try grouped options
        if (filter.groups) {
          for (const group of filter.groups) {
            const groupOption = group.options.find((o) => o.value === val)
            if (groupOption) return groupOption.label
          }
        }
        return val // fallback to raw value
      }
      const labels = selectedValues.map(findLabel).join(', ')
      displayValue = labels
    } else if (filter.type === 'autocomplete' && filter.options) {
      const option = filter.options.find((o) => o.value === value)
      displayValue = option?.label ?? String(value)
    } else if (filter.type === 'daterange' && typeof value === 'string') {
      const [startDate, endDate] = value.split('|')
      const formatDate = (d: string) => {
        if (!d) return ''
        try {
          return new Date(d).toLocaleDateString('de-DE')
        } catch {
          return d
        }
      }
      const parts = []
      if (startDate) parts.push(`ab ${formatDate(startDate)}`)
      if (endDate) parts.push(`bis ${formatDate(endDate)}`)
      displayValue = parts.join(' ')
    } else if (filter.type === 'date' && typeof value === 'string') {
      try {
        displayValue = new Date(value).toLocaleDateString('de-DE')
      } catch {
        displayValue = String(value)
      }
    } else {
      displayValue = String(value)
    }

    result.push({ id: key, label: filter.label, displayValue })
  })

  return result
}
