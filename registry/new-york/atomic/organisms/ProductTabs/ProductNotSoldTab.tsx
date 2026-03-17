'use client'

import * as React from 'react'
import { useRef, useMemo, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Eye, MessageSquare } from 'lucide-react'

import { SmartGrid, type SmartGridRef, type SmartGridEntityHeader } from '@/components/atomic/organisms/SmartGrid'
import type { NotSoldGridRow } from '@/components/atomic/organisms/DataGrid/config'
import { usePrintMediaFilterOptions } from '@/hooks/campaigns/usePrintMediaFilterOptions'
import { NotSoldFlagModal, useNotSoldFlagModal } from '@/components/atomic/organisms/NotSoldComponents'
import { NotSoldGalleryCard } from '@/components/atomic/molecules/NotSoldGalleryCard/NotSoldGalleryCard'
import { sortByFlagReason } from '@/utilities/flagHelpers'
import { CustomerProductFlagOption } from '@/api/dtos/customerFlagDto'

// ============================================
// Types
// ============================================

export interface ProductNotSoldTabProps {
  /** Product ID to filter by (locks product in grid) */
  productId?: string
  /** Customer ID to filter by (locks customer in grid) */
  customerId?: string
  /** Supplier ID to filter by (locks supplier in grid) */
  supplierId?: string
  /** Permission: Can see VK groups filter toggle */
  canRenderVkGroups: boolean
  /** Entity header to display above the grid (replaces Hero Section) */
  entityHeader?: SmartGridEntityHeader
}

// ============================================
// Component
// ============================================

/**
 * ProductNotSoldTab - SmartGrid component for products not sold (Nicht Verkauft)
 *
 * Displays products that haven't been sold to customers with:
 * - Server-side pagination
 * - Sorting
 * - Status filter (Ausstehend, Vorgemerkt, Besprochen, Ignoriert)
 * - Months filter (3M, 6M, 9M, 12M, 18M)
 * - UnifiedSearch with entity detection
 * - Export functionality
 * - Column toggle
 * - Flag modal for marking products
 *
 * Uses SmartGrid with conditionalFetch for data display requirements.
 */
export function ProductNotSoldTab({
  productId,
  customerId,
  supplierId,
  canRenderVkGroups,
  entityHeader
}: ProductNotSoldTabProps): React.JSX.Element {
  const router = useRouter()
  const gridRef = useRef<SmartGridRef>(null)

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

  // Flag Modal Hook
  const flagModal = useNotSoldFlagModal({
    onSuccess: () => gridRef.current?.refetch()
  })

  // Handle opening the flag modal
  const handleOpenFlagModal = useCallback((row: NotSoldGridRow) => flagModal.openModal(row), [flagModal])

  // Actions
  const actions = useMemo(
    () => [
      {
        icon: Eye,
        label: 'Artikel anzeigen',
        onClick: (row: NotSoldGridRow) => router.push(`/info/product/${row.productId}`)
      },
      {
        icon: MessageSquare,
        label: 'Artikel markieren',
        onClick: handleOpenFlagModal
      }
    ],
    [router, handleOpenFlagModal]
  )

  // Build secondary initial filters (context IDs that are NOT the primary context)
  // Primary context is handled by the preset's contextIdMapping + staticFilters
  const initialFilters = useMemo(
    () => ({
      // supplierId is always a secondary filter (no dedicated supplier preset for notSold)
      ...(supplierId && { supplierId }),
      // If we're in customer context, productId is secondary; if in product context, customerId is secondary
      ...(customerId && productId ? { productId } : {}),
      ...(productId && customerId ? { customerId } : {})
    }),
    [productId, customerId, supplierId]
  )

  // Hide secondary context filters from the sidebar
  const hiddenFilters = useMemo(
    () => [
      ...(supplierId ? ['supplierId'] : []),
      ...(customerId && productId ? ['productId'] : []),
      ...(productId && customerId ? ['customerId'] : [])
    ],
    [productId, customerId, supplierId]
  )

  // canFetch for full-page mode (no primary context)
  const canFetch = useCallback((filters: Record<string, unknown>) => {
    return !!(filters.fetchAllData === true)
  }, [])

  // Row styling: highlight entire row when flagged (vorgemerkt)
  const getRowClassName = useCallback((row: unknown) => {
    const notSoldRow = row as NotSoldGridRow
    if (notSoldRow.flagReason === CustomerProductFlagOption.Flagged) {
      return '!bg-success-200'
    }
    return ''
  }, [])

  // Gallery card renderer for gallery view
  const galleryCardRenderer = useCallback(
    (row: { id: string | number }) => {
      const item = row as unknown as NotSoldGridRow
      return (
        <NotSoldGalleryCard
          productId={item.productId}
          productName={item.productName}
          imageUrl={item.imgUrl}
          marke={item.marke}
          lastPurchaseDate={item.lastPurchaseDate}
          lastPurchasePrice={item.totalSum}
          flagReason={item.flagReason}
          onClick={() => router.push(`/info/product/${item.productId}`)}
        />
      )
    },
    [router]
  )

  // Shared props for all SmartGrid variants
  const sharedProps = {
    ref: gridRef,
    entityHeader,
    actions,
    getRowId: (row: { id: string | number }) => `${row.id}-${(row as NotSoldGridRow).productId}`,
    initialFilters,
    hiddenFilters,
    filterOptions: { canShowVKGroups: canRenderVkGroups },
    filterOptionsLoader,
    postProcessData: sortByFlagReason,
    getRowClassName,
    galleryEnabled: true,
    galleryCardRenderer
  } as const

  // Choose the right preset based on primary context
  // - customerId → customerNotSold (hides customer columns, locks customer chip)
  // - productId → productNotSold (hides product columns, locks product chip)
  // - neither → notSold (full page with conditionalFetch)
  const renderGrid = () => {
    if (customerId) {
      return (
        <SmartGrid
          {...sharedProps}
          preset='customerNotSold'
          customerId={customerId}
          gridId={`product-not-sold-customer-${customerId}${supplierId ? `-${supplierId}` : ''}`}
        />
      )
    }

    if (productId) {
      return (
        <SmartGrid
          {...sharedProps}
          preset='productNotSold'
          productId={productId}
          gridId={`product-not-sold-product-${productId}${supplierId ? `-${supplierId}` : ''}`}
        />
      )
    }

    // Full page: no primary context, needs conditionalFetch
    return (
      <SmartGrid
        {...sharedProps}
        preset='notSold'
        gridId={`product-not-sold-fullpage${supplierId ? `-${supplierId}` : ''}`}
        conditionalFetch={{
          canFetch,
          emptyMessage: 'Bitte wählen Sie eine ADM/IDM oder geben Sie eine Artikel-, Lieferant- oder Kunden-Nr. ein.'
        }}
      />
    )
  }

  return (
    <>
      {renderGrid()}

      {/* Atomic Flag Modal */}
      <NotSoldFlagModal open={flagModal.open} onOpenChange={flagModal.setOpen} modalState={flagModal} />
    </>
  )
}
