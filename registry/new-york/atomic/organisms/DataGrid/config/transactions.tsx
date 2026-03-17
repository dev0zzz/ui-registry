'use client'

import type { ReactNode } from 'react'
import { Eye, Check } from 'lucide-react'

import type { DataGridColumn, DataGridFilter, DataGridAction, BadgeVariantFn } from '../types'
import { RESTRICTED_HIDDEN_COLUMNS } from '@/hooks/useRestrictedMode'
import { admColumn, idmColumn, admColumnWithField, companyGroupColumn, getCustomerEntityIcon } from './sharedColumns'
import {
  getPositionStatusVariant,
  getApprovalStatusVariant,
  getApprovalStatusLabel,
  getOfferStatusVariant as getOfferStatusVariantBase,
  getOfferPositionStatusVariant as getOfferPositionStatusVariantBase
} from './statusMappings'
import { getCurrency, formatSpiralProductNumber } from '@/utilities/format'
import { formatDate, isDateBeforeToday, YEARS_WithLast12Months, MONTHS, getDefaultYearFilter } from '@/utilities/date'
import { Badge } from '@/components/atomic/atoms/Badge'
import { StatusBadge } from '@/components/atomic/atoms/StatusBadge'
import { Dash } from '@/components/atomic/atoms/Dash'
import { CopyableLink } from '@/components/atomic/atoms/CopyableLink'
import { CopyableText } from '@/components/atomic/atoms/CopyableText'
// EntityIcon types are used indirectly via entityIcon column config
import { renderProductName } from '../utils/cellRenderers'

import type { OrderGridDto } from '@/api/dtos/gridDtos/orderGridDto'
import type { OrderPositionGridDto } from '@/api/dtos/gridDtos/orderPositionGridDto'
import type { SaleGridDto, ExtendedSpiralOfferPositionsGridDto } from '@/api/dtos/gridDtos'

// ============================================
// TYPES
// ============================================

// Order
export type OrderGridRow = OrderGridDto

// Order Position
export type OrderPositionGridRow = OrderPositionGridDto

// Sales
export type SaleGridRow = SaleGridDto

// Contract
export interface ContractGridRow {
  id: string
  createdAt?: string
  type: string
  customerNr: string
  customerName: string
  adm: string
  idm: string
  costPrice?: number
  contractValue?: number
  discount?: number
  roa?: number
  currency?: string
  approvalStatus?: string
  origin?: string
  orderReference?: string
  invoiceIds?: string
  deliveryNoteIds?: string
  region?: string
  salesGroup?: string
  positionCount: number
}

export interface ContractPositionGridRow {
  id: string
  contractId: string
  position: string
  productId: string
  produktBezeichnung: string
  adm: string
  quantity: number
  price: number
  dicount: number
  totalPrice: number
  costPrice: number
  createdAt: Date | string
  contractValue: number
  customerId: string
  invoiceId: string
  deliveryNoteId: string
  contractType: string
}

// Spiral Offer
export interface SpiralOfferGridRow {
  id: string
  angebotWert: number
  auftragNr?: string
  auftragWert?: number
  art?: string
  aufkDtauftrag?: Date
  idm: string
  adm: string
  region: string
  salesGroup: string
  adrNr?: string
  adrAdresse1?: string
  adrAdresse2?: string
  adrAdresse5?: string
  plzCd?: string
  adrOrt?: string
  aufkKzangebot?: string
  lastSyncedAt?: string
  validTo?: string
  createdAt?: string
  companyId?: string
  currency: string
  isCancelled?: boolean
  positionCount: number
}

// Spiral Offer Position
export type SpiralOfferPositionGridRow = ExtendedSpiralOfferPositionsGridDto

// ============================================
// STATUS OPTIONS
// ============================================

// Order Status
export const ORDER_STATUS_OPTIONS = [
  { value: 'Alle', label: 'Alle' },
  { value: 'E', label: 'Erfasst' },
  { value: 'D', label: 'Versendet' },
  { value: 'B', label: 'Bestätigt' },
  { value: 'L', label: 'Teil-/Geliefert' },
  { value: 'A', label: 'Abgebrochen' }
]

// Sales Origin
export const ORIGIN_OPTIONS = [
  { value: 'Alle', label: 'Alle' },
  { value: 'SPI', label: 'SPI' },
  { value: 'APP', label: 'APP' },
  { value: 'WEB', label: 'WEB' },
  { value: 'EXT', label: 'EXT' },
  { value: 'SERVICE', label: 'SERVICE' },
  { value: 'TABLET', label: 'TABLET' }
]

// Contract Status
export const CONTRACT_STATUS_OPTIONS = [
  { value: 'Alle', label: 'Alle' },
  { value: 'Gesperrt für Kommission', label: 'Gesperrt für Kommission' },
  { value: 'Freigegeben', label: 'Freigegeben' },
  { value: 'Manuell', label: 'Manuell' },
  { value: 'Offene Fakturen', label: 'Offene Fakturen' },
  { value: 'Fakturiert', label: 'Fakturiert' }
]

export const CONTRACT_ORIGIN_OPTIONS = [
  { value: 'Alle', label: 'Alle' },
  { value: 'SPI', label: 'SPI' },
  { value: 'APP', label: 'APP' },
  { value: 'WEB', label: 'WEB' },
  { value: 'EXT', label: 'EXT' },
  { value: 'SERVICE', label: 'SERVICE' },
  { value: 'TABLET', label: 'TABLET' }
]

export const CONTRACT_POSITION_STATUS_OPTIONS = [
  { value: 'Alle', label: 'Alle' },
  { value: 'Fakturiert', label: 'Fakturiert' },
  { value: 'Nicht Fakturiert', label: 'Nicht Fakturiert' },
  { value: 'Hat Lieferschein', label: 'Hat Lieferschein' },
  { value: 'Hat kein Lieferschein', label: 'Hat kein Lieferschein' }
]

// Spiral Offer Status
export const OFFER_STATUS_OPTIONS = [
  { value: 'Alle', label: 'Alle' },
  { value: 'Offen', label: 'Offen' },
  { value: 'Angenommen', label: 'Angenommen' },
  { value: 'Teilweise angenommen', label: 'Teilweise angenommen' },
  { value: 'Abgelehnt', label: 'Abgelehnt' },
  { value: 'Abgelaufen', label: 'Abgelaufen' },
  { value: 'Storniert', label: 'Storniert' }
]

