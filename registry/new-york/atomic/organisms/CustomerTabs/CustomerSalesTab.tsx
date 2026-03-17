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

export interface CustomerSalesTabProps {
  /** Customer ID to filter sales by */
  customerId?: string
  /** Entity header to display above the grid (replaces Hero Section) */
  entityHeader?: SmartGridEntityHeader
}

// ============================================
// Component
// ============================================

/**
 * CustomerSalesTab - Customer sales grid with statistics
 *
 * Uses SmartGrid with the 'customerSales' preset which automatically:
 * - Loads sales data filtered by customer ID
 * - Shows SalesStatisticsBar with KPIs
 * - Provides mobile drawer for statistics
 * - Hides customer columns (redundant on customer detail)
 */
export function CustomerSalesTab({ customerId, entityHeader }: CustomerSalesTabProps): React.JSX.Element {
  const router = useRouter()
  const searchParams = useSearchParams()

  const salesInitialFilters = useMemo(() => {
    const year = searchParams.get('year')
    const month = searchParams.get('month')
    const artikelNummer = searchParams.get('artikelNummer')

    const filters: Record<string, string> = {}

    if (year && month) {
      const isValidMonth = MONTHS.SHORT.some((m) => m.key === month)
      if (isValidMonth) {
        filters.year = year
        filters.month = month
      }
    } else if (year) {
      filters.year = year
    }

    if (artikelNummer) {
      filters.artikelNummer = artikelNummer
    }

    return Object.keys(filters).length > 0 ? filters : undefined
  }, [searchParams])

  // === PrintMedia Filter Options (grouped by year) ===
  const { groups: printMediaGroups, isLoading: isLoadingPrintMedia } = usePrintMediaFilterOptions()

  if (!customerId) {
    return <div className='p-4 text-muted-foreground'>Keine Kunden-ID vorhanden</div>
  }

  return (
    <SmartGrid
      preset='customerSales'
      customerId={customerId}
      gridId='customer-sales'
      initialFilters={salesInitialFilters}
      entityHeader={entityHeader}
      actions={[
        {
          icon: Eye,
          label: 'Artikel anzeigen',
          onClick: (row) => router.push(`/info/product/${(row as SaleGridRow).artikelNummer}`)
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
              ...(sale.adm ? [{ entityType: 'adm' as const, id: sale.adm }] : []),
              ...(sale.idm ? [{ entityType: 'idm' as const, id: sale.idm }] : [])
            ]}
            title={sale.productName}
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
            onClick={() => router.push(`/info/product/${sale.artikelNummer}`)}
          />
        )
      }}
    />
  )
}
