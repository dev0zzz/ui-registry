import { useCallback, useMemo } from 'react'
import type { YearlyStatBase, MonthlyStatBase } from '../types'

interface OrderedYearData<T extends MonthlyStatBase> {
  year: string
  monthlyStatistics: T[]
}

/**
 * Hook for managing data ordering in StatPivotTable
 *
 * Handles both normal and rolling data ordering to match month display.
 * When rolling, months are re-assigned to their display year (e.g., Nov 2024 shown under 2025).
 *
 * @param data - Array of yearly statistics
 * @param isRolling - Whether to use rolling order
 * @returns Ordered data utilities
 *
 * @example
 * ```tsx
 * const { sortedData, getYearData, hasDataForYear } = useStatData(data, isRolling)
 *
 * // sortedData is the data in the correct order for display
 * // getYearData(2024) returns the statistics for that year
 * ```
 */
export function useStatData<T extends YearlyStatBase>(data: T[] | undefined, isRolling: boolean) {
  const currentDate = new Date()
  const currentYear = currentDate.getFullYear()
  const currentMonth = currentDate.getMonth() // 0-11

  /**
   * Normal order: keep data as-is, organized by calendar year
   */
  const normalOrder = useCallback((inputData?: T[]): OrderedYearData<T['monthlyStatistics'][number]>[] => {
    if (!inputData) return []
    return inputData.map((statistic) => ({
      year: statistic.year,
      monthlyStatistics: statistic.monthlyStatistics
    }))
  }, [])

  /**
   * Custom (rolling) order: re-organize months to display correctly
   * Months after current month are shifted to the next year's row
   */
  const customOrder = useCallback(
    (inputData?: T[]): OrderedYearData<T['monthlyStatistics'][number]>[] => {
      if (!inputData) return []

      // Flatten all monthly data
      const allMonths = inputData.map((statistic) => statistic.monthlyStatistics).flat()

      // Re-assign year for months after current month
      const modifiedYearlyData = allMonths.map((month) => {
        const monthNum = Number(month.month) - 1 // Convert to 0-based
        if (month.year !== currentYear.toString() && monthNum > currentMonth) {
          return { ...month, year: (Number(month.year) + 1).toString() }
        }
        return month
      })

      // Group by year
      const groupedByYear = modifiedYearlyData.reduce(
        (acc: Record<string, T['monthlyStatistics'][number][]>, month) => {
          const year = month.year
          if (!acc[year]) {
            acc[year] = []
          }
          acc[year].push(month)
          return acc
        },
        {}
      )

      // Sort each year's months and create final structure
      return Object.keys(groupedByYear)
        .sort((a, b) => Number(b) - Number(a)) // Descending year order
        .map((year) => ({
          year,
          monthlyStatistics: groupedByYear[year].sort((a, b) => Number(a.month) - Number(b.month))
        }))
    },
    [currentMonth, currentYear]
  )

  /**
   * Get sorted data based on rolling mode
   */
  const sortedData = useMemo(() => {
    return isRolling ? customOrder(data) : normalOrder(data)
  }, [isRolling, data, customOrder, normalOrder])

  /**
   * Get yearly statistics for a specific year
   */
  const getYearData = useCallback(
    (year: number): T | undefined => {
      return data?.find((stat) => stat.year === year.toString())
    },
    [data]
  )

  /**
   * Get ordered monthly data for a specific year
   */
  const getOrderedYearData = useCallback(
    (year: number): OrderedYearData<T['monthlyStatistics'][number]> | undefined => {
      return sortedData.find((stat) => stat.year === year.toString())
    },
    [sortedData]
  )

  /**
   * Check if there is data for a specific year
   */
  const hasDataForYear = useCallback(
    (year: number): boolean => {
      const yearData = getYearData(year)
      return yearData !== undefined && yearData.monthlyStatistics.length > 0
    },
    [getYearData]
  )

  /**
   * Check if a year is before the creation date
   */
  const isYearBeforeCreation = useCallback(
    (year: number, creationDate?: string, useFamily?: boolean, useVariant?: boolean): boolean => {
      if (useFamily || useVariant || !creationDate) return false
      const creationYear = Number(creationDate.split('-')[0])
      return year < creationYear
    },
    []
  )

  return {
    /** Data ordered for display */
    sortedData,
    /** Get yearly data by year */
    getYearData,
    /** Get ordered monthly data by year */
    getOrderedYearData,
    /** Check if data exists for year */
    hasDataForYear,
    /** Check if year is before creation */
    isYearBeforeCreation,
    /** Current year */
    currentYear,
    /** Current month (0-11) */
    currentMonth
  }
}

export type UseStatDataReturn<T extends YearlyStatBase> = ReturnType<typeof useStatData<T>>
