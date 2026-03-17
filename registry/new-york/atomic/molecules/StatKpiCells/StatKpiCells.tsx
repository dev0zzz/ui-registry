'use client'

import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'
import { formatPrice } from '@/utilities/format'
import { TableCell } from '@/components/atomic/atoms/Table'
import { Dash } from '@/components/atomic/atoms/Dash'
import type { KpiColumnDef } from '@/types/stats'

export interface StatKpiCellsProps<T> {
  yearData: T | undefined
  kpiColumns: KpiColumnDef<T>[]
  isBeforeCreation: boolean
  hasData: boolean
  permissions?: {
    canSeeConsumptions?: boolean
  }
  addBorderToLast?: boolean
}

function formatValue(value: unknown, format?: 'number' | 'currency' | 'percent' | 'integer'): string | undefined {
  if (value === null || value === undefined) return undefined

  const numValue = typeof value === 'string' ? parseFloat(value) : Number(value)

  if (Number.isNaN(numValue)) {
    return typeof value === 'string' ? value : undefined
  }

  switch (format) {
    case 'currency':
      return formatPrice(numValue, numValue >= 100)
    case 'percent':
      return `${Math.round(numValue)}%`
    case 'integer':
      return Math.round(numValue).toLocaleString('de-DE')
    case 'number':
    default:
      return numValue.toLocaleString('de-DE')
  }
}

function getTextColorClass(color?: string): string {
  switch (color) {
    case 'success':
      return 'text-success-light-foreground font-medium'
    case 'warning':
      return 'text-warning-light-foreground font-medium'
    case 'secondary':
      return 'text-violet-light-foreground font-medium'
    case 'primary':
      return 'text-primary-light-foreground font-semibold'
    default:
      return 'text-foreground'
  }
}

function StatKpiCells<T>({
  yearData,
  kpiColumns,
  isBeforeCreation,
  hasData,
  permissions,
  addBorderToLast = true
}: StatKpiCellsProps<T>): ReactNode {
  const visibleColumns = kpiColumns.filter((col) => !col.permission || permissions?.canSeeConsumptions)

  const getCellClassName = (index: number): string =>
    cn('text-right px-2 py-2', addBorderToLast && index === visibleColumns.length - 1 && 'border-r border-border')

  if (isBeforeCreation) {
    return (
      <>
        {visibleColumns.map((col, index) => (
          <TableCell key={col.id} cellColor={col.color} className={getCellClassName(index)} />
        ))}
      </>
    )
  }

  if (!hasData || !yearData) {
    return (
      <>
        {visibleColumns.map((col, index) => (
          <TableCell key={col.id} cellColor={col.color} className={getCellClassName(index)}>
            <Dash />
          </TableCell>
        ))}
      </>
    )
  }

  return (
    <>
      {visibleColumns.map((col, index) => {
        const rawValue = yearData[col.field]
        const formattedValue = formatValue(rawValue, col.format)

        return (
          <TableCell
            key={col.id}
            cellColor={col.color}
            className={cn(getCellClassName(index), getTextColorClass(col.color))}
          >
            {formattedValue ?? <Dash />}
          </TableCell>
        )
      })}
    </>
  )
}

StatKpiCells.displayName = 'StatKpiCells'

export { StatKpiCells }