export const OFFER_POSITION_STATUS_OPTIONS = [
  { value: 'Alle', label: 'Alle' },
  { value: 'Aktiv', label: 'Aktiv' },
  { value: 'Storniert', label: 'Storniert' },
  { value: 'Angebot Offen', label: 'Angebot Offen' },
  { value: 'Angebot Angenommen', label: 'Angebot Angenommen' },
  { value: 'Angebot Teilweise Angenommen', label: 'Angebot Teilweise Angenommen' },
  { value: 'Angebot Abgelehnt', label: 'Angebot Abgelehnt' }
]

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Renders a currency value with dynamic currency symbol.
 * Uses getCurrency() to determine the symbol based on currency code.
 */
function renderCurrencyValue(value?: number, currency?: string): ReactNode {
  if (value === undefined || value === null) {
    return <Dash size='sm' />
  }
  return (
    <span>
      {getCurrency(currency)} {value.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
    </span>
  )
}

function renderPercentage(value?: number): ReactNode {
  if (value === undefined || value === null || value === 0) {
    return <span className='text-muted-foreground'>—</span>
  }
  return `${value}%`
}

// Spiral Offer Status
const determineOfferStatus = (row: SpiralOfferGridRow): string => {
  if (row.isCancelled) {
    return 'Storniert'
  } else if (isDateBeforeToday(row.validTo) && row.aufkKzangebot === '1') {
    return 'Abgelaufen'
  }

  switch (row.aufkKzangebot) {
    case '1':
      return 'Offen'
    case '2':
      return 'Angenommen'
    case '3':
      return 'Abgelehnt'
    case '4':
      return 'Teilweise angenommen'
    default:
      return 'Unbekannt'
  }
}

const getOfferStatusVariant: BadgeVariantFn<SpiralOfferGridRow> = (_value, row) => {
  const status = determineOfferStatus(row)
  return getOfferStatusVariantBase(status)
}

// Spiral Offer Position Status
const getOfferPositionStatus = (row: SpiralOfferPositionGridRow): string => {
  const isDeleted = row.aufpMenge === 0
  return isDeleted ? 'Storniert' : 'Aktiv'
}

const getOfferPositionStatusVariant: BadgeVariantFn<SpiralOfferPositionGridRow> = (_value, row) => {
  const status = getOfferPositionStatus(row)
  return getOfferPositionStatusVariantBase(status)
}

// ============================================
// ORDER COLUMNS
// ============================================

export const baseOrderColumns: DataGridColumn<OrderGridRow>[] = [
  // Order ID
  {
    field: 'id',
    header: 'Bestell-Nr.',
    width: 120,
    pinned: 'left',
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/orders/${row.id}`,
      internal: true,
      entityIcon: 'order'
    },
    cellClassName: 'font-semibold'
  },
  // Created Date
  {
    field: 'createdDate',
    header: 'Bestellt am',
    width: 100,
    type: 'date'
  },
  // Last Updated Date
  {
    field: 'lastUpdatedDate',
    header: 'Letzte Änderung',
    width: 120,
    type: 'date'
  },
  // Shipping Date
  {
    field: 'shippingDate',
    header: 'Best. Liefertermin',
    width: 120,
    type: 'date'
  },
  // Ordered By
  {
    field: 'orderedBy',
    header: 'Bestellt von',
    width: 120,
    type: 'employeePopover',
    employeePopover: { entityIcon: 'pva' }
  },
  // Supplier ID
  {
    field: 'supplierId',
    header: 'Lieferant-Nr.',
    width: 110,
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/info/supplier/${row.supplierId}`,
      internal: true,
      entityIcon: 'supplier'
    },
    cellClassName: 'font-semibold'
  },
  // Supplier Name
  {
    field: 'supplierName',
    header: 'Lieferant',
    minWidth: 150,
    flex: 1
  },
  // Status
  {
    field: 'status',
    header: 'Status',
    width: 100,
    render: (value) => <StatusBadge status={String(value ?? '')} preset='order' />
  },
  // Inventory ID
  {
    field: 'inventoryId',
    header: 'Lager-Nr.',
    width: 80
  },
  // Position Count
  {
    field: 'positionCount',
    header: 'Positionen',
    width: 90,
    type: 'number'
  },
  // Discount
  {
    field: 'discount',
    header: 'Rabatt',
    width: 80,
    align: 'right',
    cellClassName: 'tabular-nums',
    render: (value) => {
      const val = Number(value)
      return val ? `${val}%` : <Dash size='sm' />
    }
  },
  // Order Value
  {
    field: 'orderValue',
    header: 'Bestellwert',
    width: 110,
    type: 'currency'
  },
  // Next Confirmed Shipping Date
  {
    field: 'nextConfirmedShippingDate',
    header: 'Best. Liefertermin',
    width: 130,
    type: 'date'
  }
]

export interface CreateOrderColumnsOptions {
  hideSupplierColumns?: boolean
  actions?: DataGridAction<OrderGridRow>[]
}

export function createOrderColumns({
  hideSupplierColumns = false,
  actions = []
}: CreateOrderColumnsOptions = {}): DataGridColumn<OrderGridRow>[] {
  let columns = [...baseOrderColumns]

  if (hideSupplierColumns) {
    const supplierFields = ['supplierId', 'supplierName']
    columns = columns.filter((col) => !supplierFields.includes(String(col.field)))
  }

  if (actions.length > 0) {
    columns.push({
      field: 'actions' as keyof OrderGridRow,
      header: '',
      type: 'actions',
      actions,
      width: 60,
      pinned: 'right'
    })
  }

  return columns
}

export const orderFilters: DataGridFilter[] = [
  {
    id: 'status',
    label: 'Status',
    field: 'status',
    type: 'select',
    options: ORDER_STATUS_OPTIONS,
    defaultValue: 'Alle'
  }
]

// ============================================
// ORDER POSITION COLUMNS
// ============================================

export interface CreateOrderPositionColumnsOptions {
  actions?: DataGridAction<OrderPositionGridRow>[]
}

