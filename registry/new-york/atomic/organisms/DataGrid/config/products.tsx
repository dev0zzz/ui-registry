'use client'

/**
 * Product Column Configurations
 *
 * Consolidated from: productColumns, variantsColumns, setsColumns, notSoldColumns, purchasedProductsColumns, topProductsColumns
 * Contains column definitions, factories, hooks, and filters for product-related grids.
 */

import { useMemo } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Eye, AlertCircle } from 'lucide-react'

import type { DataGridColumn, DataGridFilter, DataGridAction } from '../types'
import { RESTRICTED_HIDDEN_COLUMNS } from '@/hooks/useRestrictedMode'
import { admColumn, idmColumn, pvaColumn, getCustomerEntityIcon } from './sharedColumns'
import { getProductStatusVariant, getProductStatusLabel } from './statusMappings'
import type { BacklogGridDto, BacklogPositionGridDto, CustomerArticleRevenueGridDto, ProductGridDto, VertreterlagerGridDto } from '@/api/dtos/gridDtos'
import type { VariationItemGridDto } from '@/api/dtos/gridDtos/variationItemGridDto'
import type { SetItemGridDto } from '@/api/dtos/gridDtos/setItemGridDto'
import type { NotSoldProductGridDto } from '@/api/dtos/gridDtos/notSoldProductGridDto'
import type { TopProductGridDto } from '@/api/dtos/gridDtos/customerTopProductDto'
import { CustomerProductFlagOption } from '@/api/dtos/customerFlagDto'
import { FlagBadge } from '@/components/atomic/atoms/FlagBadge'
import { LastPurchaseBadge } from '@/components/atomic/atoms/LastPurchaseBadge'
import { StatusBadge } from '@/components/atomic/atoms/StatusBadge'
import { BooleanIndicator } from '@/components/atomic/atoms/BooleanIndicator'
import { ShippingStatusBadge } from '@/components/atomic/atoms/ShippingStatusBadge'
import { WarningBadge } from '@/components/atomic/atoms/WarningBadge'
import { Dash } from '@/components/atomic/atoms/Dash'
import { EntityIcon, getEntityColorClasses } from '@/components/atomic/atoms/EntityIcon'
import { CopyableLink } from '@/components/atomic/atoms/CopyableLink'
import { formatSpiralProductNumber, formatPrice } from '@/utilities/format'
import { formatDate } from '@/utilities/date'
import { useAuthContext } from '@/contexts/AuthContext'
import { canReadPermissions } from '@/models/permissionType'
import { renderProductName, renderCurrency, renderNumericWithLink } from '../utils/cellRenderers'
import { EmployeePopoverWithData } from '@/components/atomic/organisms/EmployeePopoverWithData'

// =============================================================================
// PRODUCT
// =============================================================================

// ============================================
// Types
// ============================================

export type ProductGridRow = ProductGridDto

// ============================================
// Base Columns
// ============================================

export const baseProductColumns: DataGridColumn<ProductGridRow>[] = [
  {
    field: 'imgUrl',
    header: '',
    width: 36,
    pinned: 'left',
    sortable: false,
    type: 'image',
    image: {
      getSrc: (row) => row.imgUrl,
      getProductId: (row) => row.id,
      size: 'xs',
      showCount: false
    }
  },
  {
    field: 'id',
    header: 'Artikel-Nr.',
    width: 110,
    pinned: 'left',
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/info/product/${row.id}`,
      internal: true,
      valueFormatter: (value) => formatSpiralProductNumber(String(value)),
      entityIcon: 'product'
    }
  },
  {
    field: 'name',
    header: 'Artikelbezeichnung',
    minWidth: 180,
    flex: 1
  },
  {
    field: 'status',
    header: 'Artikelstatus',
    width: 155,
    type: 'status',
    status: {
      label: (value) => getProductStatusLabel(String(value)),
      variant: (value) => getProductStatusVariant(String(value))
    }
  },
  {
    field: 'inventory',
    header: 'Verfügbar',
    width: 75,
    type: 'number'
  },
  {
    field: 'neededStockDifference',
    header: 'Rückstand',
    width: 80,
    type: 'number',
    render: (value, row) => {
      const val = Number(value)
      if (val > 0) {
        return (
          <Link
            href={`/backlogs?activeTab=positionen&f_artNr=${row.id}`}
            prefetch={false}
            className='text-warning font-semibold hover:underline'
          >
            {val}
          </Link>
        )
      }
      return <span className='text-muted-foreground'>—</span>
    }
  },
  {
    field: 'ordered',
    header: 'Bestellt',
    width: 70,
    type: 'number'
  },
  {
    field: 'productResponsibleId',
    header: 'PVA',
    width: 80,
    type: 'employeePopover',
    employeePopover: { entityIcon: 'pva' }
  },
  {
    field: 'besteller',
    header: 'Besteller',
    width: 80,
    type: 'employeePopover',
    employeePopover: { entityIcon: 'pva' }
  },
  {
    field: 'supplierId',
    header: 'Lief.-Nr.',
    width: 75,
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/info/supplier/${row.supplierId}`,
      internal: true,
      entityIcon: 'supplier'
    }
  },
  {
    field: 'supplierArticleNumber',
    header: 'Lief.-Art.-Nr.',
    autoWidth: true,
    type: 'copyable',
    copyable: { entityIcon: 'supplierArticleNumber' }
  },
  {
    field: 'supplierCountryOfOrigin',
    header: 'UL',
    width: 40
  },
  {
    field: 'gross',
    header: 'Brutto',
    width: 80,
    type: 'currency'
  },
  {
    field: 'roa',
    header: 'ROA',
    width: 55,
    type: 'percent',
    percent: { decimals: 1 }
  },
  {
    field: 'aRoa',
    header: 'AROA',
    width: 55,
    type: 'percent',
    percent: { decimals: 1 }
  },
  {
    field: 'discounted',
    header: 'Aktion',
    width: 80,
    type: 'currency'
  },
  {
    field: 'catalog',
    header: 'Katalog',
    width: 70,
    render: (value) => {
      const val = String(value ?? '')
      return val && val !== 'X-000' ? val : <span className='text-muted-foreground'>—</span>
    }
  },
  {
    field: 'sellStatus',
    header: 'Verkauf',
    width: 65,
    type: 'boolean',
    align: 'center'
  },
  {
    field: 'orderStatus',
    header: 'Einkauf',
    width: 65,
    type: 'boolean',
    align: 'center'
  },
  {
    field: 'lastMonth',
    header: 'VKM',
    width: 120,
    type: 'currency',
    render: (value, row) => {
      const amount = Number(value)
      const count = row.lastMonthCount
      if (!amount && !count) return <Dash size='sm' />
      const formatted = amount?.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' }) ?? '—'
      return count ? `${formatted} (${count}x)` : formatted
    }
  },
  {
    field: 'currentYear',
    header: 'VKJ',
    width: 120,
    type: 'currency',
    render: (value, row) => {
      const amount = Number(value)
      const count = row.currentYearCount
      if (!amount && !count) return <Dash size='sm' />
      const formatted = amount?.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' }) ?? '—'
      return count ? `${formatted} (${count}x)` : formatted
    }
  },
  {
    field: 'familyNumber',
    header: 'Familie-Nr.',
    autoWidth: true,
    type: 'copyable',
    copyable: { entityIcon: 'family' }
  },
  {
    field: 'family',
    header: 'Familie',
    autoWidth: true
  },
  {
    field: 'last12MonthIncome',
    header: '12M Umsatz',
    width: 95,
    type: 'currency'
  },
  {
    field: 'last12MonthMargin',
    header: '12M ROA',
    width: 75,
    type: 'percent',
    percent: { decimals: 0 }
  },
  {
    field: 'bom',
    header: 'Satztyp',
    width: 85,
    render: (value) => {
      switch (value) {
        case '1':
          return 'Satztyp 1'
        case '2':
          return 'Satztyp 2'
        default:
          return <span className='text-muted-foreground'>–</span>
      }
    }
  },
  {
    field: 'shopGroupHierarchy',
    header: 'Warengruppe',
    autoWidth: true,
    render: (_value, row) => (row.shopGroupName ? row.shopGroupName : <Dash size='sm' />)
  },
  {
    field: 'shopGroupId',
    header: 'WG-ID',
    width: 70
  },
  {
    field: 'snpflicht',
    header: 'SN-Pflicht',
    width: 80,
    type: 'boolean',
    align: 'center',
    render: (value) => <BooleanIndicator value={value as boolean | 'J' | '1'} />
  },
  {
    field: 'kzBeschaffung',
    header: 'Auftragsb.',
    width: 85,
    type: 'boolean',
    align: 'center',
    render: (value) => <BooleanIndicator value={value as boolean | 'J' | '1'} />
  },
  {
    field: 'previousItemId',
    header: 'Vorgänger',
    width: 100,
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/info/product/${row.previousItemId}`,
      internal: true,
      valueFormatter: (value) => formatSpiralProductNumber(String(value)),
      entityIcon: 'product'
    }
  },
  {
    field: 'nextItemId',
    header: 'Nachfolger',
    width: 100,
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/info/product/${row.nextItemId}`,
      internal: true,
      valueFormatter: (value) => formatSpiralProductNumber(String(value)),
      entityIcon: 'product'
    }
  },
  {
    field: 'block',
    header: 'Sperrgrund',
    autoWidth: true
  },
  {
    field: 'createdAt',
    header: 'Geburtsdatum',
    width: 100,
    type: 'date'
  }
]

