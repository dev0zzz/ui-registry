'use client'

import * as React from 'react'
import { useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Eye } from 'lucide-react'

import { SmartGrid, type SmartGridEntityHeader } from '@/components/atomic/organisms/SmartGrid'
import type { SpiralOfferPositionGridRow } from '@/components/atomic/organisms/DataGrid/config'
import type { DataGridAction } from '@/components/atomic/organisms/DataGrid/types'

// ============================================
// Types
// ============================================

export interface SupplierOfferPositionsTabProps {
  /** Supplier ID to filter offer positions by */
  supplierId: string
  /** Entity header to display above the grid (replaces Hero Section) */
  entityHeader?: SmartGridEntityHeader
}

// ============================================
// Component
// ============================================

export function SupplierOfferPositionsTab({
  supplierId,
  entityHeader
}: SupplierOfferPositionsTabProps): React.JSX.Element {
  const router = useRouter()

  // Actions
  const actions: DataGridAction<SpiralOfferPositionGridRow>[] = useMemo(
    () => [
      {
        icon: Eye,
        label: 'Angebot anzeigen',
        onClick: (row) => router.push(`/spiralOffers/${row.aufkNr}`)
      }
    ],
    [router]
  )

  return (
    <SmartGrid
      preset='supplierOfferPositions'
      supplierId={supplierId}
      entityHeader={entityHeader}
      actions={actions}
    />
  )
}
