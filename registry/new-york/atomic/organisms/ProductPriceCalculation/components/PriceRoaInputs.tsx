'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { InfoCard } from '@/components/atomic/molecules/InfoCard'
import { Input } from '@/components/atomic/atoms/Input'
import { getRoaColor as getRoaColorVariant } from '@/utilities/roaHelpers'
import { TurboProvisionBadge } from '@/components/atomic/atoms/TurboProvisionBadge'
import { TophitProvisionBadge } from '@/components/atomic/atoms/TophitProvisionBadge'

// ============================================
// Types
// ============================================

export interface PriceRoaInputsProps {
  /** Current price value (German format, e.g., "24,50") */
  priceValue: string
  /** Current ROA value (e.g., "28.5") */
  roaValue: string
  /** Handler for price changes */
  onPriceChange: (value: string) => void
  /** Handler for ROA changes */
  onRoaChange: (value: string) => void
  /** Whether the article is in the TopHit catalog (shows Tophit provision badge) */
  isTopHit?: boolean
}

// ============================================
// Helper Functions
// ============================================

const roaTextClasses: Record<string, string> = {
  default: '',
  primary: 'text-primary',
  success: 'text-success',
  warning: 'text-warning',
  destructive: 'text-destructive'
}

// ============================================
// Component
// ============================================

/**
 * PriceRoaInputs - Combined editable Price and ROA card
 *
 * Single card with two linked inputs where changing one recalculates the other.
 * ROA text has dynamic color based on margin value.
 *
 * @example
 * ```tsx
 * <PriceRoaInputs
 *   priceValue={price}
 *   roaValue={roa}
 *   onPriceChange={handlePriceChange}
 *   onRoaChange={handleRoaChange}
 * />
 * ```
 */
export function PriceRoaInputs({
  priceValue,
  roaValue,
  onPriceChange,
  onRoaChange,
  isTopHit = false
}: PriceRoaInputsProps) {
  const roaNum = parseFloat(roaValue) || 0
  const roaColor = getRoaColorVariant(roaNum)
  const roaTextClass = roaTextClasses[roaColor] || ''

  return (
    <div className='h-full'>
      <InfoCard
        header='Kalkulation'
        headerStyle='transparent'
        footer={
          <div className='flex items-center gap-1'>
            <TurboProvisionBadge roa={roaNum} size='xs' />
            {isTopHit && <TophitProvisionBadge roa={roaNum} size='xs' />}
          </div>
        }
        className='h-full'
      >
        <div className='flex justify-between'>
          {/* Preis */}
          <div className='flex-1 flex flex-col'>
            <div className='flex items-center gap-1'>
              <Input
                type='text'
                aria-label='Preis'
                placeholder='–'
                value={priceValue}
                onChange={(e) => onPriceChange(e.target.value)}
                variant='ghost-editable'
                className='w-20 text-data-lg md:text-base'
              />
              <span className='text-data-lg'>€</span>
            </div>
            <span className='text-xs text-muted-foreground'>Preis</span>
          </div>

          {/* ROA */}
          <div className='flex-1 flex flex-col'>
            <div className='flex items-center gap-1'>
              <Input
                type='text'
                aria-label='ROA'
                placeholder='–'
                value={roaValue}
                onChange={(e) => onRoaChange(e.target.value)}
                variant='ghost-editable'
                className={cn('w-20 text-data-lg md:text-base', roaTextClass)}
              />
              <span className={cn('text-data-lg', roaTextClass)}>%</span>
            </div>
            <span className='text-xs text-muted-foreground'>ROA</span>
          </div>
        </div>
      </InfoCard>
    </div>
  )
}

PriceRoaInputs.displayName = 'PriceRoaInputs'
