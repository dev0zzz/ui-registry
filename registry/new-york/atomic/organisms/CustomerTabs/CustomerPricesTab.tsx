'use client'

import * as React from 'react'
import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Eye } from 'lucide-react'

import { SmartGrid, type SmartGridEntityHeader } from '@/components/atomic/organisms/SmartGrid'
import type { DataGridAction } from '@/components/atomic/organisms/DataGrid'
import type {
  CustomerPriceGridRow,
  CustomerDiscountGridRow
} from '@/components/atomic/organisms/DataGrid/config/products'
import { Tabs, TabsList, TabsTrigger } from '@/components/atomic/atoms/Tabs'

// ============================================
// Types
// ============================================

type ViewMode = 'prices' | 'discounts'

export interface CustomerPricesTabProps {
  /** Customer ID to filter prices by */
  customerId: string
  /** Entity header to display above the grid (replaces Hero Section) */
  entityHeader?: SmartGridEntityHeader
}

// ============================================
// View Mode Toggle Component
// ============================================

interface ViewModeToggleProps {
  value: ViewMode
  onChange: (value: ViewMode) => void
}

function ViewModeToggle({ value, onChange }: ViewModeToggleProps): React.JSX.Element {
  return (
    <Tabs value={value} onValueChange={(v) => onChange(v as ViewMode)}>
      <TabsList variant='default' className='h-8'>
        <TabsTrigger value='prices' size='sm'>
          Kundenpreise
        </TabsTrigger>
        <TabsTrigger value='discounts' size='sm'>
          Rabatte
        </TabsTrigger>
      </TabsList>
    </Tabs>
  )
}

// ============================================
// Component
// ============================================

export function CustomerPricesTab({ customerId, entityHeader }: CustomerPricesTabProps): React.JSX.Element {
  const router = useRouter()
  const [viewMode, setViewMode] = useState<ViewMode>('prices')

  // Actions for price rows
  const priceActions: DataGridAction<CustomerPriceGridRow>[] = useMemo(
    () => [
      {
        icon: Eye,
        label: 'Artikel anzeigen',
        onClick: (row) => router.push(`/info/product/${row.productId}/${customerId}`)
      }
    ],
    [router, customerId]
  )

  // Actions for discount rows (no actions for now, but can be extended)
  const discountActions: DataGridAction<CustomerDiscountGridRow>[] = useMemo(() => [], [])

  // Toggle component for toolbar
  const viewModeToggle = useMemo(() => <ViewModeToggle value={viewMode} onChange={setViewMode} />, [viewMode])

  // Render the appropriate grid based on view mode
  if (viewMode === 'discounts') {
    return (
      <SmartGrid
        preset='customerDiscounts'
        customerId={customerId}
        gridId='customer-discounts'
        entityHeader={entityHeader}
        actions={discountActions}
        toolbarEndContent={viewModeToggle}
      />
    )
  }

  return (
    <SmartGrid
      preset='customerPrices'
      customerId={customerId}
      gridId='customer-prices'
      entityHeader={entityHeader}
      actions={priceActions}
      toolbarEndContent={viewModeToggle}
    />
  )
}