// ============================================
// Column Factory
// ============================================

export interface CreateProductColumnsOptions {
  canSeeOriginPrice?: boolean
  actions?: DataGridAction<ProductGridRow>[]
  isCompact?: boolean
  isRestrictedMode?: boolean
}

export function createProductColumns({
  canSeeOriginPrice = false,
  actions = [],
  isCompact = false,
  isRestrictedMode = false
}: CreateProductColumnsOptions = {}): DataGridColumn<ProductGridRow>[] {
  let columns = [...baseProductColumns]

  if (isRestrictedMode) {
    columns = columns.filter((col) => !RESTRICTED_HIDDEN_COLUMNS.includes(col.field as (typeof RESTRICTED_HIDDEN_COLUMNS)[number]))
  }

  if (canSeeOriginPrice && !isRestrictedMode) {
    const insertIndex = columns.findIndex((col) => col.field === 'gross')
    if (insertIndex !== -1) {
      columns.splice(insertIndex, 0, {
        field: 'est',
        header: 'Einstand',
        width: 80,
        type: 'currency'
      })
    }
  }

  if (actions.length > 0) {
    columns.push({
      field: 'actions' as keyof ProductGridRow,
      header: '',
      type: 'actions',
      actions,
      pinned: 'right'
    })
  }

  if (isCompact) {
    const compactFields = [
      'imgUrl',
      'id',
      'name',
      'status',
      'inventory',
      'neededStockDifference',
      'ordered',
      'productResponsibleId',
      'besteller',
      'supplierId',
      'supplierArticleNumber',
      'est',
      'gross',
      'roa',
      'discounted',
      'aRoa',
      'sellStatus',
      'orderStatus',
      'lastMonth',
      'currentYear',
      'actions'
    ]
    columns = columns.filter((col) => compactFields.includes(String(col.field)))
  }

  return columns
}

// ============================================
// Default Actions
// ============================================

export function createProductActions(onViewDetails: (row: ProductGridRow) => void): DataGridAction<ProductGridRow>[] {
  return [
    {
      icon: Eye,
      label: 'Details ansehen',
      onClick: onViewDetails
    }
  ]
}

// ============================================
// Filters
// ============================================

export const PRODUCT_STATUS_OPTIONS = [
  { value: 'Verkaufsartikel', label: 'Verkaufsartikel' },
  { value: 'Shop Artikel', label: 'Shop Artikel' },
  { value: 'Aktiv', label: 'Aktiv' },
  { value: 'Kein Verkaufsartikel', label: 'Kein Verkaufsartikel' },
  { value: 'Shop gesperrt', label: 'Shop gesperrt' },
  { value: 'Inaktiv', label: 'Inaktiv' },
  { value: 'Gelöscht', label: 'Gelöscht' },
  { value: 'TOP', label: 'TOP' }
]

export const INVENTORY_STATUS_OPTIONS = [
  { value: 'Verfügbare_Artikel', label: 'Verfügbare Artikel' },
  { value: 'Alle', label: 'Alle' }
]

// Year options for "Artikel seit" filter (current year + 4 previous years)
const currentYear = new Date().getFullYear()
export const PRODUCT_CREATED_YEAR_OPTIONS = Array.from({ length: 5 }, (_, i) => {
  const year = currentYear - i
  return { value: year.toString(), label: year.toString() }
})

export const productFilters: DataGridFilter[] = [
  {
    id: 'status',
    label: 'Status',
    field: 'status',
    type: 'select',
    options: PRODUCT_STATUS_OPTIONS,
    defaultValue: 'Aktiv'
  },
  {
    id: 'inventoryStatus',
    label: 'Lagerstatus',
    field: 'inventoryStatus',
    type: 'select',
    options: INVENTORY_STATUS_OPTIONS,
    defaultValue: 'Alle'
  },
  {
    id: 'printMediaIds',
    label: 'Katalog',
    field: 'printMediaIds',
    type: 'multiselect',
    // Options are loaded dynamically via filterOptionsLoader
    options: [],
    placeholder: 'Kataloge filtern...'
  },
  {
    id: 'createdAt',
    label: 'Artikel seit',
    field: 'createdAt',
    type: 'select',
    options: PRODUCT_CREATED_YEAR_OPTIONS,
    placeholder: 'Jahr wählen...'
  }
]

// ============================================
// Columns Hook
// ============================================

export interface UseProductColumnsOptions {
  isCompact?: boolean
  canSeeOriginPrice?: boolean
}

export function useProductColumns({
  isCompact = false,
  canSeeOriginPrice: canSeeOriginPriceProp
}: UseProductColumnsOptions = {}): DataGridColumn<ProductGridRow>[] {
  const router = useRouter()
  const { haveAccess } = useAuthContext()

  const canSeeOriginPrice = useMemo(
    () => canSeeOriginPriceProp ?? haveAccess('OriginPrice', canReadPermissions),
    [canSeeOriginPriceProp, haveAccess]
  )

  const actions = useMemo<DataGridAction<ProductGridRow>[]>(
    () => [
      {
        icon: Eye,
        label: 'Details ansehen',
        onClick: (row) => router.push(`/info/product/${row.id}`)
      }
    ],
    [router]
  )

  const columns = useMemo(
    () => createProductColumns({ canSeeOriginPrice, actions, isCompact }),
    [canSeeOriginPrice, actions, isCompact]
  )

  return columns
}

// =============================================================================
// VARIANTS
// =============================================================================

// ============================================
// Types
// ============================================

export type VariantGridRow = VariationItemGridDto

// ============================================
// Base Columns
// ============================================

export const baseVariantColumns: DataGridColumn<VariantGridRow>[] = [
  {
    field: 'imgUrl',
    header: '',
    width: 36,
    pinned: 'left',
    sortable: false,
    type: 'image',
    image: {
      getSrc: (row) => row.imgUrl,
      getProductId: (row) => row.id,
      size: 'xs',
      showCount: false
    }
  },
  {
    field: 'id',
    header: 'Artikel-Nr.',
    width: 120,
    pinned: 'left',
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/info/product/${row.id}`,
      internal: true,
      entityIcon: 'product'
    },
    cellClassName: 'font-semibold'
  },
  {
    field: 'name',
    header: 'Artikelbezeichnung',
    minWidth: 200,
    maxWidth: 420,
    flex: 1,
    render: (value) => renderProductName(value)
  },
  {
    field: 'status',
    header: 'Status',
    width: 100,
    render: (value) => <StatusBadge status={value as string | undefined} preset='entity' />
  },
  {
    field: 'property',
    header: 'Merkmal 1',
    width: 120
  },
  {
    field: 'property2',
    header: 'Merkmal 2',
    width: 120,
    cellClassName: 'font-semibold'
  },
  {
    field: 'availableAmount',
    header: 'Verfügbar',
    width: 90,
    type: 'number',
    render: (value) => {
      const val = Number(value)
      if (!val || val <= 0) {
        return <Dash size='sm' />
      }
      return val
    }
  },
  {
    field: 'orderedAmount',
    header: 'Bestellt',
    width: 90,
    type: 'number',
    render: (value) => {
      const val = Number(value)
      if (!val || val <= 0) {
        return <Dash size='sm' />
      }
      return val
    }
  },
  {
    field: 'shippingInfo',
    header: 'Versandinfo',
    width: 130,
    render: (value) => <ShippingStatusBadge status={value as string | undefined} />
  },
  {
    field: 'itemHead',
    header: 'Kopfartikel-Nr.',
    width: 120
  },
  {
    field: 'description',
    header: 'Kopfartikel-Beschreibung',
    minWidth: 150,
    flex: 1
  }
]

// ============================================
// Column Factory
// ============================================

export interface CreateVariantColumnsOptions {
  currentProductId?: string
  actions?: DataGridAction<VariantGridRow>[]
}

export function createVariantColumns({
  actions = []
}: CreateVariantColumnsOptions = {}): DataGridColumn<VariantGridRow>[] {
  const columns = [...baseVariantColumns]

  if (actions.length > 0) {
    columns.push({
      field: 'actions' as keyof VariantGridRow,
      header: '',
      type: 'actions',
      actions,
      width: 60,
      pinned: 'right'
    })
  }

  return columns
}

// ============================================
// Filters
// ============================================

export const VARIANT_STATUS_OPTIONS = [
  { value: 'Aktiv', label: 'Aktiv' },
  { value: 'Inaktiv', label: 'Inaktiv' },
  { value: 'Gelöscht', label: 'Gelöscht' },
  { value: 'Alle', label: 'Alle' }
]

export const variantFilters: DataGridFilter[] = [
  {
    id: 'status',
    label: 'Status',
    field: 'status',
    type: 'select',
    options: VARIANT_STATUS_OPTIONS,
    defaultValue: 'Aktiv'
  }
]

// =============================================================================
// SETS
// =============================================================================

// ============================================
// Filters
// ============================================

export const SET_STATUS_OPTIONS = [
  { value: 'Aktiv', label: 'Aktiv' },
  { value: 'Inaktiv', label: 'Inaktiv' },
  { value: 'Gelöscht', label: 'Gelöscht' },
  { value: 'Alle', label: 'Alle' }
]

export const setFilters: DataGridFilter[] = [
  {
    id: 'status',
    label: 'Status',
    field: 'status',
    type: 'select',
    options: SET_STATUS_OPTIONS,
    defaultValue: 'Aktiv'
  }
]

// ============================================
// Types
// ============================================

export type SetGridRow = SetItemGridDto

// ============================================
// Base Columns
// ============================================

export const baseSetColumns: DataGridColumn<SetGridRow>[] = [
  {
    field: 'imgUrl',
    header: '',
    width: 36,
    pinned: 'left',
    sortable: false,
    type: 'image',
    image: {
      getSrc: (row) => row.imgUrl,
      getProductId: (row) => row.id,
      size: 'xs',
      showCount: false
    }
  },
  {
    field: 'id',
    header: 'Artikel-Nr.',
    width: 120,
    pinned: 'left',
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/info/product/${row.id}`,
      internal: true,
      entityIcon: 'product'
    },
    cellClassName: 'font-semibold'
  },
  {
    field: 'name',
    header: 'Artikelbezeichnung',
    minWidth: 200,
    maxWidth: 420,
    flex: 1,
    render: (value) => renderProductName(value)
  },
  {
    field: 'productAmountInSet',
    header: 'Enthalten',
    width: 90,
    type: 'number',
    autoWidth: false
  },
  {
    field: 'availableAmount',
    header: 'Verfügbar',
    width: 90,
    align: 'right',
    autoWidth: false,
    render: (value) => {
      const strValue = String(value ?? '')
      if (!strValue) return <Dash size='sm' />
      const isZero = strValue === '0' || value === 0
      if (isZero) {
        return <span className='text-warning font-semibold'>{strValue}</span>
      }
      return strValue
    }
  },
  {
    field: 'orderedAmount',
    header: 'Bestellt',
    width: 90,
    align: 'right',
    autoWidth: false,
    render: (value) => {
      const strValue = String(value ?? '')
      if (!strValue || strValue === '0') {
        return <Dash size='sm' />
      }
      return strValue
    }
  },
  {
    field: 'neededStockDifference',
    header: 'Rückstand',
    width: 80,
    type: 'number',
    render: (value, row) => {
      const val = Number(value)
      if (val > 0) {
        return (
          <Link
            href={`/backlogs?activeTab=positionen&f_artNr=${row.id}`}
            prefetch={false}
            className='text-warning font-semibold hover:underline'
          >
            {val}
          </Link>
        )
      }
      return <Dash size='sm' />
    }
  },
  {
    field: 'status',
    header: 'Status',
    width: 155,
    align: 'right',
    type: 'status',
    status: {
      label: (value) => getProductStatusLabel(String(value)),
      variant: (value) => getProductStatusVariant(String(value))
    }
  }
]

