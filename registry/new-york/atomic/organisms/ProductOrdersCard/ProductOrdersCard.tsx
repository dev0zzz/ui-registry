'use client'

import * as React from 'react'
import Link from 'next/link'
import { Clock, Info } from 'lucide-react'
import { InfoCard } from '@/components/atomic/molecules/InfoCard'
import { SpiralSpinner } from '@/components/atomic/atoms/SpiralSpinner'
import { Button } from '@/components/atomic/atoms/Button'
import { Dash } from '@/components/atomic/atoms/Dash'
import {
  TooltipRoot as Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from '@/components/atomic/atoms/Tooltip'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/atomic/atoms/Dialog'
import { OrderHistoryTable } from '@/components/atomic/organisms/OrderHistoryTable'
import { formatDate, formatDateShort } from '@/utilities/date'
import type { OrderItemGroupDto, OrderItemDto } from '@/api/dtos/orderItemDto'

// ============================================
// Types
// ============================================

export interface ProductOrdersCardProps {
  /** Product ID */
  productId: string
  /** Open orders grouped */
  openOrders?: OrderItemGroupDto[] | null
  /** Whether open orders are loading */
  isLoading?: boolean
  /** Last completed order */
  lastOrder?: OrderItemDto | null
  /** Whether last order is loading */
  isLastOrderLoading?: boolean
  /** Order history for modal */
  orderHistory?: OrderItemGroupDto[] | null
  /** Whether order history is loading */
  isLoadingHistory?: boolean
  /** Callback when history modal opens (for lazy loading) */
  onOrderHistoryModalOpen?: () => void
  /** Render cards as flex items instead of grid items */
  renderAsFlexItems?: boolean
}

// ============================================
// Constants
// ============================================

/** Fixed col-span class for all order cards - allows natural grid flow */
const CARD_COL_SPAN = 'col-span-1 sm:col-span-1 lg:col-span-2 xl:col-span-2'

// ============================================
// Component
// ============================================

/**
 * ProductOrdersCard - Displays orders (last + open) with history modal
 *
 * Features:
 * - Last order card with link to order detail
 * - Open orders cards (multiple if needed)
 * - Order history modal
 * - Compact layout with position, LT, WE info
 *
 * @example
 * ```tsx
 * <ProductOrdersCard
 *   productId="1234567"
 *   lastOrder={lastOrder}
 *   openOrders={openOrders}
 *   onOrderHistoryModalOpen={() => fetchHistory()}
 * />
 * ```
 */
export function ProductOrdersCard({
  productId: _productId,
  openOrders,
  isLoading = false,
  lastOrder,
  isLastOrderLoading = false,
  orderHistory,
  isLoadingHistory = false,
  onOrderHistoryModalOpen,
  renderAsFlexItems = false
}: ProductOrdersCardProps) {
  const [isHistoryModalOpen, setIsHistoryModalOpen] = React.useState(false)

  // Notify parent when modal opens (for lazy loading data)
  const handleOpenHistoryModal = () => {
    setIsHistoryModalOpen(true)
    onOrderHistoryModalOpen?.()
  }

  const allOpenOrders = openOrders?.flatMap((group) => group.orders) ?? []

  // Wrapper class based on render mode
  const wrapperClass = renderAsFlexItems
    ? 'flex-1 min-w-[280px]' // Flexbox: grows to fill space
    : `${CARD_COL_SPAN} h-full` // Grid: fixed col-span

  // Render order tooltip text
  const renderTooltip = React.useCallback((order: OrderItemDto): string => {
    if (order.isSplitted) return `Positionssplit am: ${formatDate(order.createdDate)}`
    return `Ursprünglich bestellt: ${order.amount}`
  }, [])

  // Spinner for last order card
  const renderLastOrderSpinner = () => (
    <div className='flex items-center justify-center h-8'>
      <SpiralSpinner size='default' />
    </div>
  )

  // Full spinner loading state
  if (isLoading && isLastOrderLoading) {
    return (
      <div className={wrapperClass}>
        <InfoCard header='Letzte' headerStyle='transparent' className='h-full'>
          {renderLastOrderSpinner()}
        </InfoCard>
      </div>
    )
  }

  // Table row cells for wide layout
  const renderTableRow = (order: OrderItemDto, options?: { showWE?: boolean; highlightShipped?: boolean }) => {
    const hasConfirmedDiff = order.confirmedAmount && order.confirmedAmount !== order.amount
    const displayAmount = order.confirmedAmount || order.amount

    return (
      <>
        <td className='pr-3 whitespace-nowrap'>
          <Link href={`/orders/${order.id}`} prefetch={false} className='text-primary hover:underline'>
            #{order.id}
          </Link>
        </td>
        <td className='pr-3 tabular-nums'>{order.position}</td>
        <td className='pr-3 whitespace-nowrap'>{formatDateShort(order.createdDate)}</td>
        <td className='pr-3'>{order.orderer || '–'}</td>
        <td className='pr-3 text-right tabular-nums whitespace-nowrap'>
          <span className='inline-flex items-center gap-1'>
            {displayAmount} <span className='text-muted-foreground'>→</span>{' '}
            <span className={options?.highlightShipped && order.shippedAmount ? 'text-success' : ''}>
              {order.shippedAmount || '–'}
            </span>
            {hasConfirmedDiff && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className='h-3 w-3 text-muted-foreground cursor-help' />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{renderTooltip(order)}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </span>
        </td>
        <td className='text-right whitespace-nowrap'>
          {order.shippingDate ? formatDateShort(order.shippingDate) : '–'}
        </td>
        {options?.showWE && (
          <td className='pl-3 text-right whitespace-nowrap'>
            {order.shippedDate ? formatDateShort(order.shippedDate) : '–'}
          </td>
        )}
      </>
    )
  }

  // Compact inline view for narrow containers
  const renderCompactOrder = (order: OrderItemDto, options?: { showWE?: boolean; highlightShipped?: boolean }) => {
    const hasConfirmedDiff = order.confirmedAmount && order.confirmedAmount !== order.amount
    const displayAmount = order.confirmedAmount || order.amount

    return (
      <>
        <span className='flex items-center gap-1 flex-wrap'>
          <Link href={`/orders/${order.id}`} prefetch={false} className='text-primary hover:underline'>
            #{order.id}
          </Link>
          <span className='text-muted-foreground'>·</span>
          <span>Pos {order.position}</span>
          <span className='text-muted-foreground'>·</span>
          <span>{formatDateShort(order.createdDate)}</span>
          {order.orderer && (
            <>
              <span className='text-muted-foreground'>·</span>
              <span>{order.orderer}</span>
            </>
          )}
          {hasConfirmedDiff && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Info className='h-3 w-3 text-muted-foreground cursor-help' />
                </TooltipTrigger>
                <TooltipContent>
                  <p>{renderTooltip(order)}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </span>
        <span className='flex items-center gap-1 flex-wrap text-muted-foreground pl-2'>
          <span className='tabular-nums'>
            {displayAmount} <span>→</span>{' '}
            <span className={options?.highlightShipped && order.shippedAmount ? 'text-success' : ''}>
              {order.shippedAmount || '–'}
            </span>
          </span>
          {order.shippingDate && (
            <>
              <span>·</span>
              <span>LT {formatDateShort(order.shippingDate)}</span>
            </>
          )}
          {options?.showWE && order.shippedDate && (
            <>
              <span>·</span>
              <span>WE {formatDateShort(order.shippedDate)}</span>
            </>
          )}
        </span>
      </>
    )
  }

  // Table header row
  const renderTableHeader = (options?: { showWE?: boolean }) => (
    <thead>
      <tr className='text-xs text-muted-foreground'>
        <th className='text-left font-normal pb-1 pr-3'>Bestellung</th>
        <th className='text-left font-normal pb-1 pr-3'>Pos</th>
        <th className='text-left font-normal pb-1 pr-3'>Datum</th>
        <th className='text-left font-normal pb-1 pr-3'>Besteller</th>
        <th className='text-right font-normal pb-1 pr-3'>Menge</th>
        <th className='text-right font-normal pb-1'>LT</th>
        {options?.showWE && <th className='text-right font-normal pb-1 pl-3'>WE</th>}
      </tr>
    </thead>
  )

  return (
    <>
      {/* Last Order */}
      <div className={wrapperClass}>
        <InfoCard
          header='Letzte'
          headerStyle='transparent'
          className='h-full'
          headerAction={
            <Button variant='ghost' size='icon' className='h-5 w-5' onClick={handleOpenHistoryModal}>
              <Clock className='h-3 w-3 text-primary' />
            </Button>
          }
        >
          {isLastOrderLoading ? (
            renderLastOrderSpinner()
          ) : lastOrder ? (
            <div className='@container text-xs'>
              {/* Wide: table with headers */}
              <div className='hidden @[560px]:block'>
                <table className='w-full'>
                  {renderTableHeader({ showWE: true })}
                  <tbody>
                    <tr>
                      {renderTableRow(lastOrder, { showWE: true, highlightShipped: true })}
                    </tr>
                  </tbody>
                </table>
              </div>
              {/* Narrow: compact inline */}
              <div className='@[560px]:hidden'>
                {renderCompactOrder(lastOrder, { showWE: true, highlightShipped: true })}
              </div>
            </div>
          ) : (
            <Dash />
          )}
        </InfoCard>
      </div>

      {/* Open Orders */}
      {allOpenOrders.length > 0 && (
        <div className={wrapperClass}>
          <InfoCard
            header={`Offen (${allOpenOrders.length})`}
            headerStyle='transparent'
            className='h-full'
            scrollHeight='max-h-64'
            headerAction={
              <Button variant='ghost' size='icon' className='h-5 w-5' onClick={handleOpenHistoryModal}>
                <Clock className='h-3 w-3 text-primary' />
              </Button>
            }
          >
            <div className='@container text-xs'>
              {/* Wide: table with headers */}
              <div className='hidden @[560px]:block'>
                <table className='w-full'>
                  {renderTableHeader()}
                  <tbody>
                    {allOpenOrders.map((order) => (
                      <tr key={`${order.id}-${order.position}`} className='border-b border-border last:border-0'>
                        {renderTableRow(order)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {/* Narrow: compact inline */}
              <div className='flex flex-col @[560px]:hidden'>
                {allOpenOrders.map((order) => (
                  <div key={`${order.id}-${order.position}`} className='border-b border-border last:border-0 py-1'>
                    {renderCompactOrder(order)}
                  </div>
                ))}
              </div>
            </div>
          </InfoCard>
        </div>
      )}

      {/* History Modal */}
      <Dialog open={isHistoryModalOpen} onOpenChange={setIsHistoryModalOpen}>
        <DialogContent className='max-w-3xl max-h-[80vh] overflow-y-auto'>
          <DialogHeader>
            <DialogTitle>Bestellverlauf</DialogTitle>
          </DialogHeader>
          <OrderHistoryTable data={orderHistory ?? undefined} isLoading={isLoadingHistory} />
        </DialogContent>
      </Dialog>
    </>
  )
}

ProductOrdersCard.displayName = 'ProductOrdersCard'
