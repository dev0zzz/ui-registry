'use client'

import { useState, useRef, useMemo, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { useNavigationHistory } from '@/hooks/useNavigationHistory'
import { Package, Building, Truck, ContactRound, Eye, Users, MessageSquare } from 'lucide-react'

// Context
import { useAuthContext } from '@/contexts/AuthContext'
import { PermissionType } from '@/models/permissionType'
import { useRestrictedMode } from '@/hooks/useRestrictedMode'
import { useGetMyAdmNrs } from '@/hooks/requests/useGetMyAdmNrs'

// Hooks
import { usePrintMediaFilterOptions } from '@/hooks/campaigns/usePrintMediaFilterOptions'
import { useContactFilterOptions } from '@/hooks/requests/useContactFilterOptions'

// Atomic components
import { PageShell, type PageShellTab } from '@/components/atomic/templates/PageShell'
import { SmartGrid, type SmartGridRef } from '@/components/atomic/organisms/SmartGrid'
import { ArticleGalleryCard } from '@/components/atomic/molecules/ArticleGalleryCard/ArticleGalleryCard'
import type {
  ProductGridRow,
  CustomerGridRow,
  SupplierGridRow,
  ContactGridRow
} from '@/components/atomic/organisms/DataGrid/config'

// ============================================
// Main Component
// ============================================

/**
 * InfoPageTemplate - Stammdaten-Übersicht mit SmartGrid
 *
 * Verwendet PageShell + SmartGrid für eine vereinfachte, konsistente UI.
 * Migration von ~600 Zeilen DataGrid-Boilerplate auf ~150 Zeilen SmartGrid.
 */
export function InfoPageTemplate() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { haveAccess } = useAuthContext()
  const urlTab = searchParams.get('activeTab') || 'products'

  // Navigation mit Hard Refresh (löscht sessionStorage + URL-Parameter)
  const { canGoForward, goBack, goForward, refresh, isRefreshing } = useNavigationHistory()

  // Permission check for Einstand column
  const canSeeOriginPrice = haveAccess('OriginPrice', PermissionType.Read)
  const isRestrictedMode = useRestrictedMode()

  // Customer detail permission (computed client-side for OutputCache compatibility)
  const canOpenDetails = haveAccess('CustomerDetail', PermissionType.Read)
  const { adms: visibleAdms } = useGetMyAdmNrs('Customer')
  const visibleAdmIds = useMemo(() => (visibleAdms ? new Set(visibleAdms.map((a) => a.id)) : null), [visibleAdms])

  // PrintMedia options for catalog filter (grouped by year)
  const { groups: printMediaGroups, isLoading: isLoadingPrintMedia } = usePrintMediaFilterOptions()

  // Contact filter options (Funktion & Abteilung)
  const { funktionOptions, abteilungOptions, isLoading: isLoadingContactFilters } = useContactFilterOptions()

  const [activeTab, setActiveTab] = useState(urlTab)

  // Sync state when URL changes externally (e.g. sidebar navigation)
  useEffect(() => {
    setActiveTab(urlTab)
  }, [urlTab])

  // Refs for each grid (kept for potential future use)
  const productsGridRef = useRef<SmartGridRef>(null)
  const customersGridRef = useRef<SmartGridRef>(null)
  const suppliersGridRef = useRef<SmartGridRef>(null)
  const contactsGridRef = useRef<SmartGridRef>(null)

  // Tab search presets mapping
  const tabSearchPresets = useMemo(
    () => ({
      products: 'product' as const,
      customers: 'customer' as const,
      suppliers: 'supplier' as const,
      contacts: 'contact' as const
    }),
    []
  )

  // Product actions
  const productActions = useMemo(
    () => [
      {
        icon: Eye,
        label: 'Details ansehen',
        onClick: (row: ProductGridRow) => router.push(`/info/product/${row.id}`)
      }
    ],
    [router]
  )

  // Customer actions
  const customerActions = useMemo(
    () => [
      {
        icon: Eye,
        label: 'Details ansehen',
        onClick: (row: CustomerGridRow) => router.push(`/info/customer/${row.id}`),
        hidden: (row: CustomerGridRow) => {
          if (!canOpenDetails) return false
          if (!visibleAdmIds || visibleAdmIds.size === 0) return false
          return !row.adm || !visibleAdmIds.has(row.adm)
        }
      },
      {
        icon: Users,
        label: 'Kontakte öffnen',
        onClick: (row: CustomerGridRow) => window.open(`/info/customer/${row.id}?activeTab=contacts`, '_blank')
      },
      {
        icon: MessageSquare,
        label: 'Markieren',
        onClick: (_row: CustomerGridRow) => {
          // TODO: Open flag modal
        }
      }
    ],
    [router, canOpenDetails, visibleAdmIds]
  )

  // Supplier actions
  const supplierActions = useMemo(
    () => [
      {
        icon: Eye,
        label: 'Details ansehen',
        onClick: (row: SupplierGridRow) => router.push(`/info/supplier/${row.id}`)
      }
    ],
    [router]
  )

  // Contact actions
  const contactActions = useMemo(
    () => [
      {
        icon: Eye,
        label: 'Kunden öffnen',
        onClick: (row: ContactGridRow) => router.push(`/info/customer/${row.adrNr}`)
      }
    ],
    [router]
  )

  // Extract initial filters from URL for grids
  // This enables deep-linking from dashboard cards (e.g., "Alle anzeigen" → createdAt=2026)
  const initialFiltersFromUrl = useMemo(() => {
    const filters: Record<string, string> = {}
    const createdAt = searchParams.get('createdAt')
    const status = searchParams.get('status')
    if (createdAt) filters.createdAt = createdAt
    if (status) filters.status = status
    return Object.keys(filters).length > 0 ? filters : undefined
  }, [searchParams])

  // Check if we should sort by creation date (when coming from NewCustomersCard or NewArticlesCard)
  const customersInitialSort = useMemo(() => {
    const sortColumn = searchParams.get('sortColumn')
    const sortDirection = searchParams.get('sortDirection')
    if (sortColumn && sortDirection) {
      return { column: sortColumn, direction: sortDirection as 'asc' | 'desc' }
    }
    return undefined
  }, [searchParams])

  // Products initial sort from URL (same logic as customers - for NewArticlesCard link)
  const productsInitialSort = useMemo(() => {
    const sortColumn = searchParams.get('sortColumn')
    const sortDirection = searchParams.get('sortDirection')
    if (sortColumn && sortDirection) {
      return { column: sortColumn, direction: sortDirection as 'asc' | 'desc' }
    }
    return undefined
  }, [searchParams])

  return (
    <PageShell
      // Header
      showSearch={false} // Search is in each grid's toolbar
      hideNavigation={false}
      headerSize='compact'
      // Navigation - useNavigationHistory für Hard Refresh (löscht sessionStorage)
      onBack={goBack}
      onForward={goForward}
      onRefresh={refresh}
      isRefreshing={isRefreshing}
      canGoForward={canGoForward}
      // Tabs - inline in header row
      inlineTabs
      tabSearchPresets={tabSearchPresets}
      defaultTab={urlTab}
      onTabChange={setActiveTab}
      tabUrlParam='activeTab'
      // Content
      renderTabs={() => {
        const tabs: PageShellTab[] = [
          {
            id: 'products',
            label: 'Artikel',
            icon: Package,
            entityType: 'product',
            searchPreset: 'product',
            neededResource: 'Product',
            showTab: true,
            children:
              activeTab === 'products' ? (
                <SmartGrid
                  ref={productsGridRef}
                  preset='products'
                  actions={productActions}
                  gridId='info-products'
                  persistColumnState
                  columnOptions={{ canSeeOriginPrice, isRestrictedMode }}
                  filterOptionsLoader={[
                    { filterId: 'printMediaIds', groups: printMediaGroups, isLoading: isLoadingPrintMedia }
                  ]}
                  initialFilters={initialFiltersFromUrl}
                  initialSort={productsInitialSort}
                  galleryEnabled
                  galleryCardRenderer={(row) => {
                    const product = row as ProductGridRow & { marke?: string; vpeBez?: string; mengeProVpe?: number }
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
                        onClick={() => router.push(`/info/product/${product.id}`)}
                      />
                    )
                  }}
                />
              ) : null
          },
          {
            id: 'customers',
            label: 'Kunden',
            icon: Building,
            entityType: 'customer',
            searchPreset: 'customer',
            neededResource: 'Customer',
            showTab: true,
            children:
              activeTab === 'customers' ? (
                <SmartGrid
                  ref={customersGridRef}
                  preset='customers'
                  actions={customerActions}
                  gridId='info-customers'
                  persistColumnState
                  initialFilters={initialFiltersFromUrl}
                  initialSort={customersInitialSort}
                />
              ) : null
          },
          {
            id: 'suppliers',
            label: 'Lieferanten',
            icon: Truck,
            entityType: 'supplier',
            searchPreset: 'supplier',
            neededResource: 'Supplier',
            showTab: true,
            children:
              activeTab === 'suppliers' ? (
                <SmartGrid
                  ref={suppliersGridRef}
                  preset='suppliers'
                  actions={supplierActions}
                  gridId='info-suppliers'
                  persistColumnState
                  columnOptions={{ canSeeIncomes: true, isRestrictedMode }}
                />
              ) : null
          },
          {
            id: 'contacts',
            label: 'Kontaktpersonen',
            icon: ContactRound,
            entityType: 'contact',
            searchPreset: 'contact',
            neededResource: 'CustomerContact',
            showTab: true,
            children:
              activeTab === 'contacts' ? (
                <SmartGrid
                  ref={contactsGridRef}
                  preset='contacts'
                  actions={contactActions}
                  gridId='info-contacts'
                  persistColumnState
                  filterOptionsLoader={[
                    { filterId: 'funktion', options: funktionOptions, isLoading: isLoadingContactFilters },
                    { filterId: 'abteilung', options: abteilungOptions, isLoading: isLoadingContactFilters }
                  ]}
                />
              ) : null
          }
        ]

        return tabs
      }}
    />
  )
}

export default InfoPageTemplate