export function createOrderPositionColumns({
  actions = []
}: CreateOrderPositionColumnsOptions = {}): DataGridColumn<OrderPositionGridRow>[] {
  const columns: DataGridColumn<OrderPositionGridRow>[] = [
    // Product Image
    {
      field: 'productImg',
      header: '',
      width: 36,
      pinned: 'left',
      sortable: false,
      type: 'image',
      image: {
        getSrc: (row) => row.productImg,
        getProductId: (row) => row.productId,
        size: 'xs',
        showCount: false
      }
    },
    // Position
    {
      field: 'position',
      header: 'Position',
      width: 80,
      pinned: 'left',
      render: (value) => <span className='font-semibold'>{String(value ?? '')}</span>
    },
    // Artikel-Nr.
    {
      field: 'productId',
      header: 'Artikel-Nr.',
      width: 110,
      type: 'copyableLink',
      copyableLink: {
        href: (row) => `/info/product/${row.productId}`,
        internal: true,
        entityIcon: 'product'
      }
    },
    // Status
    {
      field: 'status',
      header: 'Status',
      width: 110,
      render: (value) => (
        <Badge variant={getPositionStatusVariant(String(value ?? ''))} size='sm'>
          {String(value ?? '')}
        </Badge>
      )
    },
    // Artikel (Product Name)
    {
      field: 'productName',
      header: 'Artikel',
      minWidth: 180,
      maxWidth: 420,
      flex: 1,
      render: (value) => renderProductName(value)
    },
    // Menge
    {
      field: 'quantity',
      header: 'Menge',
      width: 80,
      type: 'number',
      render: (value) => <span>{String(value ?? 0)}</span>
    },
    // Best. Menge
    {
      field: 'verifiedQuantity',
      header: 'Best. Menge',
      width: 100,
      type: 'number',
      render: (value) => (value ? <span>{String(value)}</span> : <Dash size='sm' />)
    },
    // Geliefert
    {
      field: 'shippedQuantity',
      header: 'Geliefert',
      width: 90,
      type: 'number',
      render: (value) => (value ? <span>{String(value)}</span> : <Dash size='sm' />)
    },
    // Preis
    {
      field: 'originalPrice',
      header: 'Preis',
      width: 100,
      type: 'currency',
      render: (value) => renderCurrencyValue(Number(value))
    },
    // Rabatt
    {
      field: 'discount',
      header: 'Rabatt',
      width: 80,
      type: 'percent',
      render: (value) => (value ? <span>{String(value)} %</span> : <Dash size='sm' />)
    },
    // Einzelpreis
    {
      field: 'price',
      header: 'Einzelpreis',
      width: 110,
      type: 'currency',
      render: (value) => renderCurrencyValue(Number(value))
    },
    // Summe (pinned right)
    {
      field: 'total',
      header: 'Summe',
      width: 120,
      pinned: 'right',
      type: 'currency',
      render: (value) => <span className='font-semibold'>{renderCurrencyValue(Number(value))}</span>
    },
    // Kunden-Nr.
    {
      field: 'customerId',
      header: 'Kunden-Nr.',
      width: 110,
      type: 'copyableLink',
      copyableLink: {
        href: (row) => (row.customerId ? `/info/customer/${row.customerId}` : ''),
        internal: true,
        entityIcon: (value) => getCustomerEntityIcon(value)
      }
    },
    // Kunde
    {
      field: 'customerName',
      header: 'Kunde',
      width: 150
    },
    // Auftrags-Nr.
    {
      field: 'contractId',
      header: 'Auftrags-Nr.',
      width: 110,
      type: 'copyableLink',
      copyableLink: {
        href: (row) => (row.contractId ? `/contracts/${row.contractId}` : ''),
        internal: true,
        entityIcon: 'contract'
      }
    },
    // Bestätigter Liefertermin
    {
      field: 'nextConfirmedShippingDate',
      header: 'Best. Liefertermin',
      width: 140,
      type: 'date'
    }
  ]

  if (actions.length > 0) {
    columns.push({
      field: 'actions' as keyof OrderPositionGridRow,
      header: '',
      type: 'actions',
      actions,
      pinned: 'right'
    })
  }

  return columns
}

// ============================================
// SALES COLUMNS
// ============================================

export const baseSalesColumns: DataGridColumn<SaleGridRow>[] = [
  // Product Image
  {
    field: 'productImg',
    header: '',
    width: 36,
    pinned: 'left',
    sortable: false,
    type: 'image',
    image: {
      getSrc: (row) => row.productImg,
      getProductId: (row) => row.artikelNummer,
      size: 'xs',
      showCount: false
    }
  },
  // Date
  {
    field: 'datum',
    header: 'Datum',
    width: 100,
    pinned: 'left',
    type: 'date'
  },
  // Article Number
  {
    field: 'artikelNummer',
    header: 'Artikel-Nr.',
    width: 120,
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/info/product/${row.artikelNummer}`,
      internal: true,
      entityIcon: 'product',
      valueFormatter: (value) => formatSpiralProductNumber(String(value))
    },
    cellClassName: 'font-semibold'
  },
  // Product Name
  {
    field: 'productName',
    header: 'Artikelbezeichnung',
    minWidth: 200,
    maxWidth: 420,
    flex: 1,
    render: (value) => renderProductName(value)
  },
  // Verfügbar (Inventory)
  {
    field: 'inventory',
    header: 'Verfügbar',
    width: 75,
    type: 'number'
  },
  // Order Number
  {
    field: 'auftragsNummer',
    header: 'Auftrags-Nr.',
    width: 120,
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/contracts/${row.auftragsNummer}`,
      internal: true,
      entityIcon: 'salesOrder'
    },
    cellClassName: 'font-semibold'
  },
  // Order Type
  {
    field: 'aufaCd',
    header: 'ART',
    width: 60
  },
  // Origin
  {
    field: 'origin',
    header: 'Herkunft',
    width: 80
  },
  // Customer ID
  {
    field: 'customerId',
    header: 'Kunden-Nr.',
    width: 100,
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/info/customer/${row.customerId}`,
      internal: true,
      entityIcon: (value) => getCustomerEntityIcon(value)
    },
    cellClassName: 'font-semibold'
  },
  // Customer Name
  {
    field: 'name',
    header: 'Kunde',
    minWidth: 150,
    flex: 1
  },
  // Company Group
  companyGroupColumn<SaleGridRow>(),
  // ADM
  admColumn<SaleGridRow>(),
  // IDM
  idmColumn<SaleGridRow>(),
  // Region
  {
    field: 'region',
    header: 'AGR',
    width: 60
  },
  // Sales Group
  {
    field: 'salesGroup',
    header: 'VKG',
    width: 60
  },
  // Quantity
  {
    field: 'menge',
    header: 'Menge',
    width: 80,
    type: 'countUnit',
    countUnit: { unit: ' x' },
    cellClassName: 'font-semibold'
  },
  // Price
  {
    field: 'preis',
    header: 'Preis',
    width: 90,
    type: 'currency'
  },
  // Discount
  {
    field: 'rabatt',
    header: 'Rabatt',
    width: 70,
    type: 'percent',
    percent: { decimals: 0 }
  },
  // Special Discount
  {
    field: 'sonderrabatt',
    header: 'S.-Rabatt',
    width: 80,
    type: 'percent',
    percent: { decimals: 0 }
  },
  // Revenue
  {
    field: 'umsatz',
    header: 'Umsatz',
    width: 100,
    type: 'currency'
  },
  // Offer Number (Copied From)
  {
    field: 'angebotsNummer',
    header: 'Kopiert von',
    width: 120,
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/spiralOffers/${row.angebotsNummer}`,
      internal: true,
      entityIcon: 'offer'
    }
  },
  // Delivery Note Number
  {
    field: 'lskNummer',
    header: 'Lieferschein-Nr.',
    width: 120,
    render: (value) => {
      if (!value) return <Dash size='sm' />
      return <CopyableText size='sm'>{String(value)}</CopyableText>
    }
  },
  // Invoice Number
  {
    field: 'fakturenNummer',
    header: 'Fakturen-Nr.',
    width: 120,
    render: (value, row) => {
      if (!value) return <Dash size='sm' />
      return (
        <CopyableLink
          href={`https://info.spiral.co.at/faktura2.aspx?fakturennummer=${value}&kundennummer=${row.customerId}`}
          copyValue={String(value)}
          size='sm'
          external
          showExternalIcon
        >
          {String(value)}
        </CopyableLink>
      )
    }
  }
]

