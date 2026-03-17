import { useCallback, useMemo } from 'react'
import { MONTHS } from '@/utilities/date'
import type { MonthInfo } from '../types'

/**
 * Hook for managing month ordering in StatPivotTable
 *
 * Handles both normal (Jan-Dec) and rolling (current month first, going back 12 months)
 * month orderings used in statistics tables.
 *
 * @param isRolling - Whether to use rolling month order (current month first)
 * @returns Month ordering utilities and current date info
 *
 * @example
 * ```tsx
 * const { months, currentMonth, currentYear, isCurrentMonthIndex } = useMonthOrdering(isRolling)
 *
 * // months = [{ key: '12', value: 'Dez' }, { key: '11', value: 'Nov' }, ...] when rolling
 * // months = [{ key: '01', value: 'Jan' }, { key: '02', value: 'Feb' }, ...] when not rolling
 * ```
 */
export function useMonthOrdering(isRolling: boolean) {
  const currentDate = new Date()
  const currentYear = currentDate.getFullYear()
  const currentMonth = currentDate.getMonth() // 0-11

  /**
   * Get months in custom (rolling) order starting from current month going backwards
   */
  const getMonthsInCustomOrder = useCallback((currentMonthIndex: number): MonthInfo[] => {
    const monthsOrdered: MonthInfo[] = []
    for (let i = 0; i < 12; i++) {
      const monthIndex = (currentMonthIndex - i + 12) % 12
      monthsOrdered.push(MONTHS.SHORT[monthIndex])
    }
    return monthsOrdered
  }, [])

  /**
   * Get months array based on isRolling flag
   */
  const months: MonthInfo[] = useMemo(() => {
    return isRolling ? getMonthsInCustomOrder(currentMonth) : MONTHS.SHORT
  }, [isRolling, currentMonth, getMonthsInCustomOrder])

  /**
   * Check if a given month index is the current month
   * In rolling mode, index 0 is always current month
   * In normal mode, currentMonth index matches the actual month
   */
  const isCurrentMonthIndex = useCallback(
    (index: number): boolean => {
      return isRolling ? index === 0 : index === currentMonth
    },
    [isRolling, currentMonth]
  )

  /**
   * Get the month key for a given index
   */
  const getMonthKey = useCallback(
    (index: number): string => {
      return months[index]?.key ?? ''
    },
    [months]
  )

  return {
    /** Array of months in the correct order */
    months,
    /** Current month index (0-11) */
    currentMonth,
    /** Current year */
    currentYear,
    /** Function to generate custom month order */
    getMonthsInCustomOrder,
    /** Check if index is the current month */
    isCurrentMonthIndex,
    /** Get month key by index */
    getMonthKey
  }
}

export type UseMonthOrderingReturn = ReturnType<typeof useMonthOrdering>
