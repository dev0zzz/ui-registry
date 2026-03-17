'use client'

import * as React from 'react'

// Atomic Components
import { Spinner } from '@/components/atomic/atoms/Spinner'
import { StatPivotTable, supplierKpiColumns } from '@/components/atomic/organisms/StatPivotTable'
import { SupplierContactsCard } from '@/components/atomic/molecules/SupplierContactsCard'
import { SupplierNotesCard } from '@/components/atomic/molecules/SupplierNotesCard'
import { SupplierProcurementCard } from '@/components/atomic/molecules/SupplierProcurementCard'

// Services & Hooks
import { useRequest } from '@/hooks/requests/useRequest'
import { supplierService } from '@/api/services/supplier.service'
import { QUERY_KEYS } from '@/models/queryKeyTypes'

// Types
import type { YearlySupplierSellStatisticDto } from '@/api/dtos/YearlySupplierSellStati'
import type { SupplierContactDto } from '@/api/dtos/supplierContactDto'
import type { SupplierMetaDto } from '@/api/dtos/supplierMetaDto'

// ============================================
// Types
// ============================================

export interface SupplierInfoContentProps {
  /** Supplier ID */
  supplierId: string
  /** Supplier note (from main DTO) */
  supplierNote?: string | null
  /** Entity header for card-style layout (like SmartGrid) */
  entityHeader?: React.ReactNode
  /** Supplier meta data (procurement days, etc.) */
  meta?: SupplierMetaDto | null
  /** Loading state for meta data */
  isMetaLoading?: boolean
  /** Whether procurement card is editable */
  canEditProcurement?: boolean
  /** Callback to update procurement days */
  onProcurementDaysUpdate?: (days: number) => Promise<void>
}

// ============================================
// Component
// ============================================

/**
 * SupplierInfoContent - Info tab content for SupplierDetail page
 *
 * Displays:
 * - Einkaufsstatistik (StatPivotTable) with supplier KPI columns
 * - Info cards grid: SupplierContacts, SupplierNotes
 */
export function SupplierInfoContent({
  supplierId,
  supplierNote,
  entityHeader,
  meta,
  isMetaLoading = false,
  canEditProcurement = false,
  onProcurementDaysUpdate
}: SupplierInfoContentProps): React.JSX.Element {
  // Fetch purchase statistics
  const { data: statistics, isLoading: isLoadingStatistics } = useRequest<YearlySupplierSellStatisticDto[]>(
    supplierService.getPurchaseStatistics,
    QUERY_KEYS.SUPPLIERS.PURCHASE_STATISTICS,
    supplierId
  )

  // Fetch supplier contacts
  const { data: contacts, isLoading: isLoadingContacts } = useRequest<SupplierContactDto[]>(
    supplierService.getContacts,
    QUERY_KEYS.SUPPLIERS.CONTACTS,
    supplierId,
    true
  )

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
            <StatPivotTable<YearlySupplierSellStatisticDto>
              data={statistics ?? undefined}
              kpiColumns={supplierKpiColumns}
              entityType='supplier'
              entityId={supplierId}
            />
          )}
        </div>

        {/* Info-Cards Row - fills remaining space */}
        <div className='flex-1 min-h-0'>
          <div className='flex flex-wrap gap-3 items-stretch h-full'>
            <SupplierContactsCard contacts={contacts} isLoading={isLoadingContacts} className='flex-1 min-w-[280px]' />
            <SupplierProcurementCard
              procurementDays={meta?.procurementDays}
              lastUpdatedBy={meta?.lastUpdatedBy}
              lastUpdatedAt={meta?.lastUpdatedAt}
              isLoading={isMetaLoading}
              editable={canEditProcurement}
              onSave={onProcurementDaysUpdate}
              className='flex-1 min-w-[280px]'
            />
            <SupplierNotesCard note={supplierNote} className='flex-1 min-w-[280px]' />
          </div>
        </div>
      </div>
    </div>
  )
}

SupplierInfoContent.displayName = 'SupplierInfoContent'
