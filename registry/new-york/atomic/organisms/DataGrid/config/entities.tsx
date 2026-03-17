'use client'

/**
 * Entity Column Configurations
 *
 * Consolidated from: customerColumns, supplierColumns, contactColumns, departmentColumns
 * Contains column definitions, factories, hooks, and filters for entity grids.
 */

import * as React from 'react'
import { useMemo } from 'react'
import { AlertTriangle, Eye, Users, MessageSquare, Mail, Phone } from 'lucide-react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

import type { DataGridColumn, DataGridFilter, DataGridAction } from '../types'
import { admColumn, idmColumn, admColumnWithField, getCustomerEntityIcon, companyGroupColumn } from './sharedColumns'
import type { SupplierGridDto } from '@/api/dtos/gridDtos/supplierGridDto'
import { Badge } from '@/components/atomic/atoms/Badge'
import { CopyableLink } from '@/components/atomic/atoms/CopyableLink'
import { EntityIcon, getEntityColorClasses } from '@/components/atomic/atoms/EntityIcon'
import { getLevelVariant } from '@/components/atomic/atoms/LevelBadge'
import { CustomerProductFlagOption } from '@/api/dtos/customerFlagDto'
import { getFlagOptionName, getFlagColor } from '@/utilities/flagHelpers'
import { cn } from '@/lib/utils'
import { useAuthContext } from '@/contexts/AuthContext'
import { PermissionType, canReadPermissions } from '@/models/permissionType'
import { useGetMyAdmNrs } from '@/hooks/requests/useGetMyAdmNrs'

// =============================================================================
// CUSTOMER
// =============================================================================

// ============================================
// Types
// ============================================

export interface CustomerGridRow {
  id: string
  customerName: string
  adm?: string
  idm?: string
  region?: string
  salesGroup?: string
  branch?: string
  street?: string
  postalCode?: string
  city?: string
  companyGroupId?: string
  isWebshopCustomer?: boolean
  purchasedInNewShop?: boolean
  eInvoice?: boolean
  eInvoiceEmail?: string
  giftCodes?: boolean
  currentYearIncome?: number
  currentYearIncomeWeb?: number
  lastYearIncome?: number
  lastYearIncomeWeb?: number
  for2YearIncome?: number
  for3YearIncome?: number
  for4YearIncome?: number
  last18MonthIncome?: number
  level?: string
  creationDate?: string
  contactsCount?: number
  status?: string
  flagReason?: CustomerProductFlagOption
  comment?: string
  reason?: string
  updatedAt?: string
  updatedByName?: string
  hasAnySalesLast6Months?: boolean
}

// ============================================
// Helper Functions
// ============================================

const formatCustomerIncome = (income?: number, incomeWeb?: number): string => {
  if (income == null && incomeWeb == null) return '—'
  const formatted = income?.toLocaleString('de-DE', { maximumFractionDigits: 0 }) ?? '0'
  if (incomeWeb) {
    return `${formatted} (${incomeWeb.toLocaleString('de-DE', { maximumFractionDigits: 0 })})`
  }
  return formatted
}

// ============================================
// Constants
// ============================================

const currentYear = new Date().getFullYear()

// ============================================
// Base Columns
// ============================================

