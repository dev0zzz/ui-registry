'use client'

import * as React from 'react'

// Atomic Components
import { Spinner } from '@/components/atomic/atoms/Spinner'
import { StatPivotTable, customerKpiColumns } from '@/components/atomic/organisms/StatPivotTable'
import { DeliveryAddressesCard } from '@/components/atomic/molecules/DeliveryAddressesCard'
import {
  CustomerNotesCardWithData,
  type CustomerNoteData
} from '@/components/atomic/organisms/CustomerNotesCardWithData'
import type { CustomerSegmentation } from '@/components/atomic/molecules/CustomerSegmentationCard'
import { CustomerSegmentationCardWithData } from '@/components/atomic/organisms/CustomerSegmentationCardWithData'

// Types
import type { YearlyProductSellStatistic } from '@/api/dtos/yearyProductSellStatistic'
import type { DeliveryAddressDto } from '@/api/dtos/deliveryAddressDto'

// ============================================
// Types
// ============================================

export interface CustomerInfoContentProps {
  /** Customer ID */
  customerId: string
  /** Entity header for card-style layout (like SmartGrid) */
  entityHeader?: React.ReactNode
  // === Data (passed from page - presentational pattern) ===
  /** Sell statistics data */
  statistics?: YearlyProductSellStatistic[]
  /** Whether statistics are loading */
  isLoadingStatistics?: boolean
  /** Customer note data */
  noteData?: CustomerNoteData | null
  /** Whether note is loading */
  isLoadingNote?: boolean
  /** Callback to invalidate note cache */
  onNoteUpdate?: () => void
  /** Customer segmentation data */
  segmentation?: CustomerSegmentation | null
  /** Whether segmentation is loading */
  isLoadingSegmentation?: boolean
  /** Callback to invalidate segmentation cache */
  onSegmentationUpdate?: () => void
  /** Delivery addresses */
  deliveryAddresses?: DeliveryAddressDto[]
  /** Whether delivery addresses are loading */
  isLoadingDeliveryAddresses?: boolean
}

// ============================================
// Component
// ============================================

/**
 * CustomerInfoContent - Info tab content for CustomerDetail page
 *
 * Pure presentational component - all data is passed via props from the page.
 *
 * Displays:
 * - Verkaufsstatistik (StatPivotTable) with customer KPI columns
 * - Info cards grid: DeliveryAddresses, CustomerNotes, CustomerSegmentation
 */
export function CustomerInfoContent({
  customerId,
  entityHeader,
  // Data props (from page)
  statistics,
  isLoadingStatistics = false,
  noteData,
  isLoadingNote = false,
  onNoteUpdate,
  segmentation,
  isLoadingSegmentation = false,
  onSegmentationUpdate,
  deliveryAddresses,
  isLoadingDeliveryAddresses = false
}: CustomerInfoContentProps): React.JSX.Element {
  return (
    <div className='h-full flex flex-col rounded-lg border bg-card overflow-hidden'>
      {/* Entity Header (optional) - direkt am Anfang der Card */}
      {entityHeader}

      {/* Content */}
      <div className='flex-1 flex flex-col gap-3 overflow-y-auto scrollbar-hide p-3 bg-muted/30'>
        {/* StatPivotTable - Hauptfokus (oben) */}
        <div className='flex-shrink-0'>
          {isLoadingStatistics ? (
            <div className='flex items-center justify-center min-h-72'>
              <Spinner size='lg' />
            </div>
          ) : (
            <StatPivotTable<YearlyProductSellStatistic>
              data={statistics ?? undefined}
              kpiColumns={customerKpiColumns}
              entityType='customer'
              entityId={customerId}
            />
          )}
        </div>

        {/* Info-Cards Row - fills remaining space */}
        <div className='flex-1 min-h-0'>
          <div className='flex flex-wrap gap-3 items-stretch h-full'>
            <DeliveryAddressesCard
              addresses={deliveryAddresses ?? undefined}
              isLoading={isLoadingDeliveryAddresses}
              className='flex-1 min-w-[280px]'
            />
            <CustomerNotesCardWithData
              customerId={customerId}
              noteData={noteData}
              isLoading={isLoadingNote}
              onUpdate={onNoteUpdate}
              className='flex-1 min-w-[280px]'
            />
            <CustomerSegmentationCardWithData
              customerId={customerId}
              segmentation={segmentation}
              isLoading={isLoadingSegmentation}
              onUpdate={onSegmentationUpdate}
              className='flex-1 min-w-[280px]'
            />
          </div>
        </div>
      </div>
    </div>
  )
}

CustomerInfoContent.displayName = 'CustomerInfoContent'
