'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useMemo } from 'react'
import { Eye } from 'lucide-react'

import { SmartGrid, type SmartGridEntityHeader } from '@/components/atomic/organisms/SmartGrid'
import type { SaleGridRow } from '@/components/atomic/organisms/DataGrid/config'
import { GenericGalleryCard } from '@/components/atomic/molecules/GenericGalleryCard/GenericGalleryCard'
import { Badge } from '@/components/atomic/atoms/Badge'
import { usePrintMediaFilterOptions } from '@/hooks/campaigns/usePrintMediaFilterOptions'
import { formatDate, MONTHS } from '@/utilities/date'
import { formatPrice } from '@/utilities/format'

// ============================================
// Types
// ============================================

export interface SupplierSalesTabProps {
  /** Supplier ID to filter sales by */
  supplierId: string
  /** Entity header to display above the grid (replaces Hero Section) */
  entityHeader?: SmartGridEntityHeader
}

// ============================================
// Component
// ============================================

/**
 * SupplierSalesTab - Supplier sales grid with statistics
 *
 * Uses SmartGrid with the 'supplierSales' preset which automatically:
 * - Loads sales data filtered by supplier ID
 * - Shows SalesStatisticsBar with KPIs
 * - Provides mobile drawer for statistics
 */
export function SupplierSalesTab({ supplierId, entityHeader }: SupplierSalesTabProps): React.JSX.Element {
  const router = useRouter()
  const searchParams = useSearchParams()

  const salesInitialFilters = useMemo(() => {
    const year = searchParams.get('year')
    const month = searchParams.get('month')

    if (!year || !month) return undefined

    const isValidMonth = MONTHS.SHORT.some((m) => m.key === month)
    if (!isValidMonth) return undefined

    return {
      year,
      month
    }
  }, [searchParams])

  // === PrintMedia Filter Options (grouped by year) ===
  const { groups: printMediaGroups, isLoading: isLoadingPrintMedia } = usePrintMediaFilterOptions()

  if (!supplierId) {
    return <div className='p-4 text-muted-foreground'>Keine Lieferanten-ID vorhanden</div>
  }

  return (
    <SmartGrid
      preset='supplierSales'
      supplierId={supplierId}
      entityHeader={entityHeader}
      gridId='supplier-sales'
      initialFilters={salesInitialFilters}
      getRowId={(row) => `${(row as SaleGridRow).auftragsNummer}-${(row as SaleGridRow).position}`}
      actions={[
        {
          icon: Eye,
          label: 'Artikel anzeigen',
          onClick: (row) => router.push(`/info/product/${(row as SaleGridRow).artikelNummer}/${supplierId}`)
        }
      ]}
      filterOptionsLoader={[
        {
          filterId: 'printMediaIds',
          groups: printMediaGroups,
          isLoading: isLoadingPrintMedia
        }
      ]}
      galleryEnabled
      galleryCardRenderer={(row) => {
        const sale = row as unknown as SaleGridRow
        return (
          <GenericGalleryCard
            imageUrl={sale.productImg}
            entityType='product'
            entityId={sale.artikelNummer}
            entityBadges={[
              ...(sale.customerId ? [{ entityType: 'customer' as const, id: sale.customerId }] : []),
              ...(sale.adm ? [{ entityType: 'adm' as const, id: sale.adm }] : []),
              ...(sale.idm ? [{ entityType: 'idm' as const, id: sale.idm }] : [])
            ]}
            title={sale.productName}
            subtitle={sale.name}
            status={sale.aufaCd}
            statusPreset='order'
            tags={
              sale.origin ? (
                <Badge variant='outline' size='sm'>
                  {sale.origin}
                </Badge>
              ) : undefined
            }
            fields={[
              { label: 'Datum', value: formatDate(sale.datum) },
              { label: 'Menge', value: `${sale.menge ?? 0} x` },
              { label: 'Preis', value: sale.preis != null ? `${formatPrice(sale.preis)} \u20AC` : '\u2013' },
              ...(sale.rabatt ? [{ label: 'Rabatt', value: `${formatPrice(sale.rabatt)} %` }] : []),
              ...(sale.sonderrabatt ? [{ label: 'Sonderrabatt', value: `${formatPrice(sale.sonderrabatt)} %` }] : []),
              { label: 'Umsatz', value: `${formatPrice(sale.umsatz)} \u20AC` }
            ]}
            onClick={() => router.push(`/info/product/${sale.artikelNummer}/${supplierId}`)}
          />
        )
      }}
    />
  )
}
