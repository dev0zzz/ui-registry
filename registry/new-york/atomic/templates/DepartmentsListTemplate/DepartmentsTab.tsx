'use client'

import * as React from 'react'
import { useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Eye } from 'lucide-react'

import { SmartGrid } from '@/components/atomic/organisms/SmartGrid'
import type { DepartmentGridRow } from '@/components/atomic/organisms/DataGrid/config'
import type { DataGridAction } from '@/components/atomic/organisms/DataGrid/types'

// ============================================
// Types
// ============================================

export interface DepartmentsTabProps {
  /** Initial search text from URL params */
  initialSearchText?: string | null
}

// ============================================
// Component
// ============================================

export function DepartmentsTab({ initialSearchText }: DepartmentsTabProps): React.JSX.Element {
  const router = useRouter()

  // Actions
  const actions: DataGridAction<DepartmentGridRow>[] = useMemo(
    () => [
      {
        icon: Eye,
        label: 'Details anzeigen',
        onClick: (row) => router.push(`/departments/${row.id}`)
      }
    ],
    [router]
  )

  return (
    <SmartGrid
      preset='departments'
      gridId='departments-list'
      actions={actions}
      urlSync
      initialFilters={initialSearchText ? { searchText: initialSearchText } : undefined}
    />
  )
}
