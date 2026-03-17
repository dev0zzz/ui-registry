'use client'

import * as React from 'react'
import { useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Eye } from 'lucide-react'

import { SmartGrid, type SmartGridEntityHeader } from '@/components/atomic/organisms/SmartGrid'
import type { OrderGridRow } from '@/components/atomic/organisms/DataGrid/config'
import type { DataGridAction } from '@/components/atomic/organisms/DataGrid/types'

// ============================================
// Types
// ============================================

export interface SupplierOrdersTabProps {
  /** Supplier ID to filter orders by */
  supplierId: string
  /** Entity header to display above the grid (replaces Hero Section) */
  entityHeader?: SmartGridEntityHeader
}

// ============================================
// Component
// ============================================

export function SupplierOrdersTab({ supplierId, entityHeader }: SupplierOrdersTabProps): React.JSX.Element {
  const router = useRouter()

  // Actions
  const actions: DataGridAction<OrderGridRow>[] = useMemo(
    () => [
      {
        icon: Eye,
        label: 'Bestellung anzeigen',
        onClick: (row) => router.push(`/orders/${row.id}`)
      }
    ],
    [router]
  )

  return <SmartGrid preset='supplierOrders' supplierId={supplierId} entityHeader={entityHeader} actions={actions} />
}
