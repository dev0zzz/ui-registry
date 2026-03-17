'use client'

import * as React from 'react'
import { useMemo } from 'react'

// API & Types
import type { SpiralOfferDto } from '@/api/dtos/spiralOfferDto'
import type { SpiralOfferPositionGridDto } from '@/api/dtos/gridDtos/spiralOfferPositionGridDto'

// Atomic Components
import { SmartGrid } from '@/components/atomic/organisms/SmartGrid'
import type { SmartGridEntityHeader } from '@/components/atomic/organisms/SmartGrid/types'
import { useRestrictedMode } from '@/hooks/useRestrictedMode'

// Utilities
import { formatPrice } from '@/utilities/format'

// ============================================
// Types
// ============================================

export interface ContractDetailPositionsTabProps {
  /** Contract data for footer calculations */
  contract: SpiralOfferDto
  /** Positions data from parent */
  positions: SpiralOfferPositionGridDto[]
  /** Loading state */
  isLoading: boolean
  /** Error state */
  error: Error | null
  /** Whether user can see origin/cost prices (permission-based) */
  canSeeOriginPrice: boolean
  /** Entity header data for SmartGrid (shown when Hero is hidden) */
  entityHeader?: SmartGridEntityHeader
}

// ============================================
// Footer Component
// ============================================

interface ContractPositionsFooterProps {
  contract: SpiralOfferDto
  positions: SpiralOfferPositionGridDto[]
}

function ContractPositionsFooter({ contract, positions }: ContractPositionsFooterProps): React.JSX.Element | null {
  // Calculate position discount sum
  const positionDiscountSum = useMemo(() => {
    return (
      positions?.reduce((acc, curr) => {
        return acc + (curr.aufpPreis - curr.aufpPreis2) * curr.aufpMenge
      }, 0) ?? 0
    )
  }, [positions])

  if (!contract || !positions?.length) return null

  return (
    <>
      <div className='flex flex-col items-end font-workSans rounded-b-lg justify-between px-4 py-2 bg-muted text-foreground gap-1 font-medium border-t'>
        {contract.discounts.length > 0 && (
          <>
            <div className='flex justify-between w-72'>
              <p>Auftragssumme</p>
              <p className='w-24 text-right'>{formatPrice(contract.angebotWert)}</p>
            </div>
            {positionDiscountSum > 0 && (
              <div className='flex justify-between w-72'>
                <p>Positionsrabatte</p>
                <p className='w-24 text-right'>- {formatPrice(positionDiscountSum)}</p>
              </div>
            )}
            {contract.discounts.map((discount) => {
              let discountMessage: React.ReactNode
              let value: number | undefined

              switch (discount.type) {
                case 'K1':
                  discountMessage = <p>Kopfrabatt ({discount.value}%)</p>
                  value = (contract.angebotWert ?? 0) * (discount.value / 100)
                  break
                case 'SK':
                  discountMessage = <p>Skonto Barverkauf ({discount.value}%)</p>
                  value = (contract.angebotWert ?? 0) * (discount.value / 100)
                  break
                case 'K3':
                  discountMessage = <p>Wertrabatt</p>
                  value = discount.value
                  break
                default:
                  discountMessage = null
              }

              if (!discountMessage) return null

              return (
                <div key={discount.type} className='flex justify-between w-72'>
                  {discountMessage}
                  <p className='w-24 text-right'>- {formatPrice(value)}</p>
                </div>
              )
            })}
          </>
        )}
        <div
          className={`flex justify-between w-72 font-semibold ${
            contract.discounts.length > 0 ? 'border-t border-border pt-1' : ''
          }`}
        >
          <p>Gesamtsumme</p>
          <p className='w-24 text-right'>{formatPrice(contract.discountedPrice)}</p>
        </div>
      </div>

      {/* Position count */}
      <div className='text-sm text-foreground px-4 py-2'>
        Positionen Gesamt: {(positions?.length ?? 0).toLocaleString('de-DE')}
      </div>
    </>
  )
}

// ============================================
// Component
// ============================================

export function ContractDetailPositionsTab({
  contract,
  positions,
  isLoading,
  canSeeOriginPrice,
  entityHeader
}: ContractDetailPositionsTabProps): React.JSX.Element {
  const isRestrictedMode = useRestrictedMode()

  return (
    <div className='flex flex-col h-full overflow-hidden'>
      <div className='flex-1 min-h-0'>
        <SmartGrid
          preset='offerDetailPositions'
          gridId={`contract-positions-${contract.id}`}
          clientData={{
            data: positions ?? [],
            isLoading
          }}
          paginated={false}
          sortable
          columnOptions={{ canSeeOriginPrice, isRestrictedMode }}
          footerContent={<ContractPositionsFooter contract={contract} positions={positions} />}
          getRowId={(row) => String(row.id)}
          entityHeader={entityHeader}
        />
      </div>
    </div>
  )
}