// ============================================
// Column Factory
// ============================================

export interface CreateSetColumnsOptions {
  actions?: DataGridAction<SetGridRow>[]
}

export function createSetColumns({ actions = [] }: CreateSetColumnsOptions = {}): DataGridColumn<SetGridRow>[] {
  const columns = [...baseSetColumns]

  if (actions.length > 0) {
    columns.push({
      field: 'actions' as keyof SetGridRow,
      header: '',
      type: 'actions',
      actions,
      width: 60,
      pinned: 'right'
    })
  }

  return columns
}

// =============================================================================
// NOT SOLD
// =============================================================================

// ============================================
// Types
// ============================================

export type NotSoldGridRow = NotSoldProductGridDto

// ============================================
// Status Options
// ============================================

export const NOT_SOLD_STATUS_OPTIONS = [
  { value: 'Ausstehend', label: 'Ausstehend' },
  { value: 'Vorgemerkt', label: 'Vorgemerkt' },
  { value: 'Markiert', label: 'Besprochen' },
  { value: 'Ignoriert', label: 'Ignoriert' },
  { value: 'Alle', label: 'Alle' }
]

export const NOT_SOLD_MONTHS_OPTIONS = [
  { value: '3M', label: 'Letzte 3 Monate' },
  { value: '6M', label: 'Letzte 6 Monate' },
  { value: '9M', label: 'Letzte 9 Monate' },
  { value: '12M', label: 'Letzte 12 Monate' },
  { value: '18M', label: 'Letzte 18 Monate' }
]

// ============================================
// Base Columns
// ============================================

const notSoldYear = new Date().getFullYear()

