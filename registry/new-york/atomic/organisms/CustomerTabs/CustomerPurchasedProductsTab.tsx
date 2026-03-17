'use client'

import * as React from 'react'
import { useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Eye } from 'lucide-react'

import { SmartGrid, type SmartGridEntityHeader } from '@/components/atomic/organisms/SmartGrid'
import type { DataGridAction } from '@/components/atomic/organisms/DataGrid'
import type { PurchasedProductGridRow } from '@/components/atomic/organisms/DataGrid/config'
import { ArticleGalleryCard } from '@/components/atomic/molecules/ArticleGalleryCard/ArticleGalleryCard'

// ============================================
// Types
// ============================================

export interface CustomerPurchasedProductsTabProps {
  /** Customer ID to filter purchased products by */
  customerId: string
  /** Entity header to display above the grid (replaces Hero Section) */
  entityHeader?: SmartGridEntityHeader
}

// ============================================
// Component
// ============================================

export function CustomerPurchasedProductsTab({
  customerId,
  entityHeader
}: CustomerPurchasedProductsTabProps): React.JSX.Element {
  const router = useRouter()

  // Actions for each row
  const actions: DataGridAction<PurchasedProductGridRow>[] = useMemo(
    () => [
      {
        icon: Eye,
        label: 'Artikel anzeigen',
        onClick: (row) => router.push(`/info/product/${row.id}`)
      }
    ],
    [router]
  )

  return (
    <SmartGrid
      preset='customerPurchasedProducts'
      customerId={customerId}
      gridId='customer-purchased-products'
      entityHeader={entityHeader}
      actions={actions}
      getRowId={(row) => `${(row as PurchasedProductGridRow).id}-${(row as PurchasedProductGridRow).assigmentId}`}
      galleryEnabled
      galleryCardRenderer={(row) => {
        const product = row as unknown as PurchasedProductGridRow
        return (
          <ArticleGalleryCard
            productId={product.id}
            productName={product.name}
            imageUrl={product.imgUrl}
            status={product.status}
            gross={product.price}
            onClick={() => router.push(`/info/product/${product.id}`)}
          />
        )
      }}
    />
  )
}