export interface CreateSalesColumnsOptions {
  canSeeOriginPrice?: boolean
  hideCustomerColumns?: boolean
  hideProductColumns?: boolean
  actions?: DataGridAction<SaleGridRow>[]
  isRestrictedMode?: boolean
}

export function createSalesColumns({
  canSeeOriginPrice = false,
  hideCustomerColumns = false,
  hideProductColumns = false,
  actions = [],
  isRestrictedMode = false
}: CreateSalesColumnsOptions = {}): DataGridColumn<SaleGridRow>[] {
  let columns = [...baseSalesColumns]

  if (isRestrictedMode) {
    columns = columns.filter((col) => !RESTRICTED_HIDDEN_COLUMNS.includes(col.field as (typeof RESTRICTED_HIDDEN_COLUMNS)[number]))
  }

  if (hideProductColumns) {
    const productFields = ['productImg', 'artikelNummer', 'productName']
    columns = columns.filter((col) => !productFields.includes(String(col.field)))
  }

  if (hideCustomerColumns) {
    const customerFields = ['customerId', 'name', 'companyGroupId']
    columns = columns.filter((col) => !customerFields.includes(String(col.field)))
  }

  if (canSeeOriginPrice && !isRestrictedMode) {
    const insertIndex = columns.findIndex((col) => col.field === 'rabatt')
    if (insertIndex !== -1) {
      columns.splice(insertIndex, 0, {
        field: 'estPreisbeimVerkauf',
        header: 'Einstandspreis',
        width: 110,
        type: 'currency'
      })
    }
  }

  if (actions.length > 0) {
    columns.push({
      field: 'actions' as keyof SaleGridRow,
      header: '',
      type: 'actions',
      actions,
      width: 60,
      pinned: 'right'
    })
  }

  return columns
}

// Generate year options from YEARS_WithLast12Months
const yearOptions = YEARS_WithLast12Months.map((y) => ({
  value: y.key,
  label: y.value
}))

// Generate month options
const monthOptions = [
  { value: '00', label: 'Alle' },
  ...MONTHS.SHORT.map((m) => ({
    value: m.key,
    label: m.value
  }))
]

export const salesFilters: DataGridFilter[] = [
  {
    id: 'year',
    label: 'Jahr',
    field: 'year',
    type: 'select',
    options: yearOptions,
    defaultValue: getDefaultYearFilter()
  },
  {
    id: 'month',
    label: 'Monat',
    field: 'month',
    type: 'multiselect',
    options: monthOptions,
    defaultValue: '00',
    disabled: (filterValues) => filterValues.year === YEARS_WithLast12Months[0]?.key
  },
  {
    id: 'origin',
    label: 'Herkunft',
    field: 'origin',
    type: 'select',
    options: ORIGIN_OPTIONS,
    defaultValue: 'Alle'
  },
  {
    id: 'region',
    label: 'AGR',
    field: 'region',
    type: 'multiselect',
    options: [], // Dynamisch via filterOptionsLoader
    placeholder: 'AGR filtern...'
  },
  {
    id: 'salesGroup',
    label: 'VKG',
    field: 'salesGroup',
    type: 'multiselect',
    options: [], // Dynamisch via filterOptionsLoader
    placeholder: 'VKG filtern...'
  },
  {
    id: 'printMediaIds',
    label: 'Katalog',
    field: 'printMediaIds',
    type: 'multiselect',
    options: [], // Dynamisch via filterOptionsLoader
    placeholder: 'Kataloge filtern...'
  }
]

// ============================================
// CONTRACT COLUMNS
// ============================================