const baseCustomerColumns: DataGridColumn<CustomerGridRow>[] = [
  {
    field: 'id',
    header: 'Kunden-Nr.',
    width: 115,
    pinned: 'left',
    render: (value, row) => {
      const showWarning = row.hasAnySalesLast6Months === false
      const entityType = getCustomerEntityIcon(value)
      const colorClasses = getEntityColorClasses(entityType)

      return (
        <span className={cn('inline-flex items-center gap-1 -mx-2 px-2 -my-2 py-2', showWarning && 'bg-warning-light')}>
          <EntityIcon entityType={entityType} size='sm' className={colorClasses.text} />
          <CopyableLink href={`/info/customer/${row.id}`} size='sm' internal showInternalIcon copyValue={String(value)}>
            {String(value)}
          </CopyableLink>
        </span>
      )
    }
  },
  {
    field: 'customerName',
    header: 'Name',
    minWidth: 200,
    flex: 1
  },
  admColumn<CustomerGridRow>(),
  idmColumn<CustomerGridRow>(),
  {
    field: 'region',
    header: 'AGR',
    width: 60
  },
  {
    field: 'salesGroup',
    header: 'VKG',
    width: 60
  },
  {
    field: 'branch',
    header: 'Branche',
    width: 160,
    render: (value) => {
      if (!value || value === '') {
        return (
          <Badge variant='warning' size='sm' icon={<AlertTriangle className='w-3 h-3' />}>
            nicht zugewiesen
          </Badge>
        )
      }
      return (
        <Badge variant='secondary' size='sm'>
          {String(value)}
        </Badge>
      )
    }
  },
  {
    field: 'street',
    header: 'Straße',
    width: 150,
    hidden: true
  },
  {
    field: 'postalCode',
    header: 'PLZ',
    width: 70,
    hidden: true
  },
  {
    field: 'city',
    header: 'Ort',
    width: 120,
    hidden: true
  },
  companyGroupColumn<CustomerGridRow>(),
  {
    field: 'isWebshopCustomer',
    header: 'Web Reg.',
    width: 80,
    type: 'boolean',
    align: 'center'
  },
  {
    field: 'purchasedInNewShop',
    header: 'Web Umsatz',
    width: 90,
    type: 'boolean',
    align: 'center'
  },
  {
    field: 'currentYearIncome',
    header: currentYear.toString(),
    width: 120,
    type: 'currency',
    render: (value, row) => formatCustomerIncome(row.currentYearIncome, row.currentYearIncomeWeb)
  },
  {
    field: 'lastYearIncome',
    header: (currentYear - 1).toString(),
    width: 120,
    type: 'currency',
    render: (value, row) => formatCustomerIncome(row.lastYearIncome, row.lastYearIncomeWeb)
  },
  {
    field: 'for2YearIncome',
    header: (currentYear - 2).toString(),
    width: 100,
    type: 'currency',
    render: (value) => (value ? Number(value).toLocaleString('de-DE', { maximumFractionDigits: 0 }) : '—')
  },
  {
    field: 'last18MonthIncome',
    header: '18 Monate',
    width: 110,
    type: 'currency',
    render: (value) => (value ? Number(value).toLocaleString('de-DE', { maximumFractionDigits: 0 }) : '—')
  },
  {
    field: 'for3YearIncome',
    header: (currentYear - 3).toString(),
    width: 100,
    type: 'currency',
    render: (value) => (value ? Number(value).toLocaleString('de-DE', { maximumFractionDigits: 0 }) : '—')
  },
  {
    field: 'for4YearIncome',
    header: (currentYear - 4).toString(),
    width: 100,
    type: 'currency',
    render: (value) => (value ? Number(value).toLocaleString('de-DE', { maximumFractionDigits: 0 }) : '—')
  },
  {
    field: 'level',
    header: 'Stufe',
    width: 70,
    type: 'badge',
    badgeVariant: (value) => getLevelVariant(String(value))
  },
  {
    field: 'creationDate',
    header: 'Kunde seit',
    width: 100,
    type: 'date'
  },
  {
    field: 'contactsCount',
    header: 'Kontakte',
    width: 80,
    type: 'number'
  },
  {
    field: 'status',
    header: 'Status',
    width: 90,
    type: 'badge',
    badgeVariant: (value) => (value === 'A' ? 'success' : 'destructive'),
    render: (value) => (
      <Badge variant={value === 'A' ? 'success' : 'destructive'}>{value === 'A' ? 'Aktiv' : 'Inaktiv'}</Badge>
    )
  },
  {
    field: 'eInvoice',
    header: 'E-Rechnung',
    width: 100,
    type: 'boolean',
    align: 'center',
    hidden: true
  },
  {
    field: 'eInvoiceEmail',
    header: 'Rechnungsmail',
    width: 180,
    hidden: true
  },
  {
    field: 'giftCodes',
    header: 'Gutscheine',
    width: 100,
    type: 'boolean',
    align: 'center',
    hidden: true
  },
  {
    field: 'flagReason',
    header: 'Markierung',
    width: 110,
    hidden: true,
    render: (value) => {
      const flagValue = value as CustomerProductFlagOption | undefined
      if (flagValue == null || flagValue === CustomerProductFlagOption.None) return null
      const statusColor = getFlagColor(flagValue)
      // Map StatusColor to Badge variant
      const badgeVariant = statusColor === 'primary' ? 'info' : statusColor === 'danger' ? 'destructive' : statusColor
      return (
        <Badge variant={badgeVariant} size='sm'>
          {getFlagOptionName(flagValue)}
        </Badge>
      )
    }
  },
  {
    field: 'comment',
    header: 'Notiz',
    width: 150,
    hidden: true,
    render: (value) => (value ? String(value) : '—')
  },
  {
    field: 'reason',
    header: 'Grund',
    width: 150,
    hidden: true,
    render: (value) => (value ? String(value) : '—')
  },
  {
    field: 'updatedByName',
    header: 'Geändert von',
    width: 120,
    hidden: true
  },
  {
    field: 'updatedAt',
    header: 'Geändert am',
    width: 110,
    type: 'date',
    hidden: true
  }
]