export const baseNotSoldColumns: DataGridColumn<NotSoldGridRow>[] = [
  {
    field: 'id',
    header: 'Kunden-Nr.',
    width: 110,
    pinned: 'left',
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/info/customer/${row.id}`,
      internal: true,
      entityIcon: (value) => getCustomerEntityIcon(value)
    },
    cellClassName: (row: NotSoldGridRow) =>
      row.flagReason === CustomerProductFlagOption.Flagged ? '!bg-success-200 font-semibold' : 'font-semibold'
  },
  {
    field: 'customerName',
    header: 'Kundenname',
    minWidth: 150,
    maxWidth: 420,
    flex: 1,
    render: (value) => {
      if (!value) return <Dash size='sm' />
      return <span className='h-full flex items-center whitespace-normal'>{String(value)}</span>
    }
  },
  {
    field: 'imgUrl',
    header: '',
    width: 36,
    pinned: 'left',
    sortable: false,
    type: 'image',
    image: {
      getSrc: (row) => row.imgUrl,
      getProductId: (row) => row.productId,
      size: 'xs',
      showCount: false
    },
    cellClassName: (row: NotSoldGridRow) =>
      row.flagReason === CustomerProductFlagOption.Flagged ? '!bg-success-200' : undefined
  },
  {
    field: 'productId',
    header: 'Artikel-Nr.',
    width: 120,
    pinned: 'left',
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/info/product/${row.productId}`,
      internal: true,
      entityIcon: 'product'
    },
    cellClassName: (row: NotSoldGridRow) =>
      row.flagReason === CustomerProductFlagOption.Flagged ? '!bg-success-200 font-semibold' : 'font-semibold'
  },
  {
    field: 'productName',
    header: 'Artikelbezeichnung',
    minWidth: 200,
    maxWidth: 420,
    flex: 1,
    render: (value) => renderProductName(value)
  },
  {
    field: 'family',
    header: 'Familie-Nr.',
    width: 90
  },
  {
    field: 'familyName',
    header: 'Familie',
    minWidth: 120,
    flex: 1
  },
  {
    field: 'lastPurchaseDate',
    header: 'Letzter Kauf',
    width: 110,
    type: 'date'
  },
  {
    field: 'lastPurchaseAge',
    header: 'Kaufalter',
    width: 80,
    sortable: false,
    render: (_value, row) => <LastPurchaseBadge date={row.lastPurchaseDate} />,
    cellClassName: (row: NotSoldGridRow) =>
      row.flagReason === CustomerProductFlagOption.Flagged ? '!bg-success-200' : undefined
  },
  {
    field: 'totalSum',
    header: 'Kaufpreis',
    width: 90,
    align: 'right',
    render: (value) => {
      if (value == null || value === 0) return <Dash size='sm' />
      return <span className='text-success font-semibold'>{formatPrice(Number(value))} &euro;</span>
    }
  },
  {
    field: 'flagReason',
    header: 'Markierung',
    width: 120,
    render: (value) => <FlagBadge flag={(value as CustomerProductFlagOption) ?? CustomerProductFlagOption.None} />
  },
  {
    field: 'supplierId',
    header: 'Lieferant-Nr.',
    width: 100,
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/info/supplier/${row.supplierId}`,
      internal: true,
      entityIcon: 'supplier'
    }
  },
  {
    field: 'supplierName',
    header: 'Lieferant',
    minWidth: 120,
    flex: 1,
    type: 'copyable'
  },
  admColumn<NotSoldGridRow>(),
  idmColumn<NotSoldGridRow>(),
  {
    field: 'salesGroup',
    header: 'VKG',
    width: 60
  },
  {
    field: 'region',
    header: 'Region',
    width: 70
  },
  {
    field: 'currentYear',
    header: notSoldYear.toString(),
    width: 70,
    align: 'right'
  },
  {
    field: 'lastYear',
    header: (notSoldYear - 1).toString(),
    width: 70,
    align: 'right'
  },
  {
    field: 'twoYearsAgo',
    header: (notSoldYear - 2).toString(),
    width: 70,
    align: 'right'
  },
  {
    field: 'comment',
    header: 'Notiz',
    minWidth: 100,
    maxWidth: 300,
    flex: 1
  },
  {
    field: 'reason',
    header: 'Grund',
    minWidth: 100,
    maxWidth: 300,
    flex: 1
  },
  {
    field: 'updatedByName',
    header: 'Bearbeitet von',
    width: 140
  },
  {
    field: 'updatedAt',
    header: 'Bearbeitet',
    width: 110,
    type: 'date'
  }
]

// ============================================
// Column Factory
// ============================================

export interface CreateNotSoldColumnsOptions {
  hideCustomerColumns?: boolean
  hideProductColumns?: boolean
  hideSupplierColumns?: boolean
  actions?: DataGridAction<NotSoldGridRow>[]
}

export function createNotSoldColumns({
  hideCustomerColumns = false,
  hideProductColumns = false,
  hideSupplierColumns = false,
  actions = []
}: CreateNotSoldColumnsOptions = {}): DataGridColumn<NotSoldGridRow>[] {
  let columns = [...baseNotSoldColumns]

  if (hideCustomerColumns) {
    const customerFields = ['id', 'customerName']
    columns = columns.filter((col) => !customerFields.includes(String(col.field)))
  }

  if (hideProductColumns) {
    const productFields = ['imgUrl', 'productId', 'productName']
    columns = columns.filter((col) => !productFields.includes(String(col.field)))
  }

  if (hideSupplierColumns) {
    const supplierFields = ['supplierId', 'supplierName']
    columns = columns.filter((col) => !supplierFields.includes(String(col.field)))
  }

  if (actions.length > 0) {
    columns.push({
      field: 'actions' as keyof NotSoldGridRow,
      header: '',
      type: 'actions',
      actions,
      width: 80,
      pinned: 'right'
    })
  }

  return columns
}

// ============================================
// Filters
// ============================================

export const notSoldFilters: DataGridFilter[] = [
  {
    id: 'status',
    label: 'Status',
    field: 'status',
    type: 'select',
    options: NOT_SOLD_STATUS_OPTIONS,
    defaultValue: 'Ausstehend'
  },
  {
    id: 'months',
    label: 'Zeitraum',
    field: 'months',
    type: 'select',
    options: NOT_SOLD_MONTHS_OPTIONS,
    defaultValue: '6M'
  },
  {
    id: 'printMediaIds',
    label: 'Katalog',
    field: 'printMediaIds',
    type: 'multiselect',
    // Options are loaded dynamically via filterOptionsLoader
    options: [],
    placeholder: 'Kataloge filtern...'
  }
]

export interface CreateNotSoldFiltersOptions {
  canShowVKGroups?: boolean
}

export function createNotSoldFilters({ canShowVKGroups = false }: CreateNotSoldFiltersOptions = {}): DataGridFilter[] {
  const filters: DataGridFilter[] = [...notSoldFilters]

  if (canShowVKGroups) {
    filters.push({
      id: 'showVKGroups',
      label: 'Verkaufsgruppe anzeigen',
      field: 'showVKGroups',
      type: 'boolean',
      defaultValue: false
    })
  }

  filters.push({
    id: 'fetchAllData',
    label: 'Alle Daten laden',
    field: 'fetchAllData',
    type: 'boolean',
    defaultValue: false
  })

  return filters
}

// =============================================================================
// PURCHASED PRODUCTS
// =============================================================================

// ============================================
// Types
// ============================================

export interface PurchasedProductGridRow {
  id: string
  assigmentId: string
  imgUrl: string
  name: string
  stock: number
  orderedAmount?: number
  orderDeliveryDate?: Date
  isBlocked: boolean
  nextProductId?: string
  type: string
  origin: string
  quantity: number
  price: number
  costPrice: number
  customerPrice: number
  status: string
  date: Date
  purchaseCostPrice: number
}

// ============================================
// Helper Functions
// ============================================

const formatNumber = (value: number): string => {
  return value.toLocaleString('de-DE')
}

// ============================================
// Base Columns
// ============================================

export const basePurchasedProductColumns: DataGridColumn<PurchasedProductGridRow>[] = [
  {
    field: 'imgUrl',
    header: '',
    width: 36,
    pinned: 'left',
    sortable: false,
    type: 'image',
    image: {
      getSrc: (row) => row.imgUrl,
      getProductId: (row) => row.id,
      size: 'xs',
      showCount: false
    }
  },
  {
    field: 'id',
    header: 'Art.-Nr.',
    width: 100,
    pinned: 'left',
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/info/product/${row.id}`,
      internal: true,
      entityIcon: 'product'
    },
    render: (value, row) => {
      const colorClasses = getEntityColorClasses('product')
      return (
        <span className='inline-flex items-center gap-1'>
          <EntityIcon entityType='product' size='sm' className={colorClasses.text} />
          <CopyableLink href={`/info/product/${row.id}`} size='sm' internal copyValue={String(value)}>
            {String(value)}
          </CopyableLink>
          {row.isBlocked && (
            <span title='Artikel gesperrt'>
              <AlertCircle className='h-3 w-3 text-destructive' />
            </span>
          )}
        </span>
      )
    }
  },
  {
    field: 'name',
    header: 'Bezeichnung',
    minWidth: 200,
    flex: 1,
    type: 'copyable',
    cellClassName: 'font-medium'
  },
  {
    field: 'type',
    header: 'Typ',
    width: 100,
    type: 'badge',
    badgeVariant: (value) => {
      const t = String(value).toLowerCase()
      if (t === 'artikel' || t === 'product') return 'default'
      if (t === 'variante') return 'info'
      if (t === 'set') return 'secondary'
      return 'outline'
    }
  },
  {
    field: 'origin',
    header: 'Herkunft',
    width: 100,
    type: 'badge',
    badgeVariant: (value) => {
      const o = String(value).toLowerCase()
      if (o === 'auftrag' || o === 'contract') return 'success'
      if (o === 'angebot' || o === 'offer') return 'warning'
      return 'secondary'
    }
  },
  {
    field: 'date',
    header: 'Datum',
    width: 110,
    type: 'date',
    align: 'center'
  },
  {
    field: 'quantity',
    header: 'Menge',
    width: 80,
    type: 'number',
    render: (value) => formatNumber(Number(value) || 0)
  },
  {
    field: 'price',
    header: 'Preis',
    width: 100,
    type: 'currency',
    render: (value) => formatPrice(Number(value) || 0)
  },
  {
    field: 'customerPrice',
    header: 'Kundenpreis',
    width: 110,
    type: 'currency',
    render: (value) => formatPrice(Number(value) || 0)
  },
  {
    field: 'costPrice',
    header: 'EK',
    width: 100,
    type: 'currency',
    hidden: true,
    render: (value) => formatPrice(Number(value) || 0)
  },
  {
    field: 'purchaseCostPrice',
    header: 'Kauf-EK',
    width: 100,
    type: 'currency',
    hidden: true,
    render: (value) => formatPrice(Number(value) || 0)
  },
  {
    field: 'stock',
    header: 'Bestand',
    width: 90,
    type: 'number',
    render: (value) => {
      const stockVal = Number(value) || 0
      const color = stockVal > 0 ? '' : 'text-muted-foreground'
      return <span className={color}>{formatNumber(stockVal)}</span>
    }
  },
  {
    field: 'orderedAmount',
    header: 'Bestellt',
    width: 90,
    type: 'number',
    hidden: true,
    render: (value) => {
      if (!value) return <span className='text-muted-foreground'>—</span>
      return formatNumber(Number(value))
    }
  },
  {
    field: 'orderDeliveryDate',
    header: 'Lieferdatum',
    width: 110,
    type: 'date',
    align: 'center',
    hidden: true
  },
  {
    field: 'status',
    header: 'Status',
    width: 100,
    type: 'badge',
    badgeVariant: (value) => {
      const s = String(value).toLowerCase()
      if (s === 'aktiv' || s === 'active') return 'success'
      if (s === 'inaktiv' || s === 'inactive') return 'secondary'
      if (s === 'gesperrt' || s === 'blocked') return 'destructive'
      return 'outline'
    }
  },
  {
    field: 'nextProductId',
    header: 'Nachfolger',
    width: 100,
    hidden: true,
    type: 'copyableLink',
    copyableLink: {
      href: (row) => (row.nextProductId ? `/info/product/${row.nextProductId}` : ''),
      internal: true,
      entityIcon: 'product'
    },
    render: (value, row) => {
      if (!value) return <Dash size='sm' />
      const colorClasses = getEntityColorClasses('product')
      return (
        <span className='inline-flex items-center gap-1'>
          <EntityIcon entityType='product' size='sm' className={colorClasses.text} />
          <CopyableLink href={`/info/product/${row.nextProductId}`} size='sm' internal copyValue={String(value)}>
            {String(value)}
          </CopyableLink>
        </span>
      )
    }
  }
]

// ============================================
// Column Factory
// ============================================

export interface CreatePurchasedProductColumnsOptions {
  actions?: DataGridAction<PurchasedProductGridRow>[]
  hideCustomerColumns?: boolean
  isCompact?: boolean
  isRestrictedMode?: boolean
}

export function createPurchasedProductColumns({
  actions = [],
  isCompact = false,
  isRestrictedMode = false
}: CreatePurchasedProductColumnsOptions = {}): DataGridColumn<PurchasedProductGridRow>[] {
  let columns = [...basePurchasedProductColumns]

  if (isRestrictedMode) {
    columns = columns.filter((col) => !RESTRICTED_HIDDEN_COLUMNS.includes(col.field as (typeof RESTRICTED_HIDDEN_COLUMNS)[number]))
  }

  if (actions.length > 0) {
    columns.push({
      field: 'actions' as keyof PurchasedProductGridRow,
      header: '',
      type: 'actions',
      actions,
      width: 50,
      pinned: 'right'
    })
  }

  if (isCompact) {
    const compactFields = ['imgUrl', 'id', 'name', 'type', 'date', 'quantity', 'price', 'actions']
    columns = columns.filter((col) => compactFields.includes(String(col.field)))
  }

  return columns
}