export const baseContractColumns: DataGridColumn<ContractGridRow>[] = [
  // Created Date
  {
    field: 'createdAt',
    header: 'Erstellt am',
    width: 110,
    type: 'date'
  },
  // Contract Number (ID)
  {
    field: 'id',
    header: 'Auftrags-Nr.',
    width: 120,
    pinned: 'left',
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/contracts/${row.id}`,
      internal: true,
      entityIcon: 'contract'
    },
    cellClassName: 'font-semibold'
  },
  // Contract Type
  {
    field: 'type',
    header: 'ART',
    width: 60
  },
  // Origin
  {
    field: 'origin',
    header: 'Herkunft',
    width: 80
  },
  // Customer Number
  {
    field: 'customerNr',
    header: 'Kunden-Nr.',
    width: 100,
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/info/customer/${row.customerNr}`,
      internal: true,
      entityIcon: (value) => getCustomerEntityIcon(value)
    },
    cellClassName: 'font-semibold'
  },
  // Customer Name
  {
    field: 'customerName',
    header: 'Kundenname',
    minWidth: 150,
    flex: 1,
    type: 'copyable'
  },
  // ADM
  admColumn<ContractGridRow>(),
  // IDM
  idmColumn<ContractGridRow>(),
  // Region (AGR)
  {
    field: 'region',
    header: 'AGR',
    width: 60
  },
  // Sales Group (VKG)
  {
    field: 'salesGroup',
    header: 'VKG',
    width: 60
  },
  // Position Count
  {
    field: 'positionCount',
    header: 'Pos.',
    width: 60,
    align: 'right'
  },
  // Order Reference
  {
    field: 'orderReference',
    header: 'Bestellreferenz',
    width: 140,
    render: (value) => {
      if (!value) return <span className='text-muted-foreground'>—</span>
      return String(value)
    }
  },
  // Approval Status
  {
    field: 'approvalStatus',
    header: 'Freigabe',
    width: 160,
    type: 'status',
    sortable: false,
    status: {
      label: (value) => getApprovalStatusLabel(String(value ?? '')),
      variant: (value) => getApprovalStatusVariant(String(value ?? ''))
    }
  },
  // Contract Value
  {
    field: 'contractValue',
    header: 'Auftragswert',
    width: 120,
    type: 'currency',
    render: (value, row) => renderCurrencyValue(Number(value), row.currency)
  },
  // Discount
  {
    field: 'discount',
    header: 'Rabatt',
    width: 80,
    type: 'percent',
    render: (value) => renderPercentage(Number(value))
  },
  // ROA
  {
    field: 'roa',
    header: 'ROA',
    width: 70,
    type: 'percent',
    render: (value) => {
      if (value == null || value === '' || value === 0 || value === '0') {
        return <span className="text-muted-foreground">—</span>
      }
      return `${value} %`
    }
  },
  // Invoice IDs
  {
    field: 'invoiceIds',
    header: 'Rechnungs-Nr.',
    width: 120,
    render: (value, row) => {
      if (!value) return <span className='text-muted-foreground'>—</span>
      const ids = String(value).split(',')
      const firstId = ids[0]
      const href = `https://info.spiral.co.at/faktura2.aspx?fakturennummer=${firstId}&kundennummer=${row.customerNr}`

      return (
        <div className='flex items-center gap-1'>
          <a href={href} target='_blank' rel='noopener noreferrer' className='text-primary hover:underline'>
            {firstId}
          </a>
          {ids.length > 1 && (
            <span className='text-muted-foreground text-sm' title={ids.join(', ')}>
              +{ids.length - 1}
            </span>
          )}
        </div>
      )
    }
  },
  // Delivery Note IDs
  {
    field: 'deliveryNoteIds',
    header: 'Lieferschein-Nr.',
    width: 120,
    render: (value) => {
      if (!value) return <span className='text-muted-foreground'>—</span>
      const ids = String(value).split(',')
      const firstId = ids[0]

      return (
        <div className='flex items-center gap-1'>
          {firstId}
          {ids.length > 1 && (
            <span className='text-muted-foreground text-sm' title={ids.join(', ')}>
              +{ids.length - 1}
            </span>
          )}
        </div>
      )
    }
  }
]

export interface CreateContractColumnsOptions {
  canSeeOriginPrice?: boolean
  hideCustomerColumns?: boolean
  actions?: DataGridAction<ContractGridRow>[]
  isRestrictedMode?: boolean
}

export function createContractColumns({
  canSeeOriginPrice = false,
  hideCustomerColumns = false,
  actions = [],
  isRestrictedMode = false
}: CreateContractColumnsOptions = {}): DataGridColumn<ContractGridRow>[] {
  let columns = [...baseContractColumns]

  if (isRestrictedMode) {
    columns = columns.filter((col) => !RESTRICTED_HIDDEN_COLUMNS.includes(col.field as (typeof RESTRICTED_HIDDEN_COLUMNS)[number]))
  }

  if (hideCustomerColumns) {
    columns = columns.filter((col) => col.field !== 'customerNr' && col.field !== 'customerName')
  }

  if (canSeeOriginPrice && !isRestrictedMode) {
    const insertIndex = columns.findIndex((col) => col.field === 'contractValue')
    if (insertIndex !== -1) {
      columns.splice(insertIndex, 0, {
        field: 'costPrice',
        header: 'Einstandswert',
        width: 110,
        align: 'right',
        render: (value, row) => renderCurrencyValue(Number(value), row.currency)
      })
    }
  }

  if (actions.length > 0) {
    columns.push({
      field: 'actions' as keyof ContractGridRow,
      header: '',
      type: 'actions',
      actions,
      pinned: 'right'
    })
  }

  return columns
}

export const contractFilters: DataGridFilter[] = [
  {
    id: 'status',
    label: 'Status',
    field: 'status',
    type: 'select',
    options: CONTRACT_STATUS_OPTIONS,
    defaultValue: 'Alle'
  },
  {
    id: 'origin',
    label: 'Herkunft',
    field: 'origin',
    type: 'select',
    options: CONTRACT_ORIGIN_OPTIONS,
    defaultValue: 'Alle'
  },
  {
    id: 'dateFrom',
    field: 'dateFrom',
    label: 'Von Datum',
    type: 'date'
  },
  {
    id: 'dateTo',
    field: 'dateTo',
    label: 'Bis Datum',
    type: 'date'
  }
]

// ============================================
// CONTRACT POSITION COLUMNS
// ============================================

