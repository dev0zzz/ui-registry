'use client'

import { useRouter } from 'next/navigation'
import { Eye } from 'lucide-react'

import { SmartGrid, type SmartGridEntityHeader } from '@/components/atomic/organisms/SmartGrid'
import type { SetGridRow } from '@/components/atomic/organisms/DataGrid/config'
import type { DataGridRowBase } from '@/components/atomic/organisms/DataGrid/types'
import { ArticleGalleryCard } from '@/components/atomic/molecules/ArticleGalleryCard/ArticleGalleryCard'

// Unique key generator for set items (ArtNr is PK-Teil, stable across sorts)
const getSetRowId = (row: DataGridRowBase): string | number => {
  return row.id
}

// ============================================
// Types
// ============================================

export interface ProductSetsTabProps {
  /** Product ID to show sets for */
  productId: string
  /** Entity header to display above the grid (replaces Hero Section) */
  entityHeader?: SmartGridEntityHeader
}

// ============================================
// Component
// ============================================

/**
 * ProductSetsTab - Product set items grid (Satzbestandteile)
 *
 * Uses SmartGrid with the 'productSets' preset which automatically:
 * - Loads set items filtered by parent product ID
 * - UnifiedSearch with Entity-Autocomplete
 * - Export functionality
 * - Column toggle
 */
export function ProductSetsTab({ productId, entityHeader }: ProductSetsTabProps): React.JSX.Element {
  const router = useRouter()

  if (!productId) {
    return <div className='p-4 text-muted-foreground'>Keine Produkt-ID vorhanden</div>
  }

  return (
    <SmartGrid
      preset='productSets'
      productId={productId}
      gridId='product-sets'
      entityHeader={entityHeader}
      getRowId={getSetRowId}
      actions={[
        {
          icon: Eye,
          label: 'Details anzeigen',
          onClick: (row) => router.push(`/info/product/${(row as SetGridRow).id}`)
        }
      ]}
      galleryEnabled
      galleryCardRenderer={(row) => {
        const setItem = row as unknown as SetGridRow
        return (
          <ArticleGalleryCard
            productId={setItem.id}
            productName={setItem.name}
            imageUrl={setItem.imgUrl}
            status={setItem.status}
            onClick={() => router.push(`/info/product/${setItem.id}`)}
          />
        )
      }}
    />
  )
}
