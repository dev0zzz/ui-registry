'use client'

import * as React from 'react'
import { useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Eye } from 'lucide-react'

import { SmartGrid } from '@/components/atomic/organisms/SmartGrid'
import type { OrderGridRow } from '@/components/atomic/organisms/DataGrid/config'
import type { DataGridAction } from '@/components/atomic/organisms/DataGrid/types'

// ============================================
// Types
// ============================================

export interface OrdersTabProps {
  /** Initial search text from URL params */
  initialSearchText?: string | null
}

// ============================================
// Component
// ============================================

export function OrdersTab({ initialSearchText }: OrdersTabProps): React.JSX.Element {
  const router = useRouter()

  // Actions
  const actions: DataGridAction<OrderGridRow>[] = useMemo(
    () => [
      {
        icon: Eye,
        label: 'Bestellung ansehen',
        onClick: (row) => router.push(`/orders/${row.id}`)
      }
    ],
    [router]
  )

  return (
    <SmartGrid
      preset='orders'
      gridId='orders-list'
      actions={actions}
      urlSync
      initialFilters={initialSearchText ? { searchText: initialSearchText } : undefined}
    />
  )
}
