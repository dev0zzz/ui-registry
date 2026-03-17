'use client'

import Link from 'next/link'
import { InfoCard } from '@/components/atomic/molecules/InfoCard'
import { SpiralSpinner } from '@/components/atomic/atoms/SpiralSpinner'
import type { SetItemGridDto } from '@/api/dtos/gridDtos/setItemGridDto'

// ============================================
// Types
// ============================================

export interface ProductSetBacklogCardProps {
  /** Set items with backlogs (neededStockDifference > 0) */
  backlogs?: SetItemGridDto[]
  /** Whether data is loading */
  isLoading?: boolean
  /** Render as flex item instead of grid item */
  renderAsFlexItems?: boolean
}

// ============================================
// Component
// ============================================

/**
 * ProductSetBacklogCard - Displays set item backlogs in a warning card
 *
 * Shows set items where neededStockDifference > 0, providing quick visibility
 * of backlogs without switching to the Satzbestandteile tab.
 *
 * @example
 * ```tsx
 * <ProductSetBacklogCard
 *   backlogs={setBacklogs}
 *   isLoading={false}
 *   renderAsFlexItems
 * />
 * ```
 */
export function ProductSetBacklogCard({
  backlogs,
  isLoading = false,
  renderAsFlexItems = false
}: ProductSetBacklogCardProps) {
  const count = backlogs?.length ?? 0

  const wrapperClass = renderAsFlexItems ? 'flex-1 min-w-[280px]' : 'col-span-1 sm:col-span-1 lg:col-span-2 xl:col-span-2 h-full'

  if (isLoading) {
    return (
      <div className={wrapperClass}>
        <InfoCard header='Rückstände' color='warning' headerStyle='transparent' className='h-full'>
          <div className='flex items-center justify-center h-8'>
            <SpiralSpinner size='default' />
          </div>
        </InfoCard>
      </div>
    )
  }

  if (!backlogs || count === 0) return null

  return (
    <div className={wrapperClass}>
      <InfoCard
        header={`Rückstände (${count})`}
        color='warning'
        headerStyle='transparent'
        className='h-full'
        scrollHeight='max-h-48'
      >
        <div className='text-xs'>
          <table className='w-full'>
            <thead>
              <tr className='text-xs text-muted-foreground'>
                <th className='text-left font-normal pb-1 pr-3'>Artikel-Nr.</th>
                <th className='text-left font-normal pb-1 pr-3'>Bezeichnung</th>
                <th className='text-right font-normal pb-1'>Rückstand</th>
              </tr>
            </thead>
            <tbody>
              {backlogs.map((item) => (
                <tr key={item.id} className='border-b border-border last:border-0'>
                  <td className='pr-3 py-1 whitespace-nowrap'>
                    <Link href={`/info/product/${item.id}`} prefetch={false} className='text-primary hover:underline'>
                      {item.id}
                    </Link>
                  </td>
                  <td className='pr-3 py-1 truncate max-w-[200px]'>{item.name}</td>
                  <td className='py-1 text-right whitespace-nowrap'>
                    <Link
                      href={`/backlogs?activeTab=positionen&f_artNr=${item.id}`}
                      className='text-warning hover:underline font-medium'
                    >
                      {item.neededStockDifference}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </InfoCard>
    </div>
  )
}

ProductSetBacklogCard.displayName = 'ProductSetBacklogCard'