// ============================================
// Column Factory
// ============================================

export interface CreateCustomerColumnsOptions {
  actions?: DataGridAction<CustomerGridRow>[]
}

export function createCustomerColumns({
  actions = []
}: CreateCustomerColumnsOptions = {}): DataGridColumn<CustomerGridRow>[] {
  const columns = [...baseCustomerColumns]

  if (actions.length > 0) {
    columns.push({
      field: 'actions' as keyof CustomerGridRow,
      header: '',
      type: 'actions',
      actions,
      pinned: 'right'
    })
  }

  return columns
}

// ============================================
// Columns Hook
// ============================================

export function useCustomerColumns(): DataGridColumn<CustomerGridRow>[] {
  const router = useRouter()
  const { haveAccess } = useAuthContext()
  const { adms } = useGetMyAdmNrs('Customer')

  const canOpenDetails = haveAccess('CustomerDetail', PermissionType.Read)
  const visibleAdmIds = useMemo(() => (adms ? new Set(adms.map((a) => a.id)) : null), [adms])

  const actions: DataGridAction<CustomerGridRow>[] = useMemo(
    () => [
      {
        icon: Eye,
        label: 'Details ansehen',
        onClick: (row) => router.push(`/info/customer/${row.id}`),
        hidden: (row) => {
          if (!canOpenDetails) return false
          if (!visibleAdmIds || visibleAdmIds.size === 0) return false
          return !row.adm || !visibleAdmIds.has(row.adm)
        }
      },
      {
        icon: Users,
        label: 'Kontakte öffnen',
        onClick: (row) => window.open(`/info/customer/${row.id}?activeTab=contacts`, '_blank')
      },
      {
        icon: MessageSquare,
        label: 'Markieren',
        onClick: () => {
          // TODO: Open flag modal
        }
      }
    ],
    [router, canOpenDetails, visibleAdmIds]
  )

  return useMemo(() => createCustomerColumns({ actions }), [actions])
}

// ============================================
// Filters
// ============================================

export const CUSTOMER_STATUS_OPTIONS = [
  { value: 'Aktiv', label: 'Aktiv' },
  { value: 'Inaktiv', label: 'Inaktiv' }
]

export const CUSTOMER_LEVEL_OPTIONS = [
  {
    value: 'VIP',
    label: 'VIP (> 100.000€)',
    renderLabel: (
      <span className='flex items-center gap-2'>
        <Badge variant='platinum' size='sm'>
          VIP
        </Badge>
        <span className='text-muted-foreground text-xs'>{'>'}100.000€</span>
      </span>
    )
  },
  {
    value: 'Platin',
    label: 'Platin (50.000 - 100.000€)',
    renderLabel: (
      <span className='flex items-center gap-2'>
        <Badge variant='platinum' size='sm'>
          Platin
        </Badge>
        <span className='text-muted-foreground text-xs'>50.000 - 100.000€</span>
      </span>
    )
  },
  {
    value: 'Gold',
    label: 'Gold (20.000 - 50.000€)',
    renderLabel: (
      <span className='flex items-center gap-2'>
        <Badge variant='gold' size='sm'>
          Gold
        </Badge>
        <span className='text-muted-foreground text-xs'>20.000 - 50.000€</span>
      </span>
    )
  },
  {
    value: 'Silber',
    label: 'Silber (5.000 - 20.000€)',
    renderLabel: (
      <span className='flex items-center gap-2'>
        <Badge variant='silver' size='sm'>
          Silber
        </Badge>
        <span className='text-muted-foreground text-xs'>5.000 - 20.000€</span>
      </span>
    )
  },
  {
    value: 'Bronze',
    label: 'Bronze (1.000 - 5.000€)',
    renderLabel: (
      <span className='flex items-center gap-2'>
        <Badge variant='bronze' size='sm'>
          Bronze
        </Badge>
        <span className='text-muted-foreground text-xs'>1.000 - 5.000€</span>
      </span>
    )
  },
  {
    value: 'Basis',
    label: 'Basis (< 1.000€)',
    renderLabel: (
      <span className='flex items-center gap-2'>
        <Badge variant='secondary' size='sm'>
          Basis
        </Badge>
        <span className='text-muted-foreground text-xs'>{'<'}1.000€</span>
      </span>
    )
  },
  {
    value: 'Kein Umsatz',
    label: 'Kein Umsatz',
    renderLabel: (
      <span className='flex items-center gap-2'>
        <Badge variant='secondary' size='sm'>
          Kein Umsatz
        </Badge>
      </span>
    )
  }
]

