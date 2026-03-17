'use client'

import * as React from 'react'
import { useCallback, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Eye } from 'lucide-react'

import { SmartGrid, type SmartGridRef, type SmartGridEntityHeader } from '@/components/atomic/organisms/SmartGrid'
import { type TopProductGridRow } from '@/components/atomic/organisms/DataGrid/config'
import { usePrintMediaFilterOptions } from '@/hooks/campaigns/usePrintMediaFilterOptions'
import { Checkbox } from '@/components/atomic/atoms/Checkbox'
import { Label } from '@/components/atomic/atoms/Label'
import { TopProductGalleryCard } from '@/components/atomic/molecules/TopProductGalleryCard/TopProductGalleryCard'

// ============================================
// Types
// ============================================

export interface CustomerTopProductsTabProps {
  /** Customer ID to filter top products by */
  customerId?: string
  /** Supplier ID to filter top products by */
  supplierId?: string
  /** Entity header to display above the grid (replaces Hero Section) */
  entityHeader?: SmartGridEntityHeader
}

// ============================================
// Component
// ============================================

export function CustomerTopProductsTab({
  customerId,
  supplierId,
  entityHeader
}: CustomerTopProductsTabProps): React.JSX.Element {
  const router = useRouter()
  const gridRef = useRef<SmartGridRef>(null)
  const [showOnlyCurrentCatalogs, setShowOnlyCurrentCatalogs] = useState(true)

  // PrintMedia filter options (grouped by year)
  const { groups: printMediaGroups, isLoading: isLoadingPrintMedia } = usePrintMediaFilterOptions()

  const filterOptionsLoader = useMemo(
    () => [
      {
        filterId: 'printMediaIds',
        groups: printMediaGroups,
        isLoading: isLoadingPrintMedia
      }
    ],
    [printMediaGroups, isLoadingPrintMedia]
  )

  // Actions for each row
  const actions = useMemo(
    () => [
      {
        icon: Eye,
        label: 'Artikel anzeigen',
        onClick: (row: TopProductGridRow) => router.push(`/info/product/${row.id}`)
      }
    ],
    [router]
  )

  // Gallery card renderer for TopProducts
  const galleryCardRenderer = useCallback(
    (row: { id: string | number }) => {
      const item = row as unknown as TopProductGridRow
      return (
        <TopProductGalleryCard
          productId={item.id ?? ''}
          productName={item.name ?? ''}
          imageUrl={item.imgUrl ?? undefined}
          totalIncome={item.totalIncome}
          totalQuantity={item.totalQuantity}
          lastPurchaseDate={item.lastPurchaseDate}
          price={item.price}
          isBlocked={item.isBlocked}
          onClick={() => router.push(`/info/product/${item.id}`)}
        />
      )
    },
    [router]
  )

  // Checkbox for filtering current catalogs (shown in filter sidebar)
  const catalogFilterToggle = (
    <div className='flex items-center gap-2'>
      <Checkbox
        id='show-only-current'
        checked={showOnlyCurrentCatalogs}
        onCheckedChange={(checked) => setShowOnlyCurrentCatalogs(checked === true)}
      />
      <Label htmlFor='show-only-current' className='text-sm cursor-pointer'>
        Nur aktuelle Kataloge
      </Label>
    </div>
  )

  // Determine which context to use
  const hasCustomer = !!customerId
  const hasSupplier = !!supplierId

  // Grid key for forcing remount when context changes
  const gridKey = `top-products-${customerId ?? ''}-${supplierId ?? ''}`

  // Render appropriate SmartGrid based on context
  if (hasCustomer) {
    return (
      <SmartGrid
        key={gridKey}
        ref={gridRef}
        preset='customerTopProducts'
        customerId={customerId}
        entityHeader={entityHeader}
        actions={actions}
        gridId='customer-top-products'
        filterOptionsLoader={filterOptionsLoader}
        filterSidebarHeaderContent={catalogFilterToggle}
        galleryEnabled
        galleryCardRenderer={galleryCardRenderer}
      />
    )
  }

  if (hasSupplier) {
    return (
      <SmartGrid
        key={gridKey}
        ref={gridRef}
        preset='supplierTopProducts'
        supplierId={supplierId}
        entityHeader={entityHeader}
        actions={actions}
        gridId='supplier-top-products'
        filterOptionsLoader={filterOptionsLoader}
        filterSidebarHeaderContent={catalogFilterToggle}
        galleryEnabled
        galleryCardRenderer={galleryCardRenderer}
      />
    )
  }

  // Fallback: No context provided
  return (
    <div className='flex items-center justify-center h-64 text-muted-foreground'>
      Kein Kunde oder Lieferant ausgewählt.
    </div>
  )
}
