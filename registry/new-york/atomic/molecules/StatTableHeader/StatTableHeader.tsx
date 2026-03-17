'use client'

import * as React from 'react'
import { Info } from 'lucide-react'
import { TableHead, TableRow, TableHeader } from '@/components/atomic/atoms/Table'
import { Button } from '@/components/atomic/atoms/Button'
import { Popover } from '@/components/atomic/atoms/Popover'
import { cn } from '@/lib/utils'
import type { KpiColumnDef, MonthInfo } from '@/types/stats'

// ============================================
// Types
// ============================================

export interface StatTableHeaderProps<T> {
  /** KPI column definitions */
  kpiColumns: KpiColumnDef<T>[]
  /** Months to display */
  months: MonthInfo[]
  /** Whether to show KPI section */
  showKpiSection?: boolean
  /** Whether to show month section */
  showMonthSection?: boolean
  /** Whether rolling mode is active */
  isRolling: boolean
  /** Current month index (0-11) */
  currentMonth: number
  /** Slot for toggle controls (Gleitend, Familie) */
  controlsSlot?: React.ReactNode
  /** Permission flags */
  permissions?: {
    canSeeConsumptions?: boolean
  }
  /** Label for the month section header (default: 'Monatliche Verkäufe') */
  monthSectionLabel?: string
}

// ============================================
// Helper Components
// ============================================

export interface KpiInfoPopoverContentProps<T> {
  kpiColumns: KpiColumnDef<T>[]
  permissions?: { canSeeConsumptions?: boolean }
}

export function KpiInfoPopoverContent<T>({ kpiColumns, permissions }: KpiInfoPopoverContentProps<T>) {
  const visibleColumns = kpiColumns.filter((col) => !col.permission || permissions?.canSeeConsumptions)

  return (
    <div className='p-2 max-w-xs text-xs'>
      <p className='font-semibold mb-2'>Spaltenbeschreibung:</p>
      <ul className='space-y-1 text-left'>
        {visibleColumns.map((col) => (
          <li key={col.id}>
            <b>{col.header}</b> – {col.description}
          </li>
        ))}
      </ul>
    </div>
  )
}

// ============================================
// Component
// ============================================

/**
 * StatTableHeader - Two-row header for StatPivotTable
 *
 * Renders the complex header structure with:
 * - Row 1: Group headers (Controls | KPIs | Monthly Sales)
 * - Row 2: Individual column headers
 *
 * @example
 * ```tsx
 * <StatTableHeader
 *   kpiColumns={productKpiColumns}
 *   months={months}
 *   isRolling={isRolling}
 *   currentMonth={currentMonth}
 *   controlsSlot={
 *     <div className="flex items-center gap-1">
 *       <Switch size="sm" checked={isRolling} onCheckedChange={setIsRolling} />
 *       <span className="text-sm">Gleitend</span>
 *     </div>
 *   }
 * />
 * ```
 */
function StatTableHeader<T>({
  kpiColumns,
  months,
  showKpiSection = true,
  showMonthSection = true,
  isRolling,
  currentMonth,
  controlsSlot,
  permissions,
  monthSectionLabel = 'Monatliche Verkäufe'
}: StatTableHeaderProps<T>) {
  // Filter columns based on permissions
  const visibleKpiColumns = kpiColumns.filter((col) => !col.permission || permissions?.canSeeConsumptions)

  const kpiColSpan = visibleKpiColumns.length

  return (
    <TableHeader>
      {/* Group Header Row - minimal height wie InfoCard-Header (transparent/white) */}
      <TableRow className='h-6 bg-card !border-b-0'>
        {/* Year label cell - spans both rows */}
        <TableHead
          className='sticky left-0 z-20 bg-card px-2 py-0 align-middle text-xs font-medium text-muted-foreground'
          rowSpan={2}
        />

        {/* KPIs Group Header */}
        {showKpiSection && (
          <TableHead
            colSpan={kpiColSpan}
            className='text-left text-xs font-medium text-muted-foreground px-1 py-0 border-r border-border h-6'
          >
            <span className='inline-flex items-center gap-1'>
              Kennzahlen
              <Popover
                content={<KpiInfoPopoverContent kpiColumns={kpiColumns} permissions={permissions} />}
                side='bottom'
                size='auto'
              >
                <Button variant='ghost' size='icon' className='h-5 w-5 [&>svg]:pointer-events-auto'>
                  <Info className='h-3 w-3 text-primary' />
                </Button>
              </Popover>
            </span>
          </TableHead>
        )}

        {/* Monthly Sales Group Header with controls */}
        {showMonthSection && (
          <TableHead colSpan={12} className='text-left text-xs font-medium text-muted-foreground px-1 py-0 h-6'>
            <span className='flex items-center justify-between w-full pointer-events-auto'>
              <span>{monthSectionLabel}</span>
              {controlsSlot}
            </span>
          </TableHead>
        )}
      </TableRow>

      {/* Column Header Row - kompakt (white wie InfoCard) */}
      <TableRow className='border-b border-border h-6 bg-card'>
        {/* KPI Column Headers */}
        {showKpiSection &&
          visibleKpiColumns.map((col, index) => (
            <TableHead
              key={col.id}
              className={cn(
                'text-right text-xs font-medium text-muted-foreground min-w-[40px] px-1 py-0',
                index === visibleKpiColumns.length - 1 && 'border-r border-border'
              )}
              title={col.headerTitle || col.description}
            >
              {col.header}
            </TableHead>
          ))}

        {/* Month Column Headers */}
        {showMonthSection &&
          months.map((month, index) => {
            const isCurrentMonthCol = isRolling ? index === 0 : index === currentMonth
            return (
              <TableHead
                key={month.key}
                className={cn(
                  'text-right text-xs font-medium min-w-[40px] px-1 py-0',
                  isCurrentMonthCol ? 'text-primary' : 'text-muted-foreground'
                )}
              >
                {month.value}
              </TableHead>
            )
          })}
      </TableRow>
    </TableHeader>
  )
}

StatTableHeader.displayName = 'StatTableHeader'

export { StatTableHeader }