export const STATE_OPTIONS = [
  { value: 'Wien', label: 'Wien' },
  { value: 'Niederösterreich', label: 'Niederösterreich' },
  { value: 'Oberösterreich', label: 'Oberösterreich' },
  { value: 'Salzburg', label: 'Salzburg' },
  { value: 'TirolundVorarlberg', label: 'Tirol und Vorarlberg' },
  { value: 'Burgenland', label: 'Burgenland' },
  { value: 'Steiermark', label: 'Steiermark' },
  { value: 'KärntenundOsttirol', label: 'Kärnten und Osttirol' }
]

export const CUSTOMER_CREATED_YEAR_OPTIONS = Array.from({ length: 5 }, (_, i) => {
  const year = currentYear - i
  return { value: year.toString(), label: year.toString() }
})

export const SALE_STATUS_OPTIONS = [
  { value: 'Alle', label: 'Alle' },
  { value: 'Kaufkunde', label: 'Kaufkunde' },
  { value: 'Ausfallkunde', label: 'Ausfallkunde' },
  { value: 'Neu Webshopkunde', label: 'Neu Webshopkunde' },
  { value: 'Gutschein', label: 'Gutschein' },
  { value: 'Kein Umsatz', label: 'Kein Umsatz' }
]

export const FLAG_STATUS_OPTIONS = [
  { value: 'Nicht Ignoriert', label: 'Nicht Ignoriert' },
  { value: 'Ausstehend', label: 'Ausstehend' },
  { value: 'Markiert', label: 'Markiert' },
  { value: 'Ignoriert', label: 'Ignoriert' },
  { value: 'Deaktiviert', label: 'Deaktiviert' },
  { value: 'Alle', label: 'Alle' }
]

export const customerFilters: DataGridFilter[] = [
  {
    id: 'status',
    label: 'Status',
    field: 'status',
    type: 'select',
    options: CUSTOMER_STATUS_OPTIONS,
    defaultValue: 'Aktiv'
  },
  {
    id: 'saleStatus',
    label: 'Verkaufsstatus',
    field: 'saleStatus',
    type: 'select',
    options: SALE_STATUS_OPTIONS
  },
  {
    id: 'flagStatus',
    label: 'Markierung',
    field: 'flagStatus',
    type: 'select',
    options: FLAG_STATUS_OPTIONS,
    defaultValue: 'Nicht Ignoriert'
  },
  {
    id: 'level',
    label: 'Stufe',
    field: 'level',
    type: 'select',
    options: CUSTOMER_LEVEL_OPTIONS
  },
  {
    id: 'createdAt',
    label: 'Kunde seit',
    field: 'createdAt',
    type: 'multiselect',
    options: CUSTOMER_CREATED_YEAR_OPTIONS,
    placeholder: 'Jahr(e) wählen...'
  },
  {
    id: 'state',
    label: 'Bundesland',
    field: 'state',
    type: 'select',
    options: STATE_OPTIONS
  },
  {
    id: 'customerAdress',
    label: 'Adresse/PLZ/Ort',
    field: 'customerAdress',
    type: 'text',
    placeholder: 'Adresse, PLZ oder Ort...'
  },
  {
    id: 'showAll',
    label: 'Alle Kunden',
    field: 'showAll',
    type: 'checkbox',
    placeholder: 'Alle Kunden anzeigen (inkl. ohne Zuordnung)'
  },
  {
    id: 'isWebshopCustomer',
    label: 'Web Registriert',
    field: 'isWebshopCustomer',
    type: 'checkbox',
    placeholder: 'Nur Web-Kunden anzeigen'
  }
]

// =============================================================================
// SUPPLIER
// =============================================================================

// ============================================
// Types
// ============================================

export type SupplierGridRow = SupplierGridDto

// ============================================
// Base Columns
// ============================================

