'use client'

import * as React from 'react'
import { useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Eye } from 'lucide-react'

import { SmartGrid } from '@/components/atomic/organisms/SmartGrid'
import type { DataGridAction } from '@/components/atomic/organisms/DataGrid'
import type { ContractPositionGridRow } from '@/components/atomic/organisms/DataGrid/config'
import { useRestrictedMode } from '@/hooks/useRestrictedMode'

// ============================================
// Types
// ============================================

export interface ContractPositionsListTabProps {
  /** Initial search text from URL params */
  initialSearchText?: string | null
  /** Permission: Can see origin price column */
  canSeeOriginPrice: boolean
}

// ============================================
// Component
// ============================================

export function ContractPositionsListTab({
  initialSearchText,
  canSeeOriginPrice
}: ContractPositionsListTabProps): React.JSX.Element {
  const router = useRouter()
  const isRestrictedMode = useRestrictedMode()

  // Actions for each row
  const actions: DataGridAction<ContractPositionGridRow>[] = useMemo(
    () => [
      {
        icon: Eye,
        label: 'Auftrag ansehen',
        onClick: (row) => router.push(`/contracts/${row.contractId}`)
      }
    ],
    [router]
  )

  return (
    <SmartGrid
      preset='contractPositions'
      gridId='contract-positions-list'
      actions={actions}
      columnOptions={{ canSeeOriginPrice, isRestrictedMode }}
      initialFilters={initialSearchText ? { searchText: initialSearchText } : undefined}
      getRowId={(row) => `${(row as ContractPositionGridRow).contractId}-${row.id}`}
    />
  )
}