export const baseContractPositionColumns: DataGridColumn<ContractPositionGridRow>[] = [
  // Contract ID
  {
    field: 'contractId',
    header: 'Auftrag-Nr.',
    width: 120,
    pinned: 'left',
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/contracts/${row.contractId}`,
      internal: true,
      entityIcon: 'contract'
    },
    cellClassName: 'font-semibold'
  },
  // Contract Type
  {
    field: 'contractType',
    header: 'Auftragstyp',
    width: 100
  },
  // Product ID
  {
    field: 'productId',
    header: 'Artikel-Nr.',
    width: 100,
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/info/product/${row.productId}`,
      internal: true,
      entityIcon: 'product'
    },
    cellClassName: 'font-semibold'
  },
  // Product Name
  {
    field: 'produktBezeichnung',
    header: 'Produktbezeichnung',
    minWidth: 180,
    flex: 1
  },
  // Customer ID
  {
    field: 'customerId',
    header: 'Kunden-Nr.',
    width: 100,
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/info/customer/${row.customerId}`,
      internal: true,
      entityIcon: (value) => getCustomerEntityIcon(value)
    },
    cellClassName: 'font-semibold'
  },
  // ADM
  admColumn<ContractPositionGridRow>(),
  // Quantity
  {
    field: 'quantity',
    header: 'Menge',
    width: 80,
    type: 'countUnit',
    countUnit: { unit: ' x' }
  },
  // Unit Price
  {
    field: 'price',
    header: 'Einzelpreis',
    width: 100,
    type: 'currency',
    render: (value) => Number(value).toLocaleString('de-DE', { minimumFractionDigits: 2 })
  },
  // Discount (note: typo "dicount" in DTO)
  {
    field: 'dicount',
    header: 'Rabatt',
    width: 80,
    type: 'percent',
    render: (value) => {
      if (!value || Number(value) === 0) {
        return <span className='text-muted-foreground'>—</span>
      }
      return `${value}%`
    }
  },
  // Total Price (Net)
  {
    field: 'totalPrice',
    header: 'Nettopreis',
    width: 100,
    type: 'currency',
    render: (value) => Number(value).toLocaleString('de-DE', { minimumFractionDigits: 2 })
  },
  // Invoice ID
  {
    field: 'invoiceId',
    header: 'Rechnungs-Nr.',
    width: 110,
    render: (value) => {
      if (!value) return <span className='text-muted-foreground'>—</span>
      return String(value)
    }
  },
  // Delivery Note ID
  {
    field: 'deliveryNoteId',
    header: 'Lieferschein-Nr.',
    width: 120,
    render: (value) => {
      if (!value) return <span className='text-muted-foreground'>—</span>
      return String(value)
    }
  },
  // Created Date
  {
    field: 'createdAt',
    header: 'Erstellungsdatum',
    width: 130,
    type: 'date'
  },
  // Contract Value
  {
    field: 'contractValue',
    header: 'Auftragswert',
    width: 110,
    type: 'currency',
    render: (value) => Number(value).toLocaleString('de-DE', { minimumFractionDigits: 2 })
  }
]

export interface CreateContractPositionColumnsOptions {
  canSeeOriginPrice?: boolean
  actions?: DataGridAction<ContractPositionGridRow>[]
  isRestrictedMode?: boolean
}

export function createContractPositionColumns({
  canSeeOriginPrice = false,
  actions = [],
  isRestrictedMode = false
}: CreateContractPositionColumnsOptions = {}): DataGridColumn<ContractPositionGridRow>[] {
  let columns = [...baseContractPositionColumns]

  if (isRestrictedMode) {
    columns = columns.filter((col) => !RESTRICTED_HIDDEN_COLUMNS.includes(col.field as (typeof RESTRICTED_HIDDEN_COLUMNS)[number]))
  }

  if (canSeeOriginPrice && !isRestrictedMode) {
    const insertIndex = columns.findIndex((col) => col.field === 'createdAt')
    if (insertIndex !== -1) {
      columns.splice(insertIndex, 0, {
        field: 'costPrice',
        header: 'Einstandspreis',
        width: 110,
        align: 'right',
        render: (value) => {
          if (!value || Number(value) === 0) {
            return <span className='text-muted-foreground'>—</span>
          }
          return Number(value).toLocaleString('de-DE', { minimumFractionDigits: 2 })
        }
      })
    }
  }

  if (actions.length > 0) {
    columns.push({
      field: 'actions' as keyof ContractPositionGridRow,
      header: '',
      type: 'actions',
      actions,
      pinned: 'right'
    })
  }

  return columns
}

export const contractPositionFilters: DataGridFilter[] = [
  {
    id: 'status',
    label: 'Status',
    field: 'status',
    type: 'select',
    options: CONTRACT_POSITION_STATUS_OPTIONS,
    defaultValue: 'Alle'
  }
]

export function createContractActions(
  onViewDetails: (row: ContractGridRow) => void
): DataGridAction<ContractGridRow>[] {
  return [
    {
      icon: Eye,
      label: 'Auftrag ansehen',
      onClick: onViewDetails
    }
  ]
}

export function createContractPositionActions(
  onViewContract: (row: ContractPositionGridRow) => void
): DataGridAction<ContractPositionGridRow>[] {
  return [
    {
      icon: Eye,
      label: 'Details ansehen',
      onClick: onViewContract
    }
  ]
}

// ============================================
// SPIRAL OFFER COLUMNS
// ============================================

export const baseSpiralOfferColumns: DataGridColumn<SpiralOfferGridRow>[] = [
  // Offer Number
  {
    field: 'id',
    header: 'Angebot-Nr.',
    width: 120,
    pinned: 'left',
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/spiralOffers/${row.id}`,
      internal: true,
      entityIcon: 'offer'
    },
    cellClassName: 'font-semibold'
  },
  // Created Date
  {
    field: 'aufkDtauftrag',
    header: 'Erstellt am',
    width: 120,
    type: 'date'
  },
  // Status
  {
    field: 'aufkKzangebot',
    header: 'Status',
    width: 160,
    type: 'status',
    sortable: false,
    status: {
      label: (_value, row) => determineOfferStatus(row),
      variant: getOfferStatusVariant
    }
  },
  // Offer Value
  {
    field: 'angebotWert',
    header: 'Angebotswert',
    width: 130,
    type: 'currency',
    render: (value, row) => {
      if (value === undefined || value === null) {
        return <span className='text-muted-foreground'>—</span>
      }
      const currency = getCurrency(row.currency)
      const formatted = Number(value).toLocaleString('de-DE', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })
      return `${currency} ${formatted}`
    }
  },
  // Order Value
  {
    field: 'auftragWert',
    header: 'Auftragswert',
    width: 130,
    type: 'currency',
    render: (value, row) => {
      if (value === undefined || value === null) {
        return <span className='text-muted-foreground'>—</span>
      }
      const currency = getCurrency(row.currency)
      const formatted = Number(value).toLocaleString('de-DE', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })
      return `${currency} ${formatted}`
    }
  },
  // Order Number
  {
    field: 'auftragNr',
    header: 'Auftrag-Nr.',
    width: 120,
    type: 'copyable'
  },
  // Valid To
  {
    field: 'validTo',
    header: 'Gültig bis',
    width: 120,
    type: 'date',
    cellClassName: 'warning'
  },
  // ADM (Employee)
  admColumn<SpiralOfferGridRow>(),
  // IDM (Employee)
  idmColumn<SpiralOfferGridRow>(),
  // Region
  {
    field: 'region',
    header: 'Region',
    width: 100
  },
  // Sales Group
  {
    field: 'salesGroup',
    header: 'VK-Gruppe',
    width: 100
  },
  // Position Count
  {
    field: 'positionCount',
    header: 'Pos.',
    width: 60,
    align: 'right'
  }
]