// =============================================================================
// TOP PRODUCTS
// =============================================================================

// ============================================
// Types
// ============================================

export type TopProductGridRow = TopProductGridDto

// ============================================
// Base Columns
// ============================================

export const baseTopProductColumns: DataGridColumn<TopProductGridRow>[] = [
  {
    field: 'imgUrl',
    header: '',
    width: 36,
    pinned: 'left',
    sortable: false,
    type: 'image',
    image: {
      getSrc: (row) => row.imgUrl,
      getProductId: (row) => row.id,
      size: 'xs',
      showCount: false
    }
  },
  {
    field: 'id',
    header: 'Artikel-Nr.',
    width: 120,
    pinned: 'left',
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/info/product/${row.id}`,
      internal: true,
      entityIcon: 'product'
    },
    cellClassName: 'font-semibold'
  },
  {
    field: 'name',
    header: 'Artikelbezeichnung',
    minWidth: 200,
    maxWidth: 420,
    flex: 1,
    render: (value) => renderProductName(value)
  },
  {
    field: 'isBlocked',
    header: 'Warnhinweis',
    width: 110,
    render: (value) => <WarningBadge show={value as boolean} />
  },
  {
    field: 'totalQuantity',
    header: 'Gesamtmenge',
    width: 120,
    type: 'countUnit',
    countUnit: { unit: ' x' },
    render: (value) => {
      const val = Number(value)
      if (!val || val <= 0) return <Dash size='sm' />
      return `${val} x`
    }
  },
  {
    field: 'totalIncome',
    header: 'Umsatz',
    width: 120,
    type: 'currency',
    render: (value) => {
      const val = Number(value)
      if (!val || val <= 0) return <Dash size='sm' />
      return formatPrice(val)
    }
  },
  {
    field: 'positionCount',
    header: 'Auftragszeilen',
    width: 130,
    type: 'countUnit',
    countUnit: { unit: ' x' },
    render: (value) => {
      const val = Number(value)
      if (!val || val <= 0) return <Dash size='sm' />
      return `${val} x`
    }
  },
  {
    field: 'lastPurchaseDate',
    header: 'Zuletzt verkauft',
    width: 130,
    type: 'date',
    render: (value) => {
      if (!value) return <Dash size='sm' />
      return formatDate(String(value))
    }
  },
  {
    field: 'price',
    header: 'Preis',
    width: 100,
    type: 'currency',
    render: (value) => {
      const val = Number(value)
      if (!val || val <= 0) return <Dash size='sm' />
      return formatPrice(val)
    }
  },
  {
    field: 'discount',
    header: 'Rabatt',
    width: 80,
    type: 'percent',
    render: (value) => {
      const val = Number(value)
      if (!val) return <Dash size='sm' />
      return `${val}%`
    }
  },
  {
    field: 'specialDiscount',
    header: 'Sonderrabatt',
    width: 110,
    type: 'percent',
    render: (value) => {
      const val = Number(value)
      if (!val) return <Dash size='sm' />
      return `${val}%`
    }
  }
]

// ============================================
// Column Factory
// ============================================

export interface CreateTopProductColumnsOptions {
  hideCustomerColumns?: boolean
  hideSupplierColumns?: boolean
  actions?: DataGridAction<TopProductGridRow>[]
}

export function createTopProductColumns({
  hideCustomerColumns = false,
  hideSupplierColumns = false,
  actions = []
}: CreateTopProductColumnsOptions = {}): DataGridColumn<TopProductGridRow>[] {
  const columns = [...baseTopProductColumns]

  if (!hideCustomerColumns) {
    columns.splice(3, 0, {
      field: 'customerId',
      header: 'Kunden-Nr.',
      width: 100,
      type: 'copyableLink',
      copyableLink: {
        href: (row) => `/info/customer/${row.customerId}`,
        internal: true,
        entityIcon: (value) => getCustomerEntityIcon(value)
      }
    })
  }

  if (!hideSupplierColumns) {
    columns.splice(hideCustomerColumns ? 3 : 4, 0, {
      field: 'supplierId',
      header: 'Lieferant',
      width: 100,
      type: 'copyableLink',
      copyableLink: {
        href: (row) => `/info/supplier/${row.supplierId}`,
        internal: true,
        entityIcon: 'supplier'
      }
    })
  }

  if (actions.length > 0) {
    columns.push({
      field: 'actions' as keyof TopProductGridRow,
      header: '',
      type: 'actions',
      actions,
      width: 60,
      pinned: 'right'
    })
  }

  return columns
}

// ============================================
// Sort Options
// ============================================

export const TOP_PRODUCT_SORT_OPTIONS = [
  { value: 'Umsatz', label: 'Umsatz' },
  { value: 'Gesamtmenge', label: 'Gesamtmenge' },
  { value: 'Auftragszeilen', label: 'Auftragszeilen' }
]

// ============================================
// Filters
// ============================================

export const topProductFilters: DataGridFilter[] = [
  {
    id: 'printMediaIds',
    label: 'Katalog',
    field: 'printMediaIds',
    type: 'multiselect',
    // Options are loaded dynamically via filterOptionsLoader
    options: [],
    placeholder: 'Kataloge filtern...'
  }
]

// =============================================================================
// CUSTOMER PRICES
// =============================================================================

// ============================================
// Types
// ============================================

export interface CustomerPriceGridRow {
  /** Composite ID (customerId-productId) for DataGrid compatibility */
  id: string
  customerId: string
  productId: string
  productName: string
  price: number | null
  rabatt: number | null
  priceType: string | null
  validFrom: string | null
  validTo: string | null
  lastPurchasePrice: number | null
  lastPurchaseDate: string | null
  companyGroupId: string | null
}

// ============================================
// Status Options
// ============================================

export const CUSTOMER_PRICE_TYPE_OPTIONS = [
  { value: 'Alle', label: 'Alle Preistypen' },
  { value: 'Aktion', label: 'Aktion' },
  { value: 'Spezial', label: 'Spezial' },
  { value: 'Normal', label: 'Normal' }
]

export const CUSTOMER_PRICE_VALIDITY_OPTIONS = [
  { value: 'Alle', label: 'Alle' },
  { value: 'active', label: 'Aktiv (gültig)' },
  { value: 'expired', label: 'Abgelaufen' },
  { value: 'future', label: 'Zukünftig' }
]

// ============================================
// Base Columns
// ============================================

export const baseCustomerPriceColumns: DataGridColumn<CustomerPriceGridRow>[] = [
  {
    field: 'productId',
    header: 'Artikel-Nr.',
    width: 120,
    pinned: 'left',
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/info/product/${row.productId}`,
      internal: true,
      valueFormatter: (value) => formatSpiralProductNumber(String(value)),
      entityIcon: 'product'
    },
    cellClassName: 'font-semibold'
  },
  {
    field: 'productName',
    header: 'Artikelbezeichnung',
    minWidth: 200,
    maxWidth: 420,
    flex: 1,
    render: (value) => renderProductName(value)
  },
  {
    field: 'price',
    header: 'Kundenpreis',
    width: 110,
    type: 'currency',
    render: (value) => {
      const val = Number(value)
      if (!val) return <Dash size='sm' />
      return formatPrice(val)
    }
  },
  {
    field: 'validFrom',
    header: 'Gültig ab',
    width: 110,
    type: 'date',
    render: (value) => {
      if (!value) return <Dash size='sm' />
      return formatDate(String(value))
    }
  },
  {
    field: 'validTo',
    header: 'Gültig bis',
    width: 110,
    type: 'date',
    render: (value) => {
      if (!value) return <Dash size='sm' />
      return formatDate(String(value))
    }
  },
  {
    field: 'lastPurchasePrice',
    header: 'Letzter Kauf',
    width: 110,
    type: 'currency',
    hidden: true, // Hidden for performance - data not loaded by default
    render: (value) => {
      const val = Number(value)
      if (!val) return <Dash size='sm' />
      return formatPrice(val)
    }
  },
  {
    field: 'lastPurchaseDate',
    header: 'Kaufdatum',
    width: 110,
    type: 'date',
    hidden: true, // Hidden for performance - data not loaded by default
    render: (value) => {
      if (!value) return <Dash size='sm' />
      return formatDate(String(value))
    }
  },
  {
    field: 'companyGroupId',
    header: 'Konzern',
    width: 90,
    type: 'copyableLink',
    copyableLink: {
      href: (row) => (row.companyGroupId ? `/info/customer/${row.companyGroupId}` : ''),
      internal: true,
      entityIcon: 'companyGroup'
    },
    render: (value) => {
      if (!value) return <Dash size='sm' />
      return String(value)
    }
  }
]

// ============================================
// Column Factory
// ============================================

export interface CreateCustomerPriceColumnsOptions {
  actions?: DataGridAction<CustomerPriceGridRow>[]
}

