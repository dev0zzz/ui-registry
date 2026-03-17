'use client'

import * as React from 'react'
import { useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Eye } from 'lucide-react'

import { SmartGrid, type SmartGridEntityHeader } from '@/components/atomic/organisms/SmartGrid'
import type { ProductGridRow } from '@/components/atomic/organisms/DataGrid/config'
import type { DataGridAction } from '@/components/atomic/organisms/DataGrid/types'
import { ArticleGalleryCard } from '@/components/atomic/molecules/ArticleGalleryCard/ArticleGalleryCard'

// ============================================
// Types
// ============================================

export interface SupplierProductsTabProps {
  /** Supplier ID to filter products by */
  supplierId: string
  /** Entity header to display above the grid (replaces Hero Section) */
  entityHeader?: SmartGridEntityHeader
}

// ============================================
// Component
// ============================================

export function SupplierProductsTab({ supplierId, entityHeader }: SupplierProductsTabProps): React.JSX.Element {
  const router = useRouter()

  // Actions
  const actions: DataGridAction<ProductGridRow>[] = useMemo(
    () => [
      {
        icon: Eye,
        label: 'Artikel anzeigen',
        onClick: (row) => router.push(`/info/product/${row.id}/${supplierId}`)
      }
    ],
    [router, supplierId]
  )

  return (
    <SmartGrid
      preset='supplierProducts'
      supplierId={supplierId}
      entityHeader={entityHeader}
      actions={actions}
      galleryEnabled
      galleryCardRenderer={(row) => {
        const product = row as unknown as ProductGridRow & { marke?: string; vpeBez?: string; mengeProVpe?: number }
        return (
          <ArticleGalleryCard
            productId={product.id}
            productName={product.name}
            imageUrl={product.imgUrl}
            status={product.status}
            marke={product.marke}
            vpeBez={product.vpeBez}
            mengeProVpe={product.mengeProVpe}
            gross={product.gross}
            discounted={product.discounted}
            onClick={() => router.push(`/info/product/${product.id}/${supplierId}`)}
          />
        )
      }}
    />
  )
}
