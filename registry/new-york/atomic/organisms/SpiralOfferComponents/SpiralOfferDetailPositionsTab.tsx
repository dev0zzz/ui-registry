'use client'

import * as React from 'react'
import { useCallback, useEffect, useMemo } from 'react'

// Atomic Components
import { SmartGrid } from '@/components/atomic/organisms/SmartGrid'
import type { SmartGridEntityHeader } from '@/components/atomic/organisms/SmartGrid/types'
import type { DataGridColumn } from '@/components/atomic/organisms/DataGrid'
import { Checkbox } from '@/components/atomic/atoms/Checkbox'
import { Button } from '@/components/atomic/atoms/Button'
import { useRestrictedMode } from '@/hooks/useRestrictedMode'

// API & Types
import type { SpiralOfferPositionGridDto } from '@/api/dtos/gridDtos/spiralOfferPositionGridDto'
import type { SpiralOfferDto } from '@/api/dtos/spiralOfferDto'

// Context
import { useSpiralOfferContext } from './SpiralOfferContext'

// Utilities
import { formatPrice } from '@/utilities/format'

// ============================================
// Types
// ============================================

export interface SpiralOfferDetailPositionsTabProps {
  /** The offer to show positions for */
  offer: SpiralOfferDto
  /** Positions data - fetched by parent */
  positionsData: SpiralOfferPositionGridDto[]
  /** Permission: Can see origin price column */
  canSeeOriginPrice: boolean
  /** Entity header data for SmartGrid (shown when Hero is hidden) */
  entityHeader?: SmartGridEntityHeader
}

// ============================================
// Footer Component
// ============================================

interface SpiralOfferPositionsFooterProps {
  offer: SpiralOfferDto
  positions: SpiralOfferPositionGridDto[]
  positionCount: number
}

