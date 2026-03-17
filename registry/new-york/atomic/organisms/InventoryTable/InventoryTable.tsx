'use client'

import { useCallback, useMemo } from 'react'
import Link from 'next/link'

// Atomic Components
import { SpiralSpinner } from '@/components/atomic/atoms/SpiralSpinner'
import { Dash } from '@/components/atomic/atoms/Dash'
import { ScrollArea } from '@/components/atomic/atoms/ScrollArea'

// Types
import type { ProductStockDto } from '@/api/dtos/productStockDto'

// ============================================
// Types
// ============================================

export interface InventoryTableProps {
  /** Product ID for external links */
  productId: string
  /** Inventory data */
  data?: ProductStockDto[]
  /** Loading state */
  isLoading?: boolean
  /** Additional class name */
  className?: string
}

// ============================================
// Constants
// ============================================

interface TableHeader {
  key: string
  label: string
  align: 'left' | 'center'
  highlight?: boolean
  warning?: boolean
}

const TABLE_HEADERS: TableHeader[] = [
  { key: 'location', label: 'Lager', align: 'left' },
  { key: 'available', label: 'Verfügbar', align: 'center', highlight: true },
  { key: 'neededButNotOnStock', label: 'Rückstand', align: 'center', warning: true },
  { key: 'count', label: 'Bestand', align: 'center' },
  { key: 'ordered', label: 'Bestellt', align: 'center' },
  { key: 'needed', label: 'Bedarf', align: 'center' },
  { key: 'processed', label: 'Zugeteilt', align: 'center' }
]

// ============================================
// Helper Functions
// ============================================

function sortLocation(a: string, b: string): number {
  const isNumeric = (str: string): boolean => /^\d+$/.test(str)
  if (isNumeric(a) && !isNumeric(b)) return 1
  if (!isNumeric(a) && isNumeric(b)) return -1
  return 0
}

// ============================================
// Component
// ============================================

function InventoryTable({ productId, data, isLoading, className }: InventoryTableProps) {
  const getValue = useCallback(
    (location: string, key: keyof ProductStockDto): number => {
      const statistic = data?.find((s) => s.location === location)
      if (!statistic) return 0
      return Number(statistic[key]) || 0
    },
    [data]
  )

  const hasBacklog = useMemo(() => data?.some((item) => (item.neededButNotOnStock || 0) > 0), [data])

  const sortedData = useMemo(() => data?.sort((a, b) => sortLocation(a.location, b.location)), [data])

  if (isLoading) {
    return (
      <div className={className}>
        <div className='flex items-center justify-center h-32'>
          <SpiralSpinner size='lg' />
        </div>
      </div>
    )
  }

  if (!sortedData || sortedData.length === 0) {
    return <p className='text-muted-foreground text-sm'>Keine Lagerbestände vorhanden</p>
  }

  return (
    <div className={className}>
      <ScrollArea className='max-h-[60vh]'>
        <table className='w-full text-sm'>
          <thead className='sticky top-0 bg-background z-10 border-b'>
            <tr>
              {TABLE_HEADERS.map((header) => (
                <th
                  key={header.key}
                  className={`py-2 px-2 ${
                    header.align === 'left' ? 'text-left' : 'text-center'
                  } ${header.highlight ? 'font-semibold' : ''} ${
                    header.warning && hasBacklog ? 'text-warning font-semibold' : ''
                  }`}
                >
                  {header.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedData.map((item) => {
              const backlogValue = getValue(item.location, 'neededButNotOnStock')
              const hasLocationBacklog = backlogValue > 0

              return (
                <tr key={item.location} className='border-b'>
                  <td className='py-2 px-2 text-left'>{item.location}</td>
                  <td className='py-2 px-2 text-center font-semibold'>
                    {getValue(item.location, 'available') || <Dash />}
                  </td>
                  <td className='py-2 px-2 text-center'>
                    {hasLocationBacklog ? (
                      <Link
                        href={`/backlogs?activeTab=positionen&f_artNr=${productId}`}
                        prefetch={false}
                        className='text-warning font-semibold hover:underline'
                      >
                        {backlogValue}
                      </Link>
                    ) : (
                      <Dash />
                    )}
                  </td>
                  <td className='py-2 px-2 text-center'>{getValue(item.location, 'count') || <Dash />}</td>
                  <td className='py-2 px-2 text-center'>{getValue(item.location, 'ordered') || <Dash />}</td>
                  <td className='py-2 px-2 text-center'>{getValue(item.location, 'needed') || <Dash />}</td>
                  <td className='py-2 px-2 text-center'>{getValue(item.location, 'processed') || <Dash />}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </ScrollArea>
    </div>
  )
}

InventoryTable.displayName = 'InventoryTable'

export { InventoryTable }
