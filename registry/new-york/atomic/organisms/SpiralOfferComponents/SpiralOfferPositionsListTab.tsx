'use client'

import * as React from 'react'
import { useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Eye } from 'lucide-react'

import { SmartGrid } from '@/components/atomic/organisms/SmartGrid'
import type { DataGridAction } from '@/components/atomic/organisms/DataGrid'
import type { SpiralOfferPositionGridRow } from '@/components/atomic/organisms/DataGrid/config'
import { useRestrictedMode } from '@/hooks/useRestrictedMode'

// ============================================
// Types
// ============================================

export interface SpiralOfferPositionsListTabProps {
  /** Initial search text from URL params */
  initialSearchText?: string | null
  /** Permission: Can see origin price column */
  canSeeOriginPrice: boolean
}

// ============================================
// Component
// ============================================

export function SpiralOfferPositionsListTab({
  initialSearchText,
  canSeeOriginPrice
}: SpiralOfferPositionsListTabProps): React.JSX.Element {
  const router = useRouter()
  const isRestrictedMode = useRestrictedMode()

  // Actions for each row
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
      preset='offerPositions'
      gridId='spiral-offer-positions-list'
      actions={actions}
      columnOptions={{ canSeeOriginPrice, isRestrictedMode }}
      initialFilters={initialSearchText ? { searchText: initialSearchText } : undefined}
      getRowId={(row) => `${(row as SpiralOfferPositionGridRow).aufkNr}-${row.id}`}
    />
  )
}
