'use client'

import type { JSX } from 'react'
import { Info } from 'lucide-react'

import { Tooltip } from '@/components/atomic/atoms/Tooltip'
import { Dash } from '@/components/atomic/atoms/Dash'
import { cn } from '@/lib/utils'
import { formatDate } from '@/utilities/date'

// ============================================
// Types
// ============================================

export interface CatalogInfoRowProps {
  /** Catalog label to display */
  label: string
  /** This year's value */
  thisYearValue?: string
  /** Last year's value */
  lastYearValue?: string
  /** Last updated date */
  lastUpdatedOn?: string
  /** Additional class name */
  className?: string
}

// ============================================
// Component
// ============================================

/**
 * CatalogInfoRow - Table row displaying a catalog with year-over-year values
 *
 * Shows catalog amounts for this year and last year, with optional
 * last updated info tooltip.
 */
export function CatalogInfoRow({
  label,
  thisYearValue,
  lastYearValue,
  lastUpdatedOn,
  className
}: CatalogInfoRowProps): JSX.Element {
  const hasThisYearValue = thisYearValue && thisYearValue !== '0'
  const hasLastYearValue = lastYearValue && lastYearValue !== '0'

  return (
    <tr className={cn('h-8', className)}>
      {/* Last Year Value */}
      <td className='align-middle font-semibold text-center'>{hasLastYearValue ? lastYearValue : <Dash />}</td>

      {/* This Year Value */}
      <td className='align-middle font-semibold text-center'>{hasThisYearValue ? thisYearValue : <Dash />}</td>

      {/* Label with Info Tooltip */}
      <td className='align-middle'>
        <span className='relative pr-4'>
          {label}
          {hasThisYearValue && lastUpdatedOn && (
            <Tooltip content={`Geändert am: ${formatDate(lastUpdatedOn)}`}>
              <button className='absolute -top-1 -right-3 cursor-pointer p-1' aria-label='Bearbeitungsinfo'>
                <Info className='h-3 w-3 text-muted-foreground' />
              </button>
            </Tooltip>
          )}
        </span>
      </td>
    </tr>
  )
}