export const baseSupplierColumns: DataGridColumn<SupplierGridRow>[] = [
  {
    field: 'id',
    header: 'Lief.-Nr.',
    width: 110,
    pinned: 'left',
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/info/supplier/${row.id}`,
      internal: true,
      entityIcon: 'supplier'
    }
  },
  {
    field: 'name',
    header: 'Name',
    minWidth: 180,
    flex: 1,
    type: 'copyable',
    copyable: {
      showIconOnHover: true
    }
  },
  {
    field: 'kurzname',
    header: 'Kurzname',
    width: 120,
    type: 'copyable',
    copyable: {
      showIconOnHover: true
    }
  },
  {
    field: 'street',
    header: 'Straße',
    width: 150,
    hidden: true
  },
  {
    field: 'postalCode',
    header: 'PLZ',
    width: 70,
    hidden: true
  },
  {
    field: 'city',
    header: 'Ort',
    width: 120,
    hidden: true
  },
  {
    field: 'responsible',
    header: 'PVA',
    width: 80,
    type: 'employeePopover'
  },
  {
    field: 'besteller',
    header: 'Besteller',
    width: 80,
    type: 'employeePopover'
  },
  {
    field: 'status',
    header: 'Status',
    width: 90,
    type: 'status',
    status: {
      label: (value) => (value === 'A' ? 'Aktiv' : 'Inaktiv'),
      variant: (value) => (value === 'A' ? 'success' : 'destructive')
    }
  }
]

// ============================================
// Permission-based Columns
// ============================================

const supplierIncomeColumns: DataGridColumn<SupplierGridRow>[] = [
  {
    field: 'currentYearIncome',
    header: `Umsatz ${currentYear}`,
    width: 110,
    align: 'right',
    type: 'currency'
  },
  {
    field: 'lastYearIncome',
    header: `Umsatz ${currentYear - 1}`,
    width: 110,
    align: 'right',
    type: 'currency'
  },
  {
    field: 'volumes',
    header: `Volumen ${currentYear}`,
    width: 110,
    align: 'right',
    type: 'currency'
  },
  {
    field: 'lastYearVolumes',
    header: `Volumen ${currentYear - 1}`,
    width: 110,
    align: 'right',
    type: 'currency'
  }
]

// ============================================
// Column Factory
// ============================================

export interface CreateSupplierColumnsOptions {
  canSeeIncomes?: boolean
  actions?: DataGridAction<SupplierGridRow>[]
}

export function createSupplierColumns({
  canSeeIncomes = false,
  actions = []
}: CreateSupplierColumnsOptions = {}): DataGridColumn<SupplierGridRow>[] {
  const columns: DataGridColumn<SupplierGridRow>[] = [...baseSupplierColumns.filter((col) => col.field !== 'status')]

  if (canSeeIncomes) {
    columns.push(...supplierIncomeColumns)
  }

  const statusCol = baseSupplierColumns.find((col) => col.field === 'status')
  if (statusCol) {
    columns.push(statusCol)
  }

  if (actions.length > 0) {
    columns.push({
      field: 'actions' as keyof SupplierGridRow,
      header: '',
      type: 'actions',
      actions,
      pinned: 'right'
    })
  }

  return columns
}

// ============================================
// Columns Hook
// ============================================

export interface UseSupplierColumnsOptions {
  canSeeIncomes?: boolean
}

export function useSupplierColumns({
  canSeeIncomes: canSeeIncomesProp
}: UseSupplierColumnsOptions = {}): DataGridColumn<SupplierGridRow>[] {
  const router = useRouter()
  const { haveAccess } = useAuthContext()

  const canSeeIncomes = useMemo(
    () => canSeeIncomesProp ?? haveAccess('SaleInfoSupplier', canReadPermissions),
    [canSeeIncomesProp, haveAccess]
  )

  const actions: DataGridAction<SupplierGridRow>[] = useMemo(
    () => [
      {
        icon: Eye,
        label: 'Details ansehen',
        onClick: (row) => router.push(`/info/supplier/${row.id}`)
      }
    ],
    [router]
  )

  const columns = useMemo(() => createSupplierColumns({ canSeeIncomes, actions }), [canSeeIncomes, actions])

  return columns
}

// ============================================
// Filters
// ============================================

export const SUPPLIER_STATUS_OPTIONS = [
  { value: 'Aktiv', label: 'Aktiv' },
  { value: 'Inaktiv', label: 'Inaktiv' }
]

export const supplierFilters: DataGridFilter[] = [
  {
    id: 'status',
    label: 'Status',
    field: 'status',
    type: 'select',
    options: SUPPLIER_STATUS_OPTIONS,
    defaultValue: 'Aktiv'
  }
]

// =============================================================================
// CONTACT
// =============================================================================

// ============================================
// Types
// ============================================

export interface ContactGridRow {
  id: string
  vtr?: string
  adrNr: string
  adrName?: string
  anspAnrede?: string
  anspTitel?: string
  name?: string
  anspEmail?: string
  anspTel?: string
  anspFax?: string
  anspMobil?: string
  anspGeburtsdatum?: string
  anspFunktion?: string
  anspAbteilung?: string
  anspComment?: string
  hasCatalog: boolean
  hasFlyer: boolean
  hasCompanyFlyer: boolean
  hasHebezeug: boolean
  hasCalibration: boolean
  hasTorqueTest: boolean
  hasPSA: boolean
  hasElectroDevices: boolean
  hasCT: boolean
  hasAutomats: boolean
  topHitCount?: number
  tophitLastModified: string
  hardcoverCount?: number
  hardcoverLastModified: string
  softcoverCount?: number
  softcoverLastModified: string
  webshopCommunicated: boolean
  last18MonthIncome: number
  level: string
}

// ============================================
// Helper Functions
// ============================================

function formatMobileNumber(value?: string): string | null {
  if (!value) return null

  let formatted = value
  if (!formatted.startsWith('0') && !formatted.startsWith('+')) {
    formatted = '0' + formatted
  }

  return formatted.startsWith('0')
    ? formatted.replace(/(\d{4})(\d+)/, '$1/$2')
    : formatted.replace(/(\d{5})(\d+)/, '$1/$2')
}

// ============================================
// Base Columns
// ============================================

export const baseContactColumns: DataGridColumn<ContactGridRow>[] = [
  {
    field: 'adrNr',
    header: 'Kunden-Nr.',
    width: 110,
    pinned: 'left',
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/info/customer/${row.adrNr}`,
      internal: true,
      entityIcon: (value) => getCustomerEntityIcon(value)
    }
  },
  {
    field: 'name',
    header: 'Name',
    minWidth: 180,
    flex: 1,
    type: 'copyable',
    cellClassName: 'font-semibold',
    render: (value, row) => {
      const fullName = `${row.anspAnrede ?? ''} ${value ?? ''}`.trim()
      return fullName || React.createElement('span', { className: 'text-muted-foreground' }, '—')
    }
  },
  {
    field: 'adrName',
    header: 'Kunde',
    minWidth: 200,
    flex: 1,
    render: (value, row) => (
      <Link
        href={`/info/customer/${row.adrNr}`}
        prefetch={false}
        className='text-foreground hover:text-primary hover:underline flex items-center gap-1'
      >
        {value ? String(value) : React.createElement('span', { className: 'text-muted-foreground' }, '—')}
      </Link>
    )
  },
  {
    field: 'level',
    header: 'Kundenstufe',
    width: 120,
    type: 'badge',
    badgeVariant: (value) => getLevelVariant(String(value))
  },
  admColumnWithField<ContactGridRow>('vtr'),
  {
    field: 'anspEmail',
    header: 'E-Mail',
    width: 200,
    type: 'copyable',
    copyable: {
      variant: 'link'
    },
    render: (value) => {
      if (!value) return React.createElement('span', { className: 'text-muted-foreground' }, '—')
      return (
        <a href={`mailto:${value}`} className='text-primary hover:underline'>
          {String(value)}
        </a>
      )
    }
  },
  {
    field: 'anspTel',
    header: 'Telefon',
    width: 140,
    type: 'copyable',
    render: (value) => {
      if (!value) return React.createElement('span', { className: 'text-muted-foreground' }, '—')
      return (
        <a href={`tel:${value}`} className='hover:text-primary'>
          {String(value)}
        </a>
      )
    }
  },
  {
    field: 'anspMobil',
    header: 'Mobil',
    width: 140,
    render: (value) => {
      if (!value) return React.createElement('span', { className: 'text-muted-foreground' }, '—')
      const formatted = formatMobileNumber(String(value))
      if (!formatted) return React.createElement('span', { className: 'text-muted-foreground' }, '—')
      return (
        <a href={`tel:${value}`} className='hover:text-primary'>
          {formatted}
        </a>
      )
    }
  },
  {
    field: 'anspFax',
    header: 'Fax',
    width: 140,
    hidden: true,
    render: (value) => {
      if (!value) return React.createElement('span', { className: 'text-muted-foreground' }, '—')
      return String(value)
    }
  },
  {
    field: 'anspFunktion',
    header: 'Funktion',
    width: 140
  },
  {
    field: 'anspAbteilung',
    header: 'Abteilung',
    width: 140
  },
  {
    field: 'anspComment',
    header: 'Notiz',
    width: 200
  },
  {
    field: 'hasCatalog',
    header: 'Katalog',
    width: 80,
    type: 'boolean',
    align: 'center'
  },
  {
    field: 'hasFlyer',
    header: 'Aussender',
    width: 100,
    type: 'boolean',
    align: 'center'
  },
  {
    field: 'hasCompanyFlyer',
    header: 'Firmenaussender',
    width: 130,
    type: 'boolean',
    align: 'center',
    hidden: true
  },
  {
    field: 'hasHebezeug',
    header: 'Hebezeug',
    width: 100,
    type: 'boolean',
    align: 'center',
    hidden: true
  },
  {
    field: 'hasCalibration',
    header: 'Kalibrierung',
    width: 110,
    type: 'boolean',
    align: 'center',
    hidden: true
  },
  {
    field: 'hasTorqueTest',
    header: 'Drehmomentprüfung',
    width: 150,
    type: 'boolean',
    align: 'center',
    hidden: true
  },
  {
    field: 'hasPSA',
    header: 'PSA',
    width: 70,
    type: 'boolean',
    align: 'center',
    hidden: true
  },
  {
    field: 'hasElectroDevices',
    header: 'Elektrogeräte',
    width: 120,
    type: 'boolean',
    align: 'center',
    hidden: true
  },
  {
    field: 'webshopCommunicated',
    header: 'Webshop angesprochen',
    width: 160,
    type: 'boolean',
    align: 'center',
    hidden: true
  },
  {
    field: 'hasCT',
    header: 'CT',
    width: 60,
    type: 'boolean',
    align: 'center',
    hidden: true
  },
  {
    field: 'hasAutomats',
    header: 'Automaten',
    width: 100,
    type: 'boolean',
    align: 'center',
    hidden: true
  },
  {
    field: 'topHitCount',
    header: 'Top-Hit',
    width: 80,
    type: 'number',
    align: 'right',
    render: (value) => {
      const val = Number(value)
      if (!val || val === 0) return React.createElement('span', { className: 'text-muted-foreground' }, '—')
      return val.toString()
    }
  },
  {
    field: 'tophitLastModified',
    header: 'Top-Hit Datum',
    width: 120,
    type: 'date',
    align: 'center',
    hidden: true
  },
  {
    field: 'hardcoverCount',
    header: 'Hard-Cover',
    width: 100,
    type: 'number',
    align: 'right',
    hidden: true,
    render: (value) => {
      const val = Number(value)
      if (!val || val === 0) return React.createElement('span', { className: 'text-muted-foreground' }, '—')
      return val.toString()
    }
  },
  {
    field: 'hardcoverLastModified',
    header: 'Hard-Cover Datum',
    width: 130,
    type: 'date',
    align: 'center',
    hidden: true
  },
  {
    field: 'softcoverCount',
    header: 'Soft-Cover',
    width: 100,
    type: 'number',
    align: 'right',
    hidden: true,
    render: (value) => {
      const val = Number(value)
      if (!val || val === 0) return React.createElement('span', { className: 'text-muted-foreground' }, '—')
      return val.toString()
    }
  },
  {
    field: 'softcoverLastModified',
    header: 'Soft-Cover Datum',
    width: 130,
    type: 'date',
    align: 'center',
    hidden: true
  }
]