export const spiralOfferCustomerColumns: DataGridColumn<SpiralOfferGridRow>[] = [
  // Customer Number (separate column with link + copy)
  {
    field: 'adrNr',
    header: 'Kunden-Nr.',
    width: 115,
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/info/customer/${row.adrNr}`,
      internal: true,
      entityIcon: (value) => getCustomerEntityIcon(value)
    }
  },
  // Customer Name (separate column)
  {
    field: 'adrAdresse1',
    header: 'Kunde',
    minWidth: 150
  },
  // Address (Split Columns)
  {
    field: 'adrAdresse5',
    header: 'Straße',
    width: 150,
    hidden: true
  },
  {
    field: 'plzCd',
    header: 'PLZ',
    width: 70,
    hidden: true
  },
  {
    field: 'adrOrt',
    header: 'Ort',
    width: 120,
    hidden: true
  }
]

export interface CreateSpiralOfferColumnsOptions {
  hideCustomerColumns?: boolean
  actions?: DataGridAction<SpiralOfferGridRow>[]
}

export function createSpiralOfferColumns({
  hideCustomerColumns = false,
  actions = []
}: CreateSpiralOfferColumnsOptions = {}): DataGridColumn<SpiralOfferGridRow>[] {
  const columns = [...baseSpiralOfferColumns]

  if (!hideCustomerColumns) {
    columns.push(...spiralOfferCustomerColumns)
  }

  if (actions.length > 0) {
    columns.push({
      field: 'actions' as keyof SpiralOfferGridRow,
      header: '',
      width: 60,
      type: 'actions',
      actions,
      pinned: 'right'
    })
  }

  return columns
}

export function createSpiralOfferActions(
  onViewDetails: (row: SpiralOfferGridRow) => void
): DataGridAction<SpiralOfferGridRow>[] {
  return [
    {
      icon: Eye,
      label: 'Angebot ansehen',
      onClick: onViewDetails
    }
  ]
}

export const spiralOfferFilters: DataGridFilter[] = [
  {
    id: 'status',
    label: 'Status',
    field: 'status',
    type: 'select',
    options: OFFER_STATUS_OPTIONS,
    defaultValue: 'Alle'
  }
]

// ============================================
// SPIRAL OFFER POSITION COLUMNS
// ============================================

export const baseSpiralOfferPositionColumns: DataGridColumn<SpiralOfferPositionGridRow>[] = [
  // Product Image
  {
    field: 'produktBild',
    header: '',
    width: 36,
    pinned: 'left',
    sortable: false,
    type: 'image',
    image: {
      getSrc: (row) => row.produktBild,
      getProductId: (row) => row.artNr,
      size: 'xs',
      showCount: false
    }
  },
  // Offer Number
  {
    field: 'aufkNr',
    header: 'Angebot-Nr.',
    width: 120,
    pinned: 'left',
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/spiralOffers/${row.aufkNr}`,
      internal: true,
      entityIcon: 'offer'
    },
    cellClassName: 'font-semibold',
    sortable: true
  },
  // Position
  {
    field: 'id',
    header: 'Pos.',
    width: 60,
    sortable: false
  },
  // Article Number
  {
    field: 'artNr',
    header: 'Artikel-Nr.',
    width: 120,
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/info/product/${row.artNr}`,
      internal: true,
      entityIcon: 'product',
      valueFormatter: (value) => formatSpiralProductNumber(String(value))
    }
  },
  // Article Name
  {
    field: 'produktBezeichnung',
    header: 'Artikelbezeichnung',
    minWidth: 200,
    flex: 1
  },
  // Customer Number
  {
    field: 'adrNr',
    header: 'Kunden-Nr.',
    width: 120,
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/info/customer/${row.adrNr}`,
      internal: true,
      entityIcon: (value) => getCustomerEntityIcon(value)
    }
  },
  // ADM (Employee)
  admColumnWithField<SpiralOfferPositionGridRow>('aufpVtr1Nr'),
  // Status
  {
    field: 'angebotStatus',
    header: 'Status',
    width: 120,
    type: 'status',
    status: {
      label: (_value, row) => getOfferPositionStatus(row),
      variant: getOfferPositionStatusVariant
    }
  },
  // Quantity
  {
    field: 'aufpMenge',
    header: 'Menge',
    width: 80,
    type: 'countUnit',
    countUnit: { unit: ' x' }
  },
  // Unit Price
  {
    field: 'aufpPreis',
    header: 'Einzelpreis',
    width: 110,
    type: 'currency'
  },
  // Gratis
  {
    field: 'aufpKzgratis',
    header: 'Gratis',
    width: 70,
    align: 'center',
    sortable: false,
    render: (value) => {
      if (value === '1') {
        return (
          <span className='inline-flex items-center justify-center w-5 h-5 rounded-full bg-success/20 text-success'>
            <Check className='w-3 h-3' />
          </span>
        )
      }
      return <span className='text-muted-foreground'>—</span>
    }
  },
  // Discount
  {
    field: 'aufpRabatt1',
    header: 'Rabatt',
    width: 80,
    type: 'percent',
    render: (value) => {
      if (!value || Number(value) === 0) {
        return <span className='text-muted-foreground'>—</span>
      }
      return `${value} %`
    }
  },
  // Net Price
  {
    field: 'aufpPreis2',
    header: 'Nettopreis',
    width: 110,
    type: 'currency'
  },
  // Creation Date
  {
    field: 'aufpDtanlag',
    header: 'Erstellungsdatum',
    width: 130,
    render: (value) => formatDate(String(value))
  },
  // Offer Value
  {
    field: 'aufkWert',
    header: 'Angebotswert',
    width: 120,
    type: 'currency',
    render: (value) => {
      if (value === undefined || value === null) {
        return <span className='text-muted-foreground'>—</span>
      }
      return Number(value).toLocaleString('de-DE', { minimumFractionDigits: 2 })
    }
  }
]

export const spiralOfferPositionOriginPriceColumn: DataGridColumn<SpiralOfferPositionGridRow> = {
  field: 'aufpMatpreis2',
  header: 'Einstandspreis',
  width: 120,
  type: 'currency'
}

export interface CreateSpiralOfferPositionColumnsOptions {
  canSeeOriginPrice?: boolean
  actions?: DataGridAction<SpiralOfferPositionGridRow>[]
  isRestrictedMode?: boolean
}

export function createSpiralOfferPositionColumns({
  canSeeOriginPrice = false,
  actions = [],
  isRestrictedMode = false
}: CreateSpiralOfferPositionColumnsOptions = {}): DataGridColumn<SpiralOfferPositionGridRow>[] {
  let columns = [...baseSpiralOfferPositionColumns]

  if (isRestrictedMode) {
    columns = columns.filter((col) => !RESTRICTED_HIDDEN_COLUMNS.includes(col.field as (typeof RESTRICTED_HIDDEN_COLUMNS)[number]))
  }

  if (canSeeOriginPrice && !isRestrictedMode) {
    const insertIndex = columns.findIndex((col) => col.field === 'aufpPreis2')
    if (insertIndex !== -1) {
      columns.splice(insertIndex + 1, 0, spiralOfferPositionOriginPriceColumn)
    }
  }

  if (actions.length > 0) {
    columns.push({
      field: 'actions' as keyof SpiralOfferPositionGridRow,
      header: '',
      width: 60,
      type: 'actions',
      actions,
      pinned: 'right'
    })
  }

  return columns
}

