'use client'

import Link from 'next/link'
import { TableCell } from '@/components/atomic/atoms/Table'
import { Dash } from '@/components/atomic/atoms/Dash'
import { cn } from '@/lib/utils'
import type { MonthInfo, MonthlyStatBase } from '@/types/stats'

// ============================================
// Types
// ============================================

export interface StatMonthCellsProps {
  /** Year of this row */
  year: number
  /** Months to display (in correct order) */
  months: MonthInfo[]
  /** Monthly statistics data */
  monthlyData: MonthlyStatBase[]
  /** Whether rolling mode is active */
  isRolling: boolean
  /** Current month index (0-11) */
  currentMonth: number
  /** Current year */
  currentYear: number
  /** Entity creation date (hides data before this) */
  creationDate?: string
  /** Function to generate link href for a month */
  getLinkHref: (month: string, year: number) => string
  /** Which field to display: 'quantity' (Verkauf) or 'consumption' (Verbrauch) */
  valueField?: 'quantity' | 'consumption'
}

// ============================================
// Helpers
// ============================================

/**
 * Check if a month is in the future
 */
function isFutureMonth(
  monthKey: string,
  year: number,
  currentMonth: number,
  currentYear: number,
  isRolling: boolean
): boolean {
  if (isRolling) return false

  const monthNum = Number(monthKey)
  return year > currentYear || (year === currentYear && monthNum > currentMonth + 1)
}

/**
 * Check if a month is before the creation date
 */
function isMonthBeforeCreation(
  monthKey: string,
  year: number,
  creationDate: string | undefined,
  currentMonth: number,
  isRolling: boolean,
  years: number[]
): boolean {
  if (!creationDate) return false

  const birthDate = new Date(creationDate)
  const birthYear = birthDate.getFullYear()
  const birthMonth = birthDate.getMonth() + 1 // 1-indexed
  const monthNum = Number(monthKey)

  // Check if before creation in normal mode
  const beforeCreation = year < birthYear || (year === birthYear && monthNum < birthMonth)

  // Additional check for rolling mode
  const rollingBeforeCreation =
    isRolling && (year === birthYear || year === years[years.length - 1]) && monthNum > currentMonth + 1

  return beforeCreation || rollingBeforeCreation
}

// ============================================
// Component
// ============================================

/**
 * StatMonthCells - Renders monthly value cells for a single row
 *
 * Handles current month highlighting, links, and empty states.
 *
 * @example
 * ```tsx
 * <StatMonthCells
 *   year={2024}
 *   months={months}
 *   monthlyData={yearData.monthlyStatistics}
 *   isRolling={isRolling}
 *   currentMonth={currentMonth}
 *   currentYear={currentYear}
 *   getLinkHref={(month, year) => `/product/${id}?month=${month}&year=${year}`}
 * />
 * ```
 */
function StatMonthCells({
  year,
  months,
  monthlyData,
  isRolling,
  currentMonth,
  currentYear,
  creationDate,
  getLinkHref,
  valueField = 'quantity'
}: StatMonthCellsProps) {
  // Get visible years for creation date check
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i)

  return (
    <>
      {months.map((month, index) => {
        const monthStat = monthlyData.find((stat) => stat.month === month.key)
        const isCurrentMonthCol = isRolling ? index === 0 : index === currentMonth

        const future = isFutureMonth(month.key, year, currentMonth, currentYear, isRolling)

        const beforeCreation = isMonthBeforeCreation(month.key, year, creationDate, currentMonth, isRolling, years)

        // Empty cell for future or before creation
        if (future || beforeCreation) {
          return <TableCell key={month.key} highlighted={isCurrentMonthCol} className='text-right px-1 py-2' />
        }

        // No data for this month
        if (!monthStat) {
          return (
            <TableCell key={month.key} highlighted={isCurrentMonthCol} className='text-right px-1 py-2'>
              <Dash />
            </TableCell>
          )
        }

        // Has data - render with link
        const isCurrentYearCurrentMonth = isCurrentMonthCol && year === currentYear
        const displayValue = monthStat[valueField] ?? 0

        return (
          <TableCell key={month.key} highlighted={isCurrentMonthCol} className='text-right px-1 py-2'>
            <Link
              href={getLinkHref(month.key, year)}
              prefetch={false}
              className={cn('hover:underline', isCurrentMonthCol ? 'text-primary font-semibold' : 'text-foreground')}
            >
              {displayValue.toLocaleString('de-DE')}
              {isCurrentYearCurrentMonth && <span className='text-primary ml-1'>▲</span>}
            </Link>
          </TableCell>
        )
      })}
    </>
  )
}

StatMonthCells.displayName = 'StatMonthCells'

export { StatMonthCells }