// ============================================
// Column Factory
// ============================================

export interface CreateContactColumnsOptions {
  actions?: DataGridAction<ContactGridRow>[]
  isCompact?: boolean
}

export function createContactColumns({
  actions = [],
  isCompact = false
}: CreateContactColumnsOptions = {}): DataGridColumn<ContactGridRow>[] {
  let columns = [...baseContactColumns]

  if (actions.length > 0) {
    columns.push({
      field: 'actions' as keyof ContactGridRow,
      header: '',
      type: 'actions',
      actions,
      width: 50,
      pinned: 'right'
    })
  }

  if (isCompact) {
    const compactFields = ['adrNr', 'name', 'adrName', 'level', 'vtr', 'anspEmail', 'anspTel', 'anspMobil', 'actions']
    columns = columns.filter((col) => compactFields.includes(String(col.field)))
  }

  return columns
}

// ============================================
// Default Actions
// ============================================

export function createContactActions(onViewDetails: (row: ContactGridRow) => void): DataGridAction<ContactGridRow>[] {
  return [
    {
      icon: Eye,
      label: 'Details ansehen',
      onClick: onViewDetails
    }
  ]
}

// ============================================
// Columns Hook
// ============================================

export function useContactColumns(): DataGridColumn<ContactGridRow>[] {
  const router = useRouter()

  const actions: DataGridAction<ContactGridRow>[] = useMemo(
    () => [
      {
        icon: Eye,
        label: 'Details ansehen',
        onClick: (row) => router.push(`/info/customer/${row.adrNr}?activeTab=contacts`)
      },
      {
        icon: Mail,
        label: 'E-Mail senden',
        onClick: (row) => {
          if (row.anspEmail) {
            window.open(`mailto:${row.anspEmail}`, '_self')
          }
        },
        hidden: (row) => !row.anspEmail
      },
      {
        icon: Phone,
        label: 'Anrufen',
        onClick: (row) => {
          const phone = row.anspMobil || row.anspTel
          if (phone) {
            window.open(`tel:${phone}`, '_self')
          }
        },
        hidden: (row) => !row.anspTel && !row.anspMobil
      }
    ],
    [router]
  )

  const columns = useMemo(() => createContactColumns({ actions }), [actions])

  return columns
}

