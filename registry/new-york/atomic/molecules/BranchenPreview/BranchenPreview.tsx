'use client'

import React, { useMemo } from 'react'
import { Info } from 'lucide-react'

// Atomic Components
import { Spinner } from '@/components/atomic/atoms/Spinner'
import { ScrollArea } from '@/components/atomic/atoms/ScrollArea'
import { Button } from '@/components/atomic/atoms/Button'
import { Popover } from '@/components/atomic/atoms/Popover'
import { RoaBadge } from '@/components/atomic/atoms/RoaBadge'
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/atomic/atoms/Table'

// Types
import type { BrancheStatisticDto } from '@/api/dtos/brancheStatisticDto'

// Utilities
import { cn } from '@/lib/utils'
import { calculateMargin, parseGermanNumber } from '@/utilities/format'

// ============================================
// Types
// ============================================

export interface BranchenPreviewProps {
  /** Branche statistics data */
  data?: BrancheStatisticDto[] | null
  /** Loading state */
  loading?: boolean
  /** Maximum number of items to show (default: 5, 'all' = show all) */
  maxItems?: number | 'all'
  /** Callback when "show more" is clicked */
  onShowMore?: () => void
  /** Show totals row at the bottom (for modal view) */
  showTotals?: boolean
  /** Cost price for ROA calculation (German format string, e.g., "12,50") */
  costPrice?: string | null
  /** Add bg-card to header for modal contexts (prevents content bleed on scroll) */
  stickyHeader?: boolean
  /** Additional class name */
  className?: string
}

// ============================================
// Constants
// ============================================

const UNASSIGNED_LABEL = 'nicht zugewiesen'

// ============================================
// Helpers
// ============================================

const formatCurrency = (value: number) =>
  value.toLocaleString('de-DE', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  })

const formatCurrencyPrecise = (value: number) =>
  value.toLocaleString('de-DE', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })

// Column descriptions for info popover
const COLUMN_DESCRIPTIONS = [
  { header: 'Umsatz', description: 'Gesamtumsatz der Branche (in EUR)' },
  { header: 'Anteil', description: 'Prozentualer Anteil am Gesamtumsatz' },
  { header: 'Kunden', description: 'Anzahl der Kunden in dieser Branche' },
  { header: 'Ø/Kunde', description: 'Durchschnittlicher Umsatz pro Kunde' },
  { header: 'Menge', description: 'Gesamte verkaufte Menge (Einheiten)' },
  { header: 'Ø Menge', description: 'Durchschnittliche Menge pro Kunde' },
  { header: 'Ø Preis', description: 'Durchschnittlicher Preis pro Einheit' },
  { header: 'ROA', description: 'Rohertrag in % basierend auf Ø Preis und EK-Preis' }
]

// Info popover content
function BranchenInfoPopoverContent() {
  return (
    <div className='p-2 max-w-xs text-xs'>
      <p className='font-semibold mb-2'>Spaltenbeschreibung:</p>
      <ul className='space-y-1 text-left'>
        {COLUMN_DESCRIPTIONS.map((col) => (
          <li key={col.header}>
            <b>{col.header}</b> – {col.description}
          </li>
        ))}
      </ul>
    </div>
  )
}

// ============================================
// Main Component
// ============================================

