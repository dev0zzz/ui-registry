'use client'

import * as React from 'react'
import { useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Eye } from 'lucide-react'

import { SmartGrid } from '@/components/atomic/organisms/SmartGrid'
import type { ContractGridRow } from '@/components/atomic/organisms/DataGrid/config'
import type { DataGridAction } from '@/components/atomic/organisms/DataGrid/types'
import { useRestrictedMode } from '@/hooks/useRestrictedMode'

// ============================================
// Types
// ============================================

export interface ContractsTabProps {
  /** Initial search text from URL params */
  initialSearchText?: string | null
  /** Permission: Can see origin price column */
  canSeeOriginPrice: boolean
}

// ============================================
// Component
// ============================================

export function ContractsTab({ initialSearchText, canSeeOriginPrice }: ContractsTabProps): React.JSX.Element {
  const router = useRouter()
  const isRestrictedMode = useRestrictedMode()

  // Actions
  const actions: DataGridAction<ContractGridRow>[] = useMemo(
    () => [
      {
        icon: Eye,
        label: 'Auftrag ansehen',
        onClick: (row) => router.push(`/contracts/${row.id}`)
      }
    ],
    [router]
  )

  return (
    <SmartGrid
      preset='contracts'
      gridId='contracts-list'
      actions={actions}
      columnOptions={{ canSeeOriginPrice, isRestrictedMode }}
      urlSync
      initialFilters={initialSearchText ? { searchText: initialSearchText } : undefined}
    />
  )
}
