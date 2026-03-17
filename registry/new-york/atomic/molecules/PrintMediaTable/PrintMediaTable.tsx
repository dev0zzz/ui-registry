'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import type { JSX } from 'react'

import { cn } from '@/lib/utils'
import { Table, TableBody, TableCell, TableRow } from '@/components/atomic/atoms/Table'
import { CopyableLink } from '@/components/atomic/atoms/CopyableLink'
import { EntityIcon, getEntityColorClasses } from '@/components/atomic/atoms/EntityIcon'

// ============================================
// Variants
// ============================================

const printMediaTableVariants = cva('', {
  variants: {
    size: {
      sm: '',
      default: ''
    }
  },
  defaultVariants: {
    size: 'default'
  }
})

// ============================================
// Types
// ============================================

export interface PrintMediaItem {
  /** Unique identifier for the item */
  id: string | number
  /** Title of the print media (if 7-digit number, rendered as link) */
  title: string
  /** Optional description */
  description?: string
  /** Start date of the promotion period (ISO string) */
  startDate: string
  /** End date of the promotion period (ISO string) */
  endDate: string
}

export interface PrintMediaTableProps extends VariantProps<typeof printMediaTableVariants> {
  /** Array of print media items to display */
  items: PrintMediaItem[]
  /** Whether to show the date range column (default: true) */
  showDateRange?: boolean
  /** Additional class name */
  className?: string
  /** Ref to the table element */
  ref?: React.Ref<HTMLTableElement>
}

// ============================================
// Helpers
// ============================================

/**
 * Format a date range in German format: "01.01.26 - 31.03.26"
 */
function formatDateRange(startDate: string, endDate: string): string {
  const start = new Date(startDate)
  const end = new Date(endDate)

  const formatDate = (d: Date) => d.toLocaleDateString('de-AT', { day: '2-digit', month: '2-digit', year: '2-digit' })

  return `${formatDate(start)} - ${formatDate(end)}`
}

/**
 * Check if a value is a 7-character article number
 * Pattern: 2 alphanumeric + 5 digits (e.g., PR04208, 2570238, GD00123)
 * Same pattern as used in UnifiedSearch entityDetection
 */
function isArticleNumber(value: string | number): boolean {
  return /^[A-Z0-9]{2}\d{5}$/i.test(String(value))
}

// ============================================
// Component
// ============================================

/**
 * PrintMediaTable - Displays a table of print media entries (catalogs/brochures)
 *
 * Used in product detail popovers to show promotion history.
 * Titles that are 7-digit article numbers are rendered as links with product icon.
 *
 * @example
 * ```tsx
 * <PrintMediaTable
 *   items={[
 *     { id: 1, title: '1234567', description: 'Frühjahr', startDate: '2024-01-01', endDate: '2024-03-31' },
 *     { id: 2, title: 'Sonderkatalog', startDate: '2024-01-01', endDate: '2024-12-31' },
 *   ]}
 *   size="sm"
 * />
 * ```
 */
export function PrintMediaTable({
  items,
  showDateRange = true,
  size = 'sm',
  className,
  ref
}: PrintMediaTableProps): JSX.Element {
  const colorClasses = getEntityColorClasses('product')

  return (
    <Table size={size} noWrapper className={cn(printMediaTableVariants({ size }), className)} ref={ref}>
      <TableBody>
        {items.map((pm) => (
          <TableRow key={pm.id} className='border-0 hover:bg-transparent'>
            <TableCell className='py-1 pl-0 pr-2 align-top'>
              {isArticleNumber(pm.title) ? (
                <span className='inline-flex items-center gap-1'>
                  <EntityIcon entityType='product' size='xs' className={colorClasses.text} />
                  <CopyableLink href={`/info/product/${pm.title}`} size='sm' internal copyValue={pm.title} hideCopyIcon>
                    {pm.title}
                  </CopyableLink>
                </span>
              ) : (
                <span className='font-medium'>{pm.title}</span>
              )}
              {pm.description && <span className='text-muted-foreground ml-1'>– {pm.description}</span>}
            </TableCell>
            {showDateRange && (
              <TableCell className='py-1 pr-0 pl-2 text-right text-muted-foreground whitespace-nowrap align-top'>
                {formatDateRange(pm.startDate, pm.endDate)}
              </TableCell>
            )}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

PrintMediaTable.displayName = 'PrintMediaTable'