function SpiralOfferPositionsFooter({
  offer,
  positions,
  positionCount
}: SpiralOfferPositionsFooterProps): React.JSX.Element | null {
  // Calculate position discount sum (only valid positions without sub-positions)
  const validPositions = useMemo(() => positions.filter((p) => !p.id.includes('.')), [positions])

  const positionDiscountSum = useMemo(() => {
    return validPositions.reduce((acc, curr) => {
      return acc + (curr.aufpPreis - curr.aufpPreis2) * curr.aufpMenge
    }, 0)
  }, [validPositions])

  return (
    <>
      <div className='flex flex-col items-end rounded-b-lg px-4 py-2 bg-muted text-foreground gap-1 font-medium text-sm border-t'>
        {offer.discounts && offer.discounts.length > 0 && (
          <>
            <div className='flex justify-between w-72'>
              <p>Angebotssumme</p>
              <p className='w-24 text-right'>{formatPrice(offer.angebotWert)}</p>
            </div>
            {positionDiscountSum > 0 && (
              <div className='flex justify-between w-72'>
                <p>Positionsrabatte</p>
                <p className='w-24 text-right'>- {formatPrice(positionDiscountSum)}</p>
              </div>
            )}
            {offer.discounts.map((discount) => {
              let discountMessage: React.ReactNode
              let value: number = 0

              switch (discount.type) {
                case 'K1':
                  discountMessage = <p>Kopfrabatt ({discount.value}%)</p>
                  value = (offer.angebotWert ?? 0) * (discount.value / 100)
                  break
                case 'SK':
                  discountMessage = <p>Skonto Barverkauf ({discount.value}%)</p>
                  value = (offer.angebotWert ?? 0) * (discount.value / 100)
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
            offer.discounts && offer.discounts.length > 0 ? 'border-t border-border pt-1' : ''
          }`}
        >
          <p>Gesamtsumme {offer.currency !== 'EUR' ? `in ${offer.currency}` : ''}</p>
          <p className='w-24 text-right'>{formatPrice(offer.discountedPrice)}</p>
        </div>
      </div>

      {/* Position Count */}
      <div className='text-sm text-muted-foreground py-2 px-4'>
        Positionen Gesamt: {positionCount.toLocaleString('de-DE')}
      </div>
    </>
  )
}

// ============================================
// Component
// ============================================

export function SpiralOfferDetailPositionsTab({
  offer,
  positionsData,
  canSeeOriginPrice,
  entityHeader
}: SpiralOfferDetailPositionsTabProps): React.JSX.Element {
  const isRestrictedMode = useRestrictedMode()
  const { editMode, acceptedPositions, setAcceptedPositions, setPositions, positions } = useSpiralOfferContext()

  // Sync positions data to context when it changes
  useEffect(() => {
    if (positionsData.length > 0) {
      setPositions(positionsData)
    }
  }, [positionsData, setPositions])

  // Use positionsData directly for rendering
  const data = positionsData

  // ============================================
  // Sync accepted positions from DB
  // ============================================

  useEffect(() => {
    const acceptedPositionsDb = offer.positionStatus?.acceptedIds
    if (acceptedPositionsDb) {
      setAcceptedPositions(acceptedPositionsDb)
    }
  }, [offer.positionStatus?.acceptedIds, setAcceptedPositions])

  // ============================================
  // Computed Values
  // ============================================

  const validPositions = useMemo(() => positions.filter((p) => !p.id.includes('.')), [positions])

  const positionCount = useMemo(() => {
    if (offer.id.startsWith('AU')) return data?.length ?? 0
    return acceptedPositions?.length ?? 0
  }, [data, acceptedPositions, offer.id])

  // ============================================
  // Checkbox Handlers
  // ============================================

  const handleTogglePosition = useCallback(
    (id: string) => {
      if (acceptedPositions.includes(id)) {
        setAcceptedPositions(acceptedPositions.filter((p) => p !== id))
      } else {
        setAcceptedPositions([...acceptedPositions, id])
      }
    },
    [acceptedPositions, setAcceptedPositions]
  )

  const handleToggleAll = useCallback(() => {
    const validIds = validPositions.map((p) => p.id)
    if (acceptedPositions.length === validIds.length) {
      setAcceptedPositions([])
    } else {
      setAcceptedPositions(validIds)
    }
  }, [acceptedPositions, validPositions, setAcceptedPositions])

  const isAllSelected = acceptedPositions.length === validPositions.length && validPositions.length > 0
  const isNoneSelected = acceptedPositions.length === 0

  // ============================================
  // Checkbox Column (prepended when in edit mode)
  // ============================================

  const checkboxColumn = useMemo<DataGridColumn<SpiralOfferPositionGridDto>>(
    () => ({
      field: '_checkbox' as keyof SpiralOfferPositionGridDto,
      header: '',
      width: 50,
      pinned: 'left',
      sortable: false,
      render: (_value: unknown, row: SpiralOfferPositionGridDto) => {
        const isChildPosition = row.id.includes('.')
        const parentId = row.id.split('.')[0]
        const isChecked = acceptedPositions.includes(row.id) || acceptedPositions.includes(parentId)

        return (
          <div className='flex items-center justify-center h-full'>
            <Checkbox
              disabled={isChildPosition}
              checked={isChecked}
              onCheckedChange={() => handleTogglePosition(row.id)}
            />
          </div>
        )
      }
    }),
    [acceptedPositions, handleTogglePosition]
  )

  // Prepend columns: checkbox column only when in edit mode
  // Cast to any[] to satisfy SmartGrid's generic constraint
  const prependColumns = useMemo(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    () => (editMode ? [checkboxColumn] : []) as any[],
    [editMode, checkboxColumn]
  )

  // ============================================
  // Toolbar Content (Select All button in Edit Mode)
  // ============================================

  const toolbarContent = useMemo(() => {
    if (!editMode) return undefined

    return (
      <div className='flex items-center gap-2'>
        <Button variant='outline' size='sm' onClick={handleToggleAll}>
          {isAllSelected ? 'Alle abwählen' : isNoneSelected ? 'Alle auswählen' : 'Auswahl umkehren'}
        </Button>
        <span className='text-sm text-muted-foreground'>
          {acceptedPositions.length} von {validPositions.length} ausgewählt
        </span>
      </div>
    )
  }, [editMode, handleToggleAll, isAllSelected, isNoneSelected, acceptedPositions.length, validPositions.length])

  // ============================================
  // Render
  // ============================================

  return (
    <div className='relative flex flex-col h-full overflow-hidden'>
      <div className='flex-1 overflow-hidden'>
        <SmartGrid
          preset='offerDetailPositions'
          gridId='spiral-offer-detail-positions'
          clientData={{
            data: data ?? [],
            isLoading: false
          }}
          paginated={false}
          sortable
          columnOptions={{ canSeeOriginPrice, isRestrictedMode }}
          prependColumns={prependColumns}
          toolbarStartContent={toolbarContent}
          footerContent={
            <SpiralOfferPositionsFooter offer={offer} positions={positions} positionCount={positionCount} />
          }
          getRowId={(row) => String(row.id)}
          entityHeader={entityHeader}
        />
      </div>
    </div>
  )
}
