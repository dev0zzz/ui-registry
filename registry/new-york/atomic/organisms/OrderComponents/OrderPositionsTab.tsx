'use client'

import * as React from 'react'
import { useMemo } from 'react'

// API & Types
import type { OrderPositionGridDto } from '@/api/dtos/gridDtos/orderPositionGridDto'

// Atomic Components
import { SmartGrid } from '@/components/atomic/organisms/SmartGrid'
import type { SmartGridEntityHeader } from '@/components/atomic/organisms/SmartGrid/types'

// Utilities
import { formatPrice } from '@/utilities/format'

// ============================================
// Types
// ============================================

export interface OrderPositionsTabProps {
  /** Order ID for grid key */
  orderId: string
  /** Positions data from parent */
  positions: OrderPositionGridDto[]
  /** Loading state */
  isLoading: boolean
  /** Error state */
  error: Error | null
  /** Entity header data for SmartGrid (shown when Hero is hidden) */
  entityHeader?: SmartGridEntityHeader
}

// ============================================
// Component
// ============================================

export function OrderPositionsTab({
  orderId,
  positions,
  isLoading,
  error: _error,
  entityHeader
}: OrderPositionsTabProps): React.JSX.Element {
  // Calculate total price
  const totalPrice = useMemo(() => {
    return positions?.reduce((acc, curr) => acc + (curr.total ?? 0), 0) ?? 0
  }, [positions])

  // Footer with total
  const footerContent = useMemo(() => {
    if (!positions?.length) return null

    return (
      <div className='flex flex-col gap-1'>
        <div className='flex flex-col items-end font-workSans rounded-b-lg justify-between px-4 py-2 bg-muted text-foreground font-medium border-t'>
          <div className='flex justify-between w-72 font-semibold'>
            <p>Gesamtsumme</p>
            <p className='w-24 text-right'>{formatPrice(totalPrice)}</p>
          </div>
        </div>
        {/* Position count */}
        <div className='text-sm text-foreground px-4 py-2'>
          Positionen Gesamt: {(positions?.length ?? 0).toLocaleString('de-DE')}
        </div>
      </div>
    )
  }, [positions, totalPrice])

  return (
    <div className='flex flex-col h-full overflow-hidden'>
      <div className='flex-1 min-h-0'>
        <SmartGrid
          key={`order-positions-${orderId}`}
          preset='orderPositions'
          clientData={{ data: positions ?? [], isLoading }}
          paginated={false}
          footerContent={footerContent}
          sortable
          gridId={`order-positions-${orderId}`}
          emptyMessage='Keine Positionen vorhanden'
          entityHeader={entityHeader}
        />
      </div>
    </div>
  )
}