export function createSpiralOfferPositionActions(
  onViewDetails: (row: SpiralOfferPositionGridRow) => void
): DataGridAction<SpiralOfferPositionGridRow>[] {
  return [
    {
      icon: Eye,
      label: 'Angebot ansehen',
      onClick: onViewDetails
    }
  ]
}

export const spiralOfferPositionFilters: DataGridFilter[] = [
  {
    id: 'status',
    label: 'Status',
    field: 'status',
    type: 'select',
    options: OFFER_POSITION_STATUS_OPTIONS,
    defaultValue: 'Alle'
  }
]

// ============================================
// OFFER/CONTRACT DETAIL POSITION COLUMNS
// (Used in offer/contract detail tabs with client-data mode)
// ============================================

/**
 * Options for creating detail position columns.
 * Used in contract and offer detail tabs where positions are displayed inline.
 */
export interface CreateOfferDetailPositionColumnsOptions {
  /** Show cost price column (requires permission) */
  canSeeOriginPrice?: boolean
  /** Customer number for invoice link generation */
  customerNumber?: string
  /** Whether restricted mode (Kundenmodus) is active */
  isRestrictedMode?: boolean
}

/**
 * Creates columns for offer/contract position detail view.
 * Used in ContractPositionsTab and SpiralOfferPositionsTab.
 *
 * These columns are optimized for the detail view where:
 * - Data is passed from parent (client-data mode)
 * - Focus is on position details rather than navigation
 * - Invoice/delivery note links are shown
 */
export function createOfferDetailPositionColumns({
  canSeeOriginPrice = false,
  customerNumber,
  isRestrictedMode = false
}: CreateOfferDetailPositionColumnsOptions = {}): DataGridColumn<SpiralOfferPositionGridRow>[] {
  const columns: DataGridColumn<SpiralOfferPositionGridRow>[] = [
    // Product Image
    {
      field: 'produktBild',
      header: '',
      width: 40,
      pinned: 'left',
      sortable: false,
      type: 'image',
      image: {
        getSrc: (row) => row.produktBild,
        getProductId: (row) => row.artNr,
        size: 'sm',
        showCount: false
      }
    },
    // Position Number
    {
      field: 'id',
      header: 'Pos.',
      width: 60,
      pinned: 'left',
      cellClassName: 'font-semibold'
    },
    // Article Number
    {
      field: 'artNr',
      header: 'Artikel-Nr.',
      width: 100,
      type: 'copyableLink',
      copyableLink: {
        href: (row) => `/info/product/${row.artNr}`,
        internal: true,
        entityIcon: 'product',
        valueFormatter: (value) => formatSpiralProductNumber(String(value))
      }
    },
    // Status (derived from aufpMenge)
    {
      field: 'aufpMenge',
      header: 'Status',
      width: 100,
      sortable: false,
      render: (_value, row) => {
        const isDeleted = row.aufpMenge === 0
        return (
          <Badge variant={isDeleted ? 'destructive' : 'success'} size='sm'>
            {isDeleted ? 'Storniert' : 'Aktiv'}
          </Badge>
        )
      }
    },
    // Article Name
    {
      field: 'produktBezeichnung',
      header: 'Artikel',
      minWidth: 180,
      maxWidth: 420,
      flex: 1,
      render: (value) => renderProductName(value)
    },
    // Quantity
    {
      field: 'aufpMenge',
      header: 'Menge',
      width: 80,
      type: 'countUnit',
      countUnit: { unit: ' x' }
    },
    // Unit Price
    {
      field: 'aufpPreis',
      header: 'Einzelpreis',
      width: 110,
      type: 'currency'
    },
    // Discount
    {
      field: 'aufpRabatt1',
      header: 'Rabatt',
      width: 80,
      type: 'percent',
      render: (value) => {
        if (!value || Number(value) === 0) {
          return <span className='text-muted-foreground'>—</span>
        }
        return `${value} %`
      }
    },
    // Discounted Price
    {
      field: 'aufpPreis2',
      header: 'Rabattiert',
      width: 110,
      type: 'currency',
      render: (value, row) => {
        if (!row.aufpRabatt1 || Number(row.aufpRabatt1) === 0) {
          return <span className='text-muted-foreground'>—</span>
        }
        return Number(value).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      }
    },
    // Invoice Number (external link)
    {
      field: 'invoiceId',
      header: 'Rechnungs-Nr.',
      width: 130,
      render: (value, row) => {
        if (!value) return <span className='text-muted-foreground'>—</span>
        const custNr = customerNumber ?? row.adrNr
        return (
          <CopyableLink
            href={`https://info.spiral.co.at/faktura2.aspx?fakturennummer=${value}&kundennummer=${custNr}`}
            copyValue={String(value)}
            size='sm'
            external
            showExternalIcon
          >
            {String(value)}
          </CopyableLink>
        )
      }
    },
    // Delivery Note Number
    {
      field: 'deliveryNoteId',
      header: 'Lieferschein-Nr.',
      width: 130,
      render: (value) => {
        if (!value) return <span className='text-muted-foreground'>—</span>
        return String(value)
      }
    }
  ]

  // Permission-gated: Cost Price
  if (canSeeOriginPrice && !isRestrictedMode) {
    columns.push({
      field: 'aufpMatpreis2',
      header: 'Einstandspreis',
      width: 120,
      type: 'currency'
    })
  }

  // ROA (Margin) - hidden in restricted mode
  if (!isRestrictedMode) {
    columns.push({
      field: 'aufpMargin',
      header: 'ROA',
      width: 80,
      type: 'percent',
      render: (value) => {
        if (!value || Number(value) === 0) {
          return <span className='text-muted-foreground'>—</span>
        }
        return `${Number(value).toFixed(1)} %`
      }
    })
  }

  // Total Price (pinned right)
  columns.push({
    field: 'gesamtPreis',
    header: 'Summe',
    width: 120,
    pinned: 'right',
    type: 'currency',
    cellClassName: 'font-semibold'
  })

  return columns
}