function BranchenPreview({
  data,
  loading,
  maxItems = 5,
  onShowMore,
  showTotals = false,
  costPrice,
  stickyHeader = false,
  className
}: BranchenPreviewProps) {
  // Parse cost price for ROA calculation
  const parsedCostPrice = costPrice ? parseGermanNumber(costPrice) : null

  // Determine effective max items ('all' means show all)
  const effectiveMaxItems = maxItems === 'all' ? Infinity : maxItems

  // Process and get top N items (or all if maxItems='all')
  const topBranches = useMemo(() => {
    if (!data || data.length === 0) return []

    // Sort by customerCount descending, keep "nicht zugewiesen" at the end
    const sorted = [...data].sort((a, b) => {
      const aUnassigned = a.branche === null
      const bUnassigned = b.branche === null
      if (aUnassigned && !bUnassigned) return 1
      if (!aUnassigned && bUnassigned) return -1
      return b.customerCount - a.customerCount
    })

    return effectiveMaxItems === Infinity ? sorted : sorted.slice(0, effectiveMaxItems)
  }, [data, effectiveMaxItems])

  // Calculate totals from all data
  const totals = useMemo(() => {
    if (!data || data.length === 0) return { income: 0, customers: 0, quantity: 0 }
    return {
      income: data.reduce((sum, item) => sum + item.totalIncome, 0),
      customers: data.reduce((sum, item) => sum + item.customerCount, 0),
      quantity: data.reduce((sum, item) => sum + item.totalQuantity, 0)
    }
  }, [data])

  // Loading state
  if (loading) {
    return (
      <div className={cn('bg-card rounded-lg border p-3', className)}>
        <div className='flex items-center justify-center h-32'>
          <Spinner size='lg' />
        </div>
      </div>
    )
  }

  // Empty state
  if (!topBranches.length) {
    return null // Don't show anything if no data
  }

  // Dynamic title based on maxItems
  const title =
    maxItems === 'all' ? 'Alle Branchen (letzte 18 Monate)' : `Top ${effectiveMaxItems} Branchen (letzte 18 Monate)`

  const showMoreButton = onShowMore && data && maxItems !== 'all' && data.length > effectiveMaxItems

  // Table content (reused for both scrollable and non-scrollable modes)
  const tableContent = (
    <Table noWrapper size='sm' className='border-none'>
      {/* Header - no background, no border (or sticky with bg when stickyHeader=true) */}
      <TableHeader className={cn('[&_tr]:border-none', stickyHeader && '!static')}>
        <TableRow className='border-none hover:bg-transparent'>
          <TableHead className='h-auto text-left text-xs text-muted-foreground font-normal pb-2 px-0'>
            <span className='inline-flex items-center gap-1'>
              {title}
              <Popover content={<BranchenInfoPopoverContent />} side='bottom' size='auto'>
                <Button variant='ghost' size='icon' className='h-5 w-5 [&>svg]:pointer-events-auto'>
                  <Info className='h-3 w-3 text-primary' />
                </Button>
              </Popover>
            </span>
          </TableHead>
          <TableHead className='h-auto text-right text-xs text-muted-foreground font-normal pb-2 pl-4 pr-0'>
            Umsatz
          </TableHead>
          <TableHead className='h-auto text-right text-xs text-muted-foreground font-normal pb-2 pl-4 pr-0'>
            Anteil
          </TableHead>
          <TableHead className='h-auto text-right text-xs text-muted-foreground font-normal pb-2 pl-4 pr-0'>
            Kunden
          </TableHead>
          <TableHead className='h-auto text-right text-xs text-muted-foreground font-normal pb-2 pl-4 pr-0'>
            Ø/Kunde
          </TableHead>
          <TableHead className='h-auto text-right text-xs text-muted-foreground font-normal pb-2 pl-4 pr-0'>
            Menge
          </TableHead>
          <TableHead className='h-auto text-right text-xs text-muted-foreground font-normal pb-2 pl-4 pr-0'>
            Ø Menge
          </TableHead>
          <TableHead className='h-auto text-right text-xs text-muted-foreground font-normal pb-2 pl-4 pr-0'>
            Ø Preis
          </TableHead>
          {parsedCostPrice && (
            <TableHead className='h-auto text-right text-xs text-muted-foreground font-normal pb-2 pl-4 pr-0'>
              ROA
            </TableHead>
          )}
          {showMoreButton && (
            <TableHead className='h-auto text-right pb-2 pl-4 pr-0'>
              <button type='button' onClick={onShowMore} className='text-xs text-primary hover:underline'>
                Alle anzeigen
              </button>
            </TableHead>
          )}
        </TableRow>
      </TableHeader>

      {/* Data Rows - no borders */}
      <TableBody>
        {topBranches.map((branch, index) => {
          const isUnassigned = branch.branche === null
          const name = branch.branche ?? UNASSIGNED_LABEL
          const avgPerCustomer = branch.customerCount > 0 ? branch.totalIncome / branch.customerCount : 0
          const sharePercent = totals.income > 0 ? (branch.totalIncome / totals.income) * 100 : 0
          const avgQuantityPerCustomer = branch.customerCount > 0 ? branch.totalQuantity / branch.customerCount : 0
          const avgPricePerUnit = branch.totalQuantity > 0 ? branch.totalIncome / branch.totalQuantity : 0

          return (
            <TableRow key={`${name}-${index}`} className='border-none hover:bg-transparent'>
              <TableCell
                className={cn(
                  'text-xs py-0.5 px-0 truncate max-w-[200px]',
                  isUnassigned ? 'text-muted-foreground italic' : 'text-foreground'
                )}
              >
                {name}
              </TableCell>
              <TableCell className='text-right text-xs tabular-nums text-success py-0.5 pl-4 pr-0'>
                {formatCurrency(branch.totalIncome)}
              </TableCell>
              <TableCell className='text-right text-xs tabular-nums text-muted-foreground py-0.5 pl-4 pr-0'>
                {sharePercent.toFixed(0)}%
              </TableCell>
              <TableCell className='text-right text-xs tabular-nums text-primary py-0.5 pl-4 pr-0'>
                {branch.customerCount}
              </TableCell>
              <TableCell className='text-right text-xs tabular-nums text-warning py-0.5 pl-4 pr-0'>
                {formatCurrency(avgPerCustomer)}
              </TableCell>
              <TableCell className='text-right text-xs tabular-nums text-foreground py-0.5 pl-4 pr-0'>
                {branch.totalQuantity.toLocaleString('de-DE')}
              </TableCell>
              <TableCell className='text-right text-xs tabular-nums text-foreground py-0.5 pl-4 pr-0'>
                {avgQuantityPerCustomer.toFixed(0)}
              </TableCell>
              <TableCell className='text-right text-xs tabular-nums text-foreground py-0.5 pl-4 pr-0'>
                {formatCurrencyPrecise(avgPricePerUnit)}
              </TableCell>
              {parsedCostPrice && (
                <TableCell className='text-right text-xs py-0.5 pl-4 pr-0'>
                  <RoaBadge roa={calculateMargin(avgPricePerUnit, parsedCostPrice)} size='sm' />
                </TableCell>
              )}
              {showMoreButton && <TableCell className='py-0.5 px-0' />}
            </TableRow>
          )
        })}
      </TableBody>

      {/* Totals Row (only in modal view) */}
      {showTotals && (
        <TableFooter className='border-none'>
          <TableRow className='border-none hover:bg-transparent'>
            <TableCell className='text-xs font-medium pt-2 px-0'>Gesamt</TableCell>
            <TableCell className='text-right text-xs font-medium tabular-nums text-success pt-2 pl-4 pr-0'>
              {formatCurrency(totals.income)}
            </TableCell>
            <TableCell className='text-right text-xs font-medium tabular-nums text-muted-foreground pt-2 pl-4 pr-0'>
              100%
            </TableCell>
            <TableCell className='text-right text-xs font-medium tabular-nums text-primary pt-2 pl-4 pr-0'>
              {totals.customers}
            </TableCell>
            <TableCell className='text-right text-xs font-medium tabular-nums text-warning pt-2 pl-4 pr-0'>
              {formatCurrency(totals.customers > 0 ? totals.income / totals.customers : 0)}
            </TableCell>
            <TableCell className='text-right text-xs font-medium tabular-nums text-foreground pt-2 pl-4 pr-0'>
              {totals.quantity.toLocaleString('de-DE')}
            </TableCell>
            <TableCell className='text-right text-xs font-medium tabular-nums text-foreground pt-2 pl-4 pr-0'>
              {totals.customers > 0 ? (totals.quantity / totals.customers).toFixed(0) : 0}
            </TableCell>
            <TableCell className='text-right text-xs font-medium tabular-nums text-foreground pt-2 pl-4 pr-0'>
              {formatCurrencyPrecise(totals.quantity > 0 ? totals.income / totals.quantity : 0)}
            </TableCell>
            {parsedCostPrice && (
              <TableCell className='text-right text-xs pt-2 pl-4 pr-0'>
                <RoaBadge
                  roa={calculateMargin(totals.quantity > 0 ? totals.income / totals.quantity : 0, parsedCostPrice)}
                  size='sm'
                />
              </TableCell>
            )}
            {showMoreButton && <TableCell className='pt-2 px-0' />}
          </TableRow>
        </TableFooter>
      )}
    </Table>
  )

  return (
    <div className={cn('bg-card rounded-lg border p-3 [&_tr]:border-none', !stickyHeader && 'no-thead-bg', className)}>
      <ScrollArea orientation='horizontal' className='w-full'>
        <div className='min-w-[700px]'>{tableContent}</div>
      </ScrollArea>
    </div>
  )
}

BranchenPreview.displayName = 'BranchenPreview'

export { BranchenPreview }
