'use client'

import { Fragment, useCallback } from 'react'
import Link from 'next/link'
import { Info, ArrowRight } from 'lucide-react'

// Atomic Components
import { Spinner } from '@/components/atomic/atoms/Spinner'
import { Dash } from '@/components/atomic/atoms/Dash'
import { ScrollArea } from '@/components/atomic/atoms/ScrollArea'
import { Tooltip } from '@/components/atomic/atoms/Tooltip'

// Types
import { formatDate } from '@/utilities/date'
import type { OrderItemDto, OrderItemGroupDto } from '@/api/dtos/orderItemDto'

// ============================================
// Types
// ============================================

export interface OrderHistoryTableProps {
  /** Order history data */
  data?: OrderItemGroupDto[]
  /** Loading state */
  isLoading?: boolean
  /** Additional class name */
  className?: string
}

// ============================================
// Component
// ============================================

function OrderHistoryTable({ data, isLoading, className }: OrderHistoryTableProps) {
  const renderTooltip = useCallback((order: OrderItemDto): string => {
    if (order.isSplitted) return `Positionssplit am: ${formatDate(order.createdDate)}`
    return `Ursprünglich bestellt: ${order.amount}`
  }, [])

  if (isLoading) {
    return (
      <div className='flex items-center justify-center py-8'>
        <Spinner size='lg' />
      </div>
    )
  }

  if (!data || data.length === 0) {
    return <p className='text-muted-foreground text-sm'>Keine Bestellungen vorhanden</p>
  }

  return (
    <div className={className}>
      <ScrollArea className='max-h-[60vh]'>
        <table className='w-full text-sm'>
          <thead className='sticky top-0 bg-background z-10 border-b'>
            <tr>
              <th className='py-2 px-2 text-center'>Bestell-Nr.</th>
              <th className='py-2 px-2 text-center'>Pos.</th>
              <th className='py-2 px-2 text-center'>Bestellt am</th>
              <th className='py-2 px-2 text-center'>Besteller</th>
              <th className='py-2 px-2 text-center'>Bestellt</th>
              <th className='py-2 px-2 text-center'>Geliefert</th>
              <th className='py-2 px-2 text-center'>Liefertermin</th>
            </tr>
          </thead>
          <tbody>
            {data.map((orderGroup) => (
              <Fragment key={orderGroup.title}>
                {/* Group Header (only if multiple groups) */}
                {data.length > 1 && (
                  <tr className='bg-muted/50'>
                    <td colSpan={7} className='py-2 px-2'>
                      <Link
                        href={`/info/supplier/${orderGroup.companyId}`}
                        prefetch={false}
                        className='font-semibold text-primary hover:underline'
                      >
                        {orderGroup.companyId} - {orderGroup.title}
                      </Link>
                    </td>
                  </tr>
                )}

                {/* Order Rows */}
                {orderGroup.orders.map((order, index) => {
                  const hasConfirmedDiff = order.confirmedAmount && order.confirmedAmount !== order.amount

                  return (
                    <tr key={`${order.id}-${order.position}-${index}`} className='border-b'>
                      <td className='py-2 px-2 text-center'>
                        <Link
                          href={`/orders/${order.id}`}
                          prefetch={false}
                          className='text-primary hover:underline inline-flex items-center gap-1'
                        >
                          {order.id}
                          <ArrowRight className='h-3 w-3' />
                        </Link>
                      </td>
                      <td className='py-2 px-2 text-center'>{order.position}</td>
                      <td className='py-2 px-2 text-center'>{formatDate(order.createdDate)}</td>
                      <td className='py-2 px-2 text-center truncate max-w-[120px]' title={order.orderer}>
                        {order.orderer}
                      </td>
                      <td className='py-2 px-2 text-center'>
                        {hasConfirmedDiff ? (
                          <div className='inline-flex items-center gap-1'>
                            <span>{order.confirmedAmount}</span>
                            <Tooltip content={renderTooltip(order)}>
                              <Info className='h-3 w-3 text-primary cursor-help' />
                            </Tooltip>
                          </div>
                        ) : (
                          order.amount
                        )}
                      </td>
                      <td className='py-2 px-2 text-center'>{order.shippedAmount ? order.shippedAmount : <Dash />}</td>
                      <td className='py-2 px-2 text-center'>{formatDate(order.shippedDate)}</td>
                    </tr>
                  )
                })}
              </Fragment>
            ))}
          </tbody>
        </table>
      </ScrollArea>
    </div>
  )
}

OrderHistoryTable.displayName = 'OrderHistoryTable'

export { OrderHistoryTable }
