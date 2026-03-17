'use client'

import { useMemo, useCallback, type JSX } from 'react'

import { cn } from '@/lib/utils'
import { CustomerCatalog, type CustomerCatalogType } from '@/api/dtos/customerCatalog'
import { CatalogInfoRow } from './CatalogInfoRow'

// ============================================
// Constants
// ============================================

export const CATALOG_TYPES: CustomerCatalogType[] = [
  'Softcover',
  'Hardcover',
  'Tophit',
  'Arbeitschutz',
  'Hebezeug',
  'Spanabhebung',
  'Makita',
  'Munk',
  'Rau',
  'Service',
  'Zerspanung',
  'Custom1',
  'Custom2',
  'Custom3'
]

const CATALOG_LABELS: Record<CustomerCatalogType, string> = {
  Softcover: 'Softcover',
  Hardcover: 'Hardcover',
  Tophit: 'Top Hit',
  Arbeitschutz: 'Arbeitsschutz',
  Hebezeug: 'Hebetechnik und Hydraulik',
  Spanabhebung: 'Spanabhebung',
  Makita: 'Makita Maschinenkatalog',
  Munk: 'Munk Steigtechnik',
  Rau: 'RAU-Arbeitsplatzeinrichtung',
  Service: 'Serviceleistungskatalog',
  Zerspanung: 'Zerspanung',
  Custom1: 'Custom1',
  Custom2: 'Custom2',
  Custom3: 'Custom3'
}

// ============================================
// Types
// ============================================

export interface SortedCatalogs {
  Softcover: CustomerCatalog
  Hardcover: CustomerCatalog
  Tophit: CustomerCatalog
  Arbeitschutz: CustomerCatalog
  Hebezeug: CustomerCatalog
  Spanabhebung: CustomerCatalog
  Makita: CustomerCatalog
  Munk: CustomerCatalog
  Rau: CustomerCatalog
  Service: CustomerCatalog
  Zerspanung: CustomerCatalog
  Custom1: CustomerCatalog
  Custom2: CustomerCatalog
  Custom3: CustomerCatalog
}

export interface ContactCatalogTableProps {
  /** Array of customer catalogs */
  catalogs?: CustomerCatalog[]
  /** Customer contact ID for creating new catalogs */
  customerContactId: number
  /** Additional class name */
  className?: string
}

// ============================================
// Component
// ============================================

/**
 * ContactCatalogTable - Table showing all catalogs for a contact
 *
 * Displays catalog amounts for this year and last year for all catalog types.
 * Custom catalogs (Custom1-3) are only shown if they have a name.
 */
export function ContactCatalogTable({ catalogs, customerContactId, className }: ContactCatalogTableProps): JSX.Element {
  const currentYear = new Date().getFullYear()

  // Create or find catalog for a specific type and year
  const createCatalog = useCallback(
    (type: CustomerCatalogType, year: number): CustomerCatalog => {
      const found = catalogs?.find((c) => c.type === type && c.year === year)
      return found ?? new CustomerCatalog(type, customerContactId, year)
    },
    [catalogs, customerContactId]
  )

  // Sorted catalogs for this year
  const catalogsThisYear = useMemo<SortedCatalogs>(() => {
    const result = {} as SortedCatalogs
    CATALOG_TYPES.forEach((type) => {
      result[type] = createCatalog(type, currentYear)
    })
    return result
  }, [createCatalog, currentYear])

  // Sorted catalogs for last year
  const catalogsLastYear = useMemo<SortedCatalogs>(() => {
    const result = {} as SortedCatalogs
    CATALOG_TYPES.forEach((type) => {
      result[type] = createCatalog(type, currentYear - 1)
    })
    return result
  }, [createCatalog, currentYear])

  // Standard catalog types (non-custom)
  const standardTypes: CustomerCatalogType[] = [
    'Softcover',
    'Hardcover',
    'Tophit',
    'Arbeitschutz',
    'Hebezeug',
    'Spanabhebung',
    'Makita',
    'Munk',
    'Rau',
    'Service',
    'Zerspanung'
  ]

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <table className='table-fixed'>
        <thead>
          <tr>
            <th className='font-semibold w-16'>{currentYear - 1}</th>
            <th className='font-semibold w-16'>{currentYear}</th>
            <th className='text-left'></th>
          </tr>
        </thead>
        <tbody>
          {/* Standard catalogs */}
          {standardTypes.map((type) => (
            <CatalogInfoRow
              key={type}
              label={CATALOG_LABELS[type]}
              thisYearValue={catalogsThisYear[type].amount.toString()}
              lastYearValue={catalogsLastYear[type].amount.toString()}
              lastUpdatedOn={catalogsThisYear[type].lastUpdatedOn}
            />
          ))}

          {/* Custom catalogs (only if they have a name) */}
          {catalogsThisYear.Custom1.customName && (
            <CatalogInfoRow
              label={catalogsThisYear.Custom1.customName}
              thisYearValue={catalogsThisYear.Custom1.amount.toString()}
              lastYearValue={catalogsLastYear.Custom1.amount.toString()}
              lastUpdatedOn={catalogsThisYear.Custom1.lastUpdatedOn}
            />
          )}
          {catalogsThisYear.Custom2.customName && (
            <CatalogInfoRow
              label={catalogsThisYear.Custom2.customName}
              thisYearValue={catalogsThisYear.Custom2.amount.toString()}
              lastYearValue={catalogsLastYear.Custom2.amount.toString()}
              lastUpdatedOn={catalogsThisYear.Custom2.lastUpdatedOn}
            />
          )}
          {catalogsThisYear.Custom3.customName && (
            <CatalogInfoRow
              label={catalogsThisYear.Custom3.customName}
              thisYearValue={catalogsThisYear.Custom3.amount.toString()}
              lastYearValue={catalogsLastYear.Custom3.amount.toString()}
              lastUpdatedOn={catalogsThisYear.Custom3.lastUpdatedOn}
            />
          )}
        </tbody>
      </table>
    </div>
  )
}