// ============================================
// Filters
// ============================================

export const CONTACT_STATUS_OPTIONS = [
  { value: 'Alle', label: 'Alle' },
  { value: 'Kunde < Gold', label: 'Kunde < Gold' },
  { value: 'Kunde > Gold', label: 'Kunde > Gold' }
]

export const contactFilters: DataGridFilter[] = [
  {
    id: 'status',
    label: 'Status',
    field: 'status',
    type: 'select',
    options: CONTACT_STATUS_OPTIONS,
    defaultValue: 'Alle'
  },
  {
    id: 'funktion',
    label: 'Funktion',
    field: 'anspFunktion',
    type: 'multiselect',
    options: [],
    placeholder: 'Funktion wählen...'
  },
  {
    id: 'abteilung',
    label: 'Abteilung',
    field: 'anspAbteilung',
    type: 'multiselect',
    options: [],
    placeholder: 'Abteilung wählen...'
  },
  {
    id: 'hasEmail',
    label: 'Hat E-Mail',
    field: 'hasEmail',
    type: 'boolean'
  },
  {
    id: 'hasPhone',
    label: 'Hat Telefon',
    field: 'hasPhone',
    type: 'boolean'
  }
]

// =============================================================================
// DEPARTMENT
// =============================================================================

// ============================================
// Types
// ============================================