export function createCustomerPriceColumns({
  actions = []
}: CreateCustomerPriceColumnsOptions = {}): DataGridColumn<CustomerPriceGridRow>[] {
  const columns = [...baseCustomerPriceColumns]

  if (actions.length > 0) {
    columns.push({
      field: 'actions' as keyof CustomerPriceGridRow,
      header: '',
      type: 'actions',
      actions,
      width: 60,
      pinned: 'right'
    })
  }

  return columns
}

// ============================================
// Filters
// ============================================

export const customerPriceFilters: DataGridFilter[] = [
  {
    id: 'validity',
    label: 'Gültigkeit',
    field: 'validity',
    type: 'select',
    options: CUSTOMER_PRICE_VALIDITY_OPTIONS,
    defaultValue: 'active' // Default: nur aktive/gültige Preise anzeigen
  }
]

// =============================================================================
// CUSTOMER DISCOUNTS
// =============================================================================

// ============================================
// Types
// ============================================

export interface CustomerDiscountGridRow {
  /** Composite ID (customerId-groupCode) for DataGrid compatibility */
  id: string
  customerId: string
  groupCode: string
  groupName: string | null
  groupType: string | null
  discount: number | null
  validFrom: string | null
  validTo: string | null
}

// ============================================
// Status Options
// ============================================

export const CUSTOMER_DISCOUNT_GROUP_TYPE_OPTIONS = [
  { value: 'Alle', label: 'Alle Typen' },
  { value: 'Familie', label: 'Familie' },
  { value: 'Rabattgruppe', label: 'Rabattgruppe' }
]

export const CUSTOMER_DISCOUNT_VALIDITY_OPTIONS = [
  { value: 'Alle', label: 'Alle' },
  { value: 'active', label: 'Aktiv (gültig)' },
  { value: 'expired', label: 'Abgelaufen' },
  { value: 'future', label: 'Zukünftig' }
]

// ============================================
// Base Columns
// ============================================

export const baseCustomerDiscountColumns: DataGridColumn<CustomerDiscountGridRow>[] = [
  {
    field: 'groupCode',
    header: 'Gruppen-Code',
    width: 130,
    pinned: 'left',
    cellClassName: 'font-semibold'
  },
  {
    field: 'groupName',
    header: 'Bezeichnung',
    minWidth: 200,
    maxWidth: 420,
    flex: 1,
    render: (value) => {
      if (!value) return <Dash size='sm' />
      return String(value)
    }
  },
  {
    field: 'groupType',
    header: 'Typ',
    width: 120,
    type: 'badge',
    badgeVariant: (value) => {
      const t = String(value).toLowerCase()
      if (t === 'familie') return 'info'
      if (t === 'rabattgruppe') return 'secondary'
      return 'outline'
    }
  },
  {
    field: 'discount',
    header: 'Rabatt',
    width: 100,
    type: 'percent',
    render: (value) => {
      const val = Number(value)
      if (!val) return <Dash size='sm' />
      return `${val.toFixed(2)}%`
    }
  },
  {
    field: 'validFrom',
    header: 'Gültig ab',
    width: 110,
    type: 'date',
    render: (value) => {
      if (!value) return <Dash size='sm' />
      return formatDate(String(value))
    }
  },
  {
    field: 'validTo',
    header: 'Gültig bis',
    width: 110,
    type: 'date',
    render: (value) => {
      if (!value) return <Dash size='sm' />
      return formatDate(String(value))
    }
  }
]

// ============================================
// Column Factory
// ============================================

export interface CreateCustomerDiscountColumnsOptions {
  actions?: DataGridAction<CustomerDiscountGridRow>[]
}

export function createCustomerDiscountColumns({
  actions = []
}: CreateCustomerDiscountColumnsOptions = {}): DataGridColumn<CustomerDiscountGridRow>[] {
  const columns = [...baseCustomerDiscountColumns]

  if (actions.length > 0) {
    columns.push({
      field: 'actions' as keyof CustomerDiscountGridRow,
      header: '',
      type: 'actions',
      actions,
      width: 60,
      pinned: 'right'
    })
  }

  return columns
}

// ============================================
// Filters
// ============================================

export const customerDiscountFilters: DataGridFilter[] = [
  {
    id: 'groupType',
    label: 'Gruppentyp',
    field: 'groupType',
    type: 'select',
    options: CUSTOMER_DISCOUNT_GROUP_TYPE_OPTIONS,
    defaultValue: 'Alle'
  },
  {
    id: 'validity',
    label: 'Gültigkeit',
    field: 'validity',
    type: 'select',
    options: CUSTOMER_DISCOUNT_VALIDITY_OPTIONS,
    defaultValue: 'active' // Default: nur aktive/gültige Rabatte anzeigen
  }
]

// =============================================================================
// BACKLOGS (Rückstände)
// =============================================================================

// ============================================
// Types
// ============================================

export type BacklogGridRow = BacklogGridDto

// ============================================
// Status Options
// ============================================

export const BACKLOG_STATUS_OPTIONS = [
  { value: 'Aktiv', label: 'Aktiv' },
  { value: 'Alle', label: 'Alle' }
]

// ============================================
// Base Columns
// ============================================

