'use client'

import { useRouter } from 'next/navigation'
import { Eye } from 'lucide-react'

import { SmartGrid, type SmartGridEntityHeader } from '@/components/atomic/organisms/SmartGrid'
import type { VariantGridRow } from '@/components/atomic/organisms/DataGrid/config'
import type { DataGridRowBase } from '@/components/atomic/organisms/DataGrid/types'
import { ArticleGalleryCard } from '@/components/atomic/molecules/ArticleGalleryCard/ArticleGalleryCard'

// Unique key generator for variants (id alone may not be unique if same variant appears with different properties)
const getVariantRowId = (row: DataGridRowBase, index: number): string | number => {
  // Combine id with properties to ensure uniqueness
  // Fallback to index if properties are not set
  const variantRow = row as VariantGridRow
  return `${variantRow.id}-${variantRow.property ?? ''}-${variantRow.property2 ?? ''}-${index}`
}

// ============================================
// Types
// ============================================

export interface ProductVariantsTabProps {
  /** Product ID to show variants for */
  productId: string
  /** Entity header to display above the grid (replaces Hero Section) */
  entityHeader?: SmartGridEntityHeader
}

// ============================================
// Component
// ============================================

/**
 * ProductVariantsTab - Product variants grid
 *
 * Uses SmartGrid with the 'productVariants' preset which automatically:
 * - Loads variant data filtered by parent product ID
 * - Provides status filter (Aktiv, Inaktiv, Gelöscht, Alle)
 * - UnifiedSearch with Entity-Autocomplete
 * - Export functionality
 * - Column toggle
 */
export function ProductVariantsTab({ productId, entityHeader }: ProductVariantsTabProps): React.JSX.Element {
  const router = useRouter()

  if (!productId) {
    return <div className='p-4 text-muted-foreground'>Keine Produkt-ID vorhanden</div>
  }

  return (
    <SmartGrid
      preset='productVariants'
      productId={productId}
      gridId='product-variants'
      entityHeader={entityHeader}
      getRowId={getVariantRowId}
      actions={[
        {
          icon: Eye,
          label: 'Details anzeigen',
          onClick: (row) => router.push(`/info/product/${(row as VariantGridRow).id}`)
        }
      ]}
      galleryEnabled
      galleryCardRenderer={(row) => {
        const variant = row as unknown as VariantGridRow
        return (
          <ArticleGalleryCard
            productId={variant.id}
            productName={variant.name}
            imageUrl={variant.imgUrl}
            status={variant.status}
            onClick={() => router.push(`/info/product/${variant.id}`)}
          />
        )
      }}
    />
  )
}