export interface DepartmentGridRow {
  id: string
  name: string
  description: string
  userCount: number
}

// ============================================
// Base Columns
// ============================================

export const baseDepartmentColumns: DataGridColumn<DepartmentGridRow>[] = [
  {
    field: 'id',
    header: 'Id',
    width: 80,
    hidden: true,
    cellClassName: 'font-semibold'
  },
  {
    field: 'name',
    header: 'Bezeichnung',
    minWidth: 200,
    maxWidth: 420,
    flex: 1
  },
  {
    field: 'description',
    header: 'Beschreibung',
    minWidth: 300,
    flex: 2,
    cellClassName: 'text-ellipsis overflow-hidden'
  },
  {
    field: 'userCount',
    header: 'Anzahl Mitarbeiter',
    width: 160,
    maxWidth: 200,
    type: 'number',
    align: 'center'
  }
]

// ============================================
// Column Factory
// ============================================

export interface CreateDepartmentColumnsOptions {
  actions?: DataGridAction<DepartmentGridRow>[]
}

export function createDepartmentColumns({
  actions = []
}: CreateDepartmentColumnsOptions = {}): DataGridColumn<DepartmentGridRow>[] {
  const columns = [...baseDepartmentColumns]

  if (actions.length > 0) {
    columns.push({
      field: 'actions' as keyof DepartmentGridRow,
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
// Default Actions
// ============================================

export function createDepartmentActions(
  onViewDetails: (row: DepartmentGridRow) => void
): DataGridAction<DepartmentGridRow>[] {
  return [
    {
      icon: Eye,
      label: 'Details anzeigen',
      onClick: onViewDetails
    }
  ]
}

// ============================================
// Filters
// ============================================

export const departmentFilters: DataGridFilter[] = []