export const baseBacklogColumns: DataGridColumn<BacklogGridRow>[] = [
  {
    field: 'imgUrl',
    header: '',
    width: 36,
    pinned: 'left',
    sortable: false,
    type: 'image',
    image: {
      getSrc: (row) => row.imgUrl,
      getProductId: (row) => row.id,
      size: 'xs',
      showCount: false
    }
  },
  {
    field: 'id',
    header: 'Artikel-Nr.',
    width: 110,
    pinned: 'left',
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/info/product/${row.id}`,
      internal: true,
      entityIcon: 'product'
    },
    cellClassName: 'font-semibold'
  },
  {
    field: 'name',
    header: 'Bezeichnung',
    minWidth: 200,
    maxWidth: 420,
    flex: 1,
    render: (value) => renderProductName(value)
  },
  {
    field: 'neededStockDifference',
    header: 'Rückstand',
    width: 90,
    type: 'number',
    render: (value, row) => {
      const val = Number(value)
      if (val > 0) {
        return (
          <Link
            href={`/backlogs?activeTab=positionen&f_artNr=${row.id}`}
            prefetch={false}
            className='text-warning font-semibold hover:underline'
          >
            {val}
          </Link>
        )
      }
      return <Dash size='sm' />
    }
  },
  {
    field: 'inventory',
    header: 'Verfügbar',
    width: 75,
    align: 'right',
    autoWidth: false,
    render: (value) => {
      const strValue = String(value ?? '')
      if (!strValue) return <Dash size='sm' />
      const isZero = strValue === '0' || value === 0
      if (isZero) {
        return <span className='text-warning font-semibold'>{strValue}</span>
      }
      return strValue
    }
  },
  {
    field: 'ordered',
    header: 'Bestellt',
    width: 70,
    align: 'right',
    autoWidth: false,
    render: (value) => {
      const strValue = String(value ?? '')
      if (!strValue || strValue === '0') {
        return <Dash size='sm' />
      }
      return strValue
    }
  },
  {
    field: 'productResponsibleId',
    header: 'PVA',
    width: 80,
    type: 'employeePopover',
    employeePopover: { entityIcon: 'pva' }
  },
  {
    field: 'besteller',
    header: 'Besteller',
    width: 80,
    type: 'employeePopover',
    employeePopover: { entityIcon: 'pva' }
  },
  {
    field: 'supplierId',
    header: 'Lief.-Nr.',
    width: 75,
    type: 'copyableLink',
    copyableLink: {
      href: (row) => (row.supplierId ? `/info/supplier/${row.supplierId}` : ''),
      internal: true,
      entityIcon: 'supplier'
    }
  },
  {
    field: 'slBestand',
    header: 'SL-Bestand',
    width: 90,
    type: 'number',
    align: 'right'
  },
  {
    field: 'slBestellt',
    header: 'SL-Bestellt',
    width: 90,
    type: 'number',
    align: 'right'
  },
  {
    field: 'nachbestellung',
    header: 'Nachbest.',
    width: 90,
    type: 'number',
    align: 'right'
  },
  {
    field: 'lieferdatum',
    header: 'Lieferdatum',
    width: 100,
    type: 'date'
  },
  {
    field: 'status',
    header: 'Status',
    width: 155,
    align: 'right',
    type: 'status',
    status: {
      label: (value) => getProductStatusLabel(String(value)),
      variant: (value) => getProductStatusVariant(String(value))
    }
  }
]

// ============================================
// Column Factory
// ============================================

export interface CreateBacklogColumnsOptions {
  actions?: DataGridAction<BacklogGridRow>[]
}

export function createBacklogColumns({
  actions = []
}: CreateBacklogColumnsOptions = {}): DataGridColumn<BacklogGridRow>[] {
  const columns = [...baseBacklogColumns]

  if (actions.length > 0) {
    columns.push({
      field: 'actions' as keyof BacklogGridRow,
      header: '',
      type: 'actions',
      actions,
      width: 60,
      pinned: 'right'
    })
  }

  return columns
}

// ============================================
// Filters
// ============================================

export const backlogFilters: DataGridFilter[] = [
  {
    id: 'status',
    label: 'Status',
    field: 'status',
    type: 'select',
    options: BACKLOG_STATUS_OPTIONS,
    defaultValue: 'Aktiv'
  }
]

// =============================================================================
// BACKLOG POSITIONS (Rückstands-Positionen)
// =============================================================================

// ============================================
// Types
// ============================================

export type BacklogPositionGridRow = BacklogPositionGridDto

// ============================================
// Status Options
// ============================================

export const BACKLOG_POSITION_STATUS_OPTIONS = [
  { value: 'Aktiv', label: 'Aktiv' },
  { value: 'Alle', label: 'Alle' }
]

// ============================================
// Base Columns
// ============================================

export const baseBacklogPositionColumns: DataGridColumn<BacklogPositionGridRow>[] = [
  // Pinned left
  {
    field: 'imgUrl',
    header: '',
    width: 36,
    pinned: 'left',
    sortable: false,
    type: 'image',
    image: {
      getSrc: (row) => row.imgUrl,
      getProductId: (row) => row.artNr,
      size: 'xs',
      showCount: false
    }
  },
  {
    field: 'artNr',
    header: 'Artikel-Nr.',
    width: 110,
    pinned: 'left',
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/info/product/${row.artNr}`,
      internal: true,
      entityIcon: 'product',
      valueFormatter: (value) => formatSpiralProductNumber(String(value))
    },
    cellClassName: 'font-semibold'
  },
  // Legacy-aligned columns
  {
    field: 'artName',
    header: 'Bezeichnung',
    minWidth: 180,
    flex: 1,
    render: (value) => {
      const name = String(value ?? '')
      return <span className='whitespace-normal'>{name}</span>
    }
  },
  {
    field: 'aufkNr',
    header: 'Auftrag',
    width: 100,
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/contracts/${row.aufkNr}`,
      internal: true,
      entityIcon: 'contract'
    }
  },
  {
    field: 'aufpNr',
    header: 'Pos.',
    width: 55
  },
  {
    field: 'aufaCd',
    header: 'Auftragsart',
    width: 80
  },
  {
    field: 'aufkDtauftrag',
    header: 'Datum',
    width: 100,
    type: 'date'
  },
  {
    field: 'preis',
    header: 'Preis/Stk',
    width: 90,
    type: 'currency'
  },
  {
    field: 'rbt',
    header: 'Rabatt',
    width: 80,
    type: 'number',
    align: 'right'
  },
  {
    field: 'kopfrbt',
    header: 'Kopfrabatt',
    width: 80,
    type: 'number',
    align: 'right'
  },
  {
    field: 'verfuegbar',
    header: 'Verfügbar',
    width: 80,
    type: 'number',
    align: 'right'
  },
  {
    field: 'auflMenge',
    header: 'Bestellt',
    width: 80,
    type: 'number',
    align: 'right'
  },
  {
    field: 'auflGeliefert',
    header: 'Geliefert',
    width: 80,
    type: 'number',
    render: (value) => {
      const val = Number(value)
      if (!val) return <Dash size='sm' />
      return val
    }
  },
  {
    field: 'openQuantity',
    header: 'Offene Menge',
    width: 100,
    type: 'number',
    render: (value) => {
      const val = Number(value)
      if (val > 0) {
        return <span className='text-warning font-semibold'>{val}</span>
      }
      return <Dash size='sm' />
    }
  },
  {
    field: 'lieferdatum',
    header: 'Lieferdatum',
    width: 100,
    type: 'date',
    render: (value) => {
      if (!value) return <Dash size='sm' />
      const date = new Date(String(value))
      const isOverdue = date < new Date()
      const formatted = formatDate(String(value))
      if (isOverdue) return <span className='text-destructive font-semibold'>{formatted}</span>
      return formatted
    }
  },
  {
    field: 'lieferdatum2',
    header: 'Lieferdatum 2',
    width: 100,
    type: 'date',
    render: (value) => {
      if (!value) return <Dash size='sm' />
      const date = new Date(String(value))
      const isOverdue = date < new Date()
      const formatted = formatDate(String(value))
      if (isOverdue) return <span className='text-destructive font-semibold'>{formatted}</span>
      return formatted
    }
  },
  admColumn<BacklogPositionGridRow>(),
  {
    field: 'sbk',
    header: 'SB',
    width: 55
  },
  {
    field: 'kundeNr',
    header: 'Kunde',
    width: 100,
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/info/customer/${row.kundeNr}`,
      internal: true,
      entityIcon: (value) => getCustomerEntityIcon(value)
    }
  },
  {
    field: 'kundeName',
    header: 'Kundenname',
    minWidth: 150,
    flex: 1
  },
  {
    field: 'plzCd',
    header: 'PLZ',
    width: 65
  },
  {
    field: 'ort',
    header: 'Ort',
    width: 120
  },
  {
    field: 'lieferant',
    header: 'Lieferant',
    width: 100,
    type: 'copyableLink',
    copyableLink: {
      href: (row) => (row.lieferant ? `/info/supplier/${row.lieferant}` : ''),
      internal: true,
      entityIcon: 'supplier'
    }
  },
  {
    field: 'nachbestellung',
    header: 'Nachbest.',
    width: 80,
    type: 'number',
    align: 'right'
  },
  {
    field: 'slBestand',
    header: 'SL-Bestand',
    width: 90,
    type: 'number',
    align: 'right'
  },
  {
    field: 'slBestellt',
    header: 'SL-Bestellt',
    width: 90,
    type: 'number',
    align: 'right'
  },
  {
    field: 'warenempfaenger',
    header: 'WE-Nr.',
    width: 100,
    type: 'copyableLink',
    copyableLink: {
      href: (row) => (row.warenempfaenger ? `/info/customer/${row.warenempfaenger}` : ''),
      internal: true,
      entityIcon: 'customer'
    }
  },
  {
    field: 'warenempfaengerName',
    header: 'WE-Name',
    minWidth: 150,
    flex: 1
  },
  {
    field: 'warenempfaengerPlz',
    header: 'WE-PLZ',
    width: 65
  },
  {
    field: 'warenempfaengerOrt',
    header: 'WE-Ort',
    width: 120
  },
  pvaColumn<BacklogPositionGridRow>(),
  idmColumn<BacklogPositionGridRow>(),
  {
    field: 'besteller',
    header: 'Besteller',
    width: 80,
    type: 'employeePopover',
    employeePopover: { entityIcon: 'pva' }
  }
]

// ============================================
// Column Factory
// ============================================

export interface CreateBacklogPositionColumnsOptions {
  actions?: DataGridAction<BacklogPositionGridRow>[]
}

export function createBacklogPositionColumns({
  actions = []
}: CreateBacklogPositionColumnsOptions = {}): DataGridColumn<BacklogPositionGridRow>[] {
  const columns = [...baseBacklogPositionColumns]

  if (actions.length > 0) {
    columns.push({
      field: 'actions' as keyof BacklogPositionGridRow,
      header: '',
      type: 'actions',
      actions,
      width: 60,
      pinned: 'right'
    })
  }

  return columns
}

// ============================================
// Filters
// ============================================

export const backlogPositionFilters: DataGridFilter[] = [
  {
    id: 'status',
    label: 'Status',
    field: 'status',
    type: 'select',
    options: BACKLOG_POSITION_STATUS_OPTIONS,
    defaultValue: 'Aktiv'
  }
]

// =============================================================================
// VERTRETERLAGER
// =============================================================================

// ============================================
// Types
// ============================================

export type VertreterlagerGridRow = VertreterlagerGridDto

// ============================================
// Status Options
// ============================================

export const VERTRETERLAGER_STATUS_OPTIONS = [
  { value: 'Aktiv', label: 'Aktiv' },
  { value: 'Alle', label: 'Alle' }
]

// ============================================
// Base Columns
// ============================================

export const baseVertreterlagerColumns: DataGridColumn<VertreterlagerGridRow>[] = [
  {
    field: 'imgUrl',
    header: '',
    width: 36,
    pinned: 'left',
    sortable: false,
    type: 'image',
    image: {
      getSrc: (row) => row.imgUrl,
      getProductId: (row) => row.artNr,
      size: 'xs',
      showCount: false
    }
  },
  {
    field: 'artNr',
    header: 'Artikel-Nr.',
    width: 110,
    pinned: 'left',
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/info/product/${row.artNr}`,
      internal: true,
      entityIcon: 'product',
      valueFormatter: (value) => formatSpiralProductNumber(String(value))
    },
    cellClassName: 'font-semibold'
  },
  {
    field: 'name',
    header: 'Bezeichnung',
    minWidth: 200,
    maxWidth: 420,
    flex: 1,
    render: (value) => renderProductName(value)
  },
  {
    field: 'location',
    header: 'Lager',
    width: 100,
    render: (value, row) => {
      const loc = String(value ?? '')
      if (!loc || loc === '00') return <Dash />

      // 6+ digit numeric = customer number
      if (/^\d{6,}$/.test(loc)) {
        const icon = getCustomerEntityIcon(loc)
        const colorClasses = getEntityColorClasses(icon)
        return (
          <span className="inline-flex items-center gap-1">
            <EntityIcon entityType={icon} size="sm" className={colorClasses.text} />
            <CopyableLink href={`/info/customer/${loc}`} internal>
              {loc}
            </CopyableLink>
          </span>
        )
      }

      // 2-3 char code = ADM employee ID (e.g. "HW", "25", "100")
      if (/^[A-Za-z0-9]{2,3}$/.test(loc)) {
        const colorClasses = getEntityColorClasses('adm')
        return (
          <span className="inline-flex items-center gap-1">
            <EntityIcon entityType="adm" size="sm" className={colorClasses.text} />
            <EmployeePopoverWithData id={loc} size="sm" />
          </span>
        )
      }

      // Fallback: plain text with tooltip
      const locName = row.locationName
      return (
        <span title={locName || loc} className="inline-flex items-center gap-1 cursor-help">
          {loc}
        </span>
      )
    }
  },
  {
    field: 'available',
    header: 'Verfügbar',
    width: 80,
    align: 'right',
    type: 'number',
    render: (value) => {
      const val = Number(value)
      if (val <= 0) {
        return <span className='text-warning font-semibold'>{val}</span>
      }
      return val
    }
  },
  {
    field: 'bestand',
    header: 'Bestand',
    width: 75,
    align: 'right',
    type: 'number'
  },
  {
    field: 'bestellt',
    header: 'Bestellt',
    width: 75,
    align: 'right',
    type: 'number',
    render: (value) => {
      const val = Number(value)
      if (!val) return <Dash size='sm' />
      return val
    }
  },
  {
    field: 'bedarf',
    header: 'Bedarf',
    width: 75,
    align: 'right',
    type: 'number',
    render: (value) => {
      const val = Number(value)
      if (!val) return <Dash size='sm' />
      return val
    }
  },
  {
    field: 'zugeteilt',
    header: 'Zugeteilt',
    width: 80,
    align: 'right',
    type: 'number',
    render: (value) => {
      const val = Number(value)
      if (!val) return <Dash size='sm' />
      return val
    }
  },
  {
    field: 'ruckstand',
    header: 'Rückstand',
    width: 85,
    align: 'right',
    type: 'number',
    render: (value) => {
      const val = Number(value)
      if (val > 0) {
        return <span className='text-warning font-semibold'>{val}</span>
      }
      return <Dash size='sm' />
    }
  },
  {
    field: 'correctedAvailable',
    header: 'Verf. korr.',
    width: 90,
    align: 'right',
    type: 'number',
    render: (value) => {
      if (value == null) return <Dash size='sm' />
      return <span className='text-primary font-semibold'>{Number(value)}</span>
    }
  },
  {
    field: 'correctedAt',
    header: 'Korr. am',
    width: 95,
    render: (value) => {
      if (!value) return <Dash size='sm' />
      return <span className='text-muted-foreground'>{formatDate(String(value))}</span>
    }
  }
]

// ============================================
// Column Factory
// ============================================

export interface CreateVertreterlagerColumnsOptions {
  actions?: DataGridAction<VertreterlagerGridRow>[]
}

export function createVertreterlagerColumns({
  actions = []
}: CreateVertreterlagerColumnsOptions = {}): DataGridColumn<VertreterlagerGridRow>[] {
  const columns = [...baseVertreterlagerColumns]

  if (actions.length > 0) {
    columns.push({
      field: 'actions' as keyof VertreterlagerGridRow,
      header: '',
      type: 'actions',
      actions,
      width: 60,
      pinned: 'right'
    })
  }

  return columns
}

// ============================================
// Filters
// ============================================

export const vertreterlagerFilters: DataGridFilter[] = [
  {
    id: 'status',
    label: 'Status',
    field: 'status',
    type: 'select',
    options: VERTRETERLAGER_STATUS_OPTIONS,
    defaultValue: 'Aktiv'
  }
]

// =============================================================================
// CUSTOMER ARTICLE REVENUE (Artikelumsätze)
// =============================================================================

// ============================================
// Types
// ============================================

export type CustomerArticleRevenueGridRow = CustomerArticleRevenueGridDto

// ============================================
// Base Columns
// ============================================

export const baseArticleRevenueColumns: DataGridColumn<CustomerArticleRevenueGridRow>[] = [
  {
    field: 'imgUrl',
    header: '',
    width: 36,
    pinned: 'left',
    sortable: false,
    type: 'image',
    image: {
      getSrc: (row) => row.imgUrl,
      getProductId: (row) => row.id,
      size: 'xs',
      showCount: false
    }
  },
  {
    field: 'id',
    header: 'Artikel-Nr.',
    width: 120,
    pinned: 'left',
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/info/product/${row.id}`,
      internal: true,
      valueFormatter: (value) => formatSpiralProductNumber(String(value)),
      entityIcon: 'product'
    }
  },
  {
    field: 'name',
    header: 'Bezeichnung',
    width: 220,
    pinned: 'left'
  },
  // Current year
  {
    field: 'revenue0',
    header: String(currentYear),
    width: 120,
    type: 'currency',
    render: (value, row) => {
      if ((value == null || value === '' || value === 0) && !row.quantity0) return <Dash size='sm' />
      return renderCurrency(value)
    },
    cellClassName: '!pr-0',
    headerClassName: '!pr-0'
  },
  {
    field: 'quantity0',
    header: 'Menge',
    width: 70,
    type: 'number',
    render: (value) => renderNumericWithLink(value),
    cellClassName: '!pl-0',
    headerClassName: '!pl-0'
  },
  // Last year
  {
    field: 'revenue1',
    header: String(currentYear - 1),
    width: 120,
    type: 'currency',
    render: (value, row) => {
      if ((value == null || value === '' || value === 0) && !row.quantity1) return <Dash size='sm' />
      return renderCurrency(value)
    },
    cellClassName: '!pr-0',
    headerClassName: '!pr-0'
  },
  {
    field: 'quantity1',
    header: 'Menge',
    width: 70,
    type: 'number',
    render: (value) => renderNumericWithLink(value),
    cellClassName: '!pl-0',
    headerClassName: '!pl-0'
  },
  // Two years ago
  {
    field: 'revenue2',
    header: String(currentYear - 2),
    width: 120,
    type: 'currency',
    render: (value, row) => {
      if ((value == null || value === '' || value === 0) && !row.quantity2) return <Dash size='sm' />
      return renderCurrency(value)
    },
    cellClassName: '!pr-0',
    headerClassName: '!pr-0'
  },
  {
    field: 'quantity2',
    header: 'Menge',
    width: 70,
    type: 'number',
    render: (value) => renderNumericWithLink(value),
    cellClassName: '!pl-0',
    headerClassName: '!pl-0'
  },
  // Three years ago
  {
    field: 'revenue3',
    header: String(currentYear - 3),
    width: 120,
    type: 'currency',
    render: (value, row) => {
      if ((value == null || value === '' || value === 0) && !row.quantity3) return <Dash size='sm' />
      return renderCurrency(value)
    },
    cellClassName: '!pr-0',
    headerClassName: '!pr-0'
  },
  {
    field: 'quantity3',
    header: 'Menge',
    width: 70,
    type: 'number',
    render: (value) => renderNumericWithLink(value),
    cellClassName: '!pl-0',
    headerClassName: '!pl-0'
  }
]

// ============================================
// Column Factory
// ============================================

export interface CreateArticleRevenueColumnsOptions {
  actions?: DataGridAction<CustomerArticleRevenueGridRow>[]
  onRevenueCellClick?: (articleId: string, year: number) => void
}

export function createArticleRevenueColumns({
  actions = [],
  onRevenueCellClick
}: CreateArticleRevenueColumnsOptions = {}): DataGridColumn<CustomerArticleRevenueGridRow>[] {
  const columns = onRevenueCellClick
    ? baseArticleRevenueColumns.map((col) => {
        const revenueMatch = typeof col.field === 'string' && col.field.match(/^(revenue|quantity)(\d)$/)
        if (!revenueMatch) return col
        const yearOffset = Number(revenueMatch[2])
        const year = currentYear - yearOffset
        return {
          ...col,
          render: (value: unknown, row: CustomerArticleRevenueGridRow) => {
            const num = typeof value === 'number' ? value : parseFloat(String(value ?? ''))
            const hasValue = !isNaN(num) && num > 0
            const isRevenue = col.field.toString().startsWith('revenue')
            // Show dash when both revenue and quantity are empty/0
            if (isRevenue && !hasValue) {
              const qtyField = `quantity${revenueMatch[2]}` as keyof CustomerArticleRevenueGridRow
              if (!row[qtyField]) return <Dash size='sm' />
            }
            const content = isRevenue ? renderCurrency(value) : renderNumericWithLink(value)

            if (!hasValue) return content
            return (
              <button
                type='button'
                className='cursor-pointer hover:text-primary'
                onClick={(e) => {
                  e.stopPropagation()
                  onRevenueCellClick(row.id, year)
                }}
              >
                {content}
              </button>
            )
          }
        }
      })
    : [...baseArticleRevenueColumns]

  if (actions.length > 0) {
    columns.push({
      field: 'actions' as keyof CustomerArticleRevenueGridRow,
      header: '',
      type: 'actions',
      actions,
      width: 60,
      pinned: 'right'
    })
  }

  return columns
}
