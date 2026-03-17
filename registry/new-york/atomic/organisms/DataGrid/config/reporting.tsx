'use client'

import { Eye, Pencil, Users, UserCog } from 'lucide-react'

import type { DataGridColumn, DataGridFilter, DataGridAction } from '../types'
import { admColumn, idmColumn, idmColumnWithField, getCustomerEntityIcon } from './sharedColumns'
import { getReportingFlagVariant } from './statusMappings'
import { formatPrice, formatPercentage } from '@/utilities/format'
import type {
  AdmPerformanceMultiYearDto,
  RmPerformanceMultiYearDto,
  DepartmentPerformanceMultiYearDto,
  YearPerformanceData
} from '@/api/data-contracts'

// ============================================
// PERFORMANCE TYPES
// ============================================

export interface RegionPerformanceGridRow extends DepartmentPerformanceMultiYearDto {
  id: string
  rmId?: string
  adms?: string
}

export interface AdmPerformanceGridRow extends AdmPerformanceMultiYearDto {
  id: string
}

export interface RmPerformanceGridRow extends RmPerformanceMultiYearDto {
  id: string
  rmId?: string
  regions?: string
  adms?: string
}

// ============================================
// CAMPAIGN TYPES
// ============================================

export interface CampaignCustomerGridRow {
  id: string
  adm: string
  idm: string
  region: string
  salesGroup: string
  postalCode?: string
  city?: string
  customerName?: string
  customerShortName?: string
  street?: string
  comment?: string
  reason: string
  flagReason?: CampaignFlagStatus
  updatedById?: string
  updatedByMail?: string
  updatedByName?: string
  updatedAt?: string
  flagId?: string
  contractCount: number
  offerCount: number
  grossIncome?: number
  contactsCount: number
  lastYearIncome?: number
  currentYearIncome?: number
  for2YearIncome?: number
  for3YearIncome?: number
  for4YearIncome?: number
  appointmentDate?: string
}

export interface NewCustomerGridRow {
  id: string
  uid: string
  title: string
  name: string
  street: string
  postalCode?: string
  city?: string
  state?: string
  phoneNumber?: string
  email?: string
  branch?: string
  adm: string
  idm: string
  customerId?: string
  reason?: string
  comment?: string
  flagReason?: CampaignFlagStatus
  updatedById?: string
  updatedByMail?: string
  updatedByName?: string
  updatedAt?: string
  endDate?: string
  flagId?: string
  grossIncome?: number
  contractCount?: number
  offerCount?: number
  contactsCount: number
  appointmentDate?: string
  region?: string
  salesGroup?: string
  ebiNr?: string
}

export type CampaignFlagStatus =
  | 'Unbearbeitet'
  | 'Markiert'
  | 'Konvertiert'
  | 'Termin'
  | 'Termin stattgefunden'
  | 'Termin offen'
  | 'Offen'
  | 'Kein Potenzial'

// ============================================
// STATUS OPTIONS
// ============================================

// Campaign Flag Options
export const CAMPAIGN_FLAG_OPTIONS = [
  { value: 'Alle', label: 'Alle' },
  { value: 'Unbearbeitet', label: 'Unbearbeitet' },
  { value: 'Offen', label: 'Offen' },
  { value: 'Termin', label: 'Termin' },
  { value: 'Kein Potenzial', label: 'Kein Potenzial' },
  { value: 'Konvertiert', label: 'Konvertiert' }
]

export const CAMPAIGN_STATUS_DETAIL_OPTIONS = [
  { value: 'Alle', label: 'Alle' },
  { value: 'Mail schicken', label: 'Mail schicken' },
  { value: 'Telefonische Beratung', label: 'Telefonische Beratung' },
  { value: 'Termininteresse', label: 'Termininteresse' },
  { value: 'Termin gebucht', label: 'Termin gebucht' },
  { value: 'Kein Potenzial', label: 'Kein Potenzial' },
  { value: 'Kauft beim Mitbewerber', label: 'Kauft beim Mitbewerber' },
  { value: 'Nutzt anderen Kanal / andere Lösung', label: 'Nutzt anderen Kanal / andere Lösung' },
  { value: 'Insolvent', label: 'Insolvent' },
  { value: 'Geschäft eingestellt', label: 'Geschäft eingestellt' }
]

// ============================================
// PERFORMANCE FORMATTERS
// ============================================

const priceFormatter = (value: number | string | null | undefined): string => {
  if (value == null) return '—'
  return formatPrice(Number(value)) || '—'
}

const percentFormatter = (value: number | string | null | undefined): string => {
  if (value == null) return '—'
  return formatPercentage(Number(value), 1) || '—'
}

const numberFormatter = (value: number | string | null | undefined): string => {
  if (value == null) return '—'
  return Number(value).toLocaleString('de-DE')
}

// ============================================
// PERFORMANCE CELL RENDERERS
// ============================================

interface MultiValueCellProps {
  gesamtValue?: number | string | null
  ytdValue?: number | string | null
  yoyPercent?: number | string | null
  formatValue: (value: number | string | null | undefined) => string
  isCurrentYear: boolean
}

function MultiValueCell({ gesamtValue, ytdValue, yoyPercent, formatValue, isCurrentYear }: MultiValueCellProps) {
  const hasData = gesamtValue !== undefined || ytdValue !== undefined

  if (!hasData) {
    return <span className='text-muted-foreground'>—</span>
  }

  const yoyNum = yoyPercent != null ? Number(yoyPercent) : null

  const yoyColor =
    yoyNum === null
      ? 'text-muted-foreground'
      : yoyNum > 0
        ? 'text-success'
        : yoyNum < 0
          ? 'text-destructive'
          : 'text-muted-foreground'

  const yoyPrefix = yoyNum !== null && yoyNum > 0 ? '+' : ''

  return (
    <div className='flex flex-col gap-1 py-1'>
      <div className='flex items-center justify-between text-sm'>
        <span className='text-muted-foreground'>Ges:</span>
        <span className='font-medium tabular-nums'>{formatValue(gesamtValue)}</span>
      </div>
      {isCurrentYear && (
        <div className='flex items-center justify-between text-sm'>
          <span className='text-muted-foreground'>YTD:</span>
          <span className='font-medium tabular-nums'>{formatValue(ytdValue)}</span>
        </div>
      )}
      {yoyNum !== null && (
        <div className='flex items-center justify-between text-sm'>
          <span className='text-muted-foreground'>YoY:</span>
          <span className={`font-medium tabular-nums ${yoyColor}`}>
            {yoyPrefix}
            {percentFormatter(yoyPercent)}
          </span>
        </div>
      )}
    </div>
  )
}

interface RevenueCustomerCellProps {
  gesamtUmsatz?: number | string | null
  ytdUmsatz?: number | string | null
  gesamtKunden?: number | string | null
  ytdKunden?: number | string | null
  umsatzYoyPercent?: number | string | null
  kundenYoyPercent?: number | string | null
  isCurrentYear: boolean
}

function RevenueCustomerCell({
  gesamtUmsatz,
  ytdUmsatz,
  gesamtKunden,
  ytdKunden,
  umsatzYoyPercent,
  kundenYoyPercent,
  isCurrentYear
}: RevenueCustomerCellProps) {
  const hasData = gesamtUmsatz !== undefined || ytdUmsatz !== undefined

  if (!hasData) {
    return <span className='text-muted-foreground'>—</span>
  }

  const umsatzYoyNum = umsatzYoyPercent != null ? Number(umsatzYoyPercent) : null
  const kundenYoyNum = kundenYoyPercent != null ? Number(kundenYoyPercent) : null

  const umsatzYoyColor =
    umsatzYoyNum === null
      ? 'text-muted-foreground'
      : umsatzYoyNum > 0
        ? 'text-success'
        : umsatzYoyNum < 0
          ? 'text-destructive'
          : 'text-muted-foreground'

  const kundenYoyColor =
    kundenYoyNum === null
      ? 'text-muted-foreground'
      : kundenYoyNum > 0
        ? 'text-success'
        : kundenYoyNum < 0
          ? 'text-destructive'
          : 'text-muted-foreground'

  return (
    <div className='flex flex-col gap-1 py-1'>
      <div className='flex flex-col gap-1'>
        <div className='flex items-center justify-between text-sm'>
          <span className='text-muted-foreground'>Ums. Ges:</span>
          <span className='font-medium tabular-nums'>{priceFormatter(gesamtUmsatz)}</span>
        </div>
        {isCurrentYear && (
          <div className='flex items-center justify-between text-sm'>
            <span className='text-muted-foreground'>Ums. YTD:</span>
            <span className='font-medium tabular-nums'>{priceFormatter(ytdUmsatz)}</span>
          </div>
        )}
        {umsatzYoyNum !== null && (
          <div className='flex items-center justify-between text-sm'>
            <span className='text-muted-foreground'>Ums. YoY:</span>
            <span className={`font-medium tabular-nums ${umsatzYoyColor}`}>
              {umsatzYoyNum > 0 ? '+' : ''}
              {percentFormatter(umsatzYoyPercent)}
            </span>
          </div>
        )}
      </div>
      <div className='border-t border-border pt-1 flex flex-col gap-1'>
        <div className='flex items-center justify-between text-sm'>
          <span className='text-muted-foreground'>Kd. Ges:</span>
          <span className='font-medium tabular-nums'>{numberFormatter(gesamtKunden)}</span>
        </div>
        {isCurrentYear && (
          <div className='flex items-center justify-between text-sm'>
            <span className='text-muted-foreground'>Kd. YTD:</span>
            <span className='font-medium tabular-nums'>{numberFormatter(ytdKunden)}</span>
          </div>
        )}
        {kundenYoyNum !== null && (
          <div className='flex items-center justify-between text-sm'>
            <span className='text-muted-foreground'>Kd. YoY:</span>
            <span className={`font-medium tabular-nums ${kundenYoyColor}`}>
              {kundenYoyNum > 0 ? '+' : ''}
              {percentFormatter(kundenYoyPercent)}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

interface OrdersAvgRevenueCellProps {
  gesamtAuftraege?: number | string | null
  ytdAuftraege?: number | string | null
  gesamtAvgUmsatzProAuftrag?: number | string | null
  ytdAvgUmsatzProAuftrag?: number | string | null
  auftraegeYoyPercent?: number | string | null
  avgUmsatzProAuftragYoyPercent?: number | string | null
  isCurrentYear: boolean
}

function OrdersAvgRevenueCell({
  gesamtAuftraege,
  ytdAuftraege,
  gesamtAvgUmsatzProAuftrag,
  ytdAvgUmsatzProAuftrag,
  auftraegeYoyPercent,
  avgUmsatzProAuftragYoyPercent,
  isCurrentYear
}: OrdersAvgRevenueCellProps) {
  const hasData = gesamtAuftraege !== undefined || ytdAuftraege !== undefined

  if (!hasData) {
    return <span className='text-muted-foreground'>—</span>
  }

  const auftraegeYoyNum = auftraegeYoyPercent != null ? Number(auftraegeYoyPercent) : null
  const avgYoyNum = avgUmsatzProAuftragYoyPercent != null ? Number(avgUmsatzProAuftragYoyPercent) : null

  const auftraegeYoyColor =
    auftraegeYoyNum === null
      ? 'text-muted-foreground'
      : auftraegeYoyNum > 0
        ? 'text-success'
        : auftraegeYoyNum < 0
          ? 'text-destructive'
          : 'text-muted-foreground'

  const avgYoyColor =
    avgYoyNum === null
      ? 'text-muted-foreground'
      : avgYoyNum > 0
        ? 'text-success'
        : avgYoyNum < 0
          ? 'text-destructive'
          : 'text-muted-foreground'

  return (
    <div className='flex flex-col gap-1 py-1'>
      <div className='flex flex-col gap-1'>
        <div className='flex items-center justify-between text-sm'>
          <span className='text-muted-foreground'>Auf. Ges:</span>
          <span className='font-medium tabular-nums'>{numberFormatter(gesamtAuftraege)}</span>
        </div>
        {isCurrentYear && (
          <div className='flex items-center justify-between text-sm'>
            <span className='text-muted-foreground'>Auf. YTD:</span>
            <span className='font-medium tabular-nums'>{numberFormatter(ytdAuftraege)}</span>
          </div>
        )}
        {auftraegeYoyNum !== null && (
          <div className='flex items-center justify-between text-sm'>
            <span className='text-muted-foreground'>Auf. YoY:</span>
            <span className={`font-medium tabular-nums ${auftraegeYoyColor}`}>
              {auftraegeYoyNum > 0 ? '+' : ''}
              {percentFormatter(auftraegeYoyPercent)}
            </span>
          </div>
        )}
      </div>
      <div className='border-t border-border pt-1 flex flex-col gap-1'>
        <div className='flex items-center justify-between text-sm'>
          <span className='text-muted-foreground'>Ø Ges:</span>
          <span className='font-medium tabular-nums'>{priceFormatter(gesamtAvgUmsatzProAuftrag)}</span>
        </div>
        {isCurrentYear && (
          <div className='flex items-center justify-between text-sm'>
            <span className='text-muted-foreground'>Ø YTD:</span>
            <span className='font-medium tabular-nums'>{priceFormatter(ytdAvgUmsatzProAuftrag)}</span>
          </div>
        )}
        {avgYoyNum !== null && (
          <div className='flex items-center justify-between text-sm'>
            <span className='text-muted-foreground'>Ø YoY:</span>
            <span className={`font-medium tabular-nums ${avgYoyColor}`}>
              {avgYoyNum > 0 ? '+' : ''}
              {percentFormatter(avgUmsatzProAuftragYoyPercent)}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

interface NewCustomerRevenueCellProps {
  gesamtNeukundenUmsatz?: number | string | null
  ytdNeukundenUmsatz?: number | string | null
  gesamtKundenNeu?: number | string | null
  ytdKundenNeu?: number | string | null
  neukundenUmsatzYoyPercent?: number | string | null
  kundenNeuYoyPercent?: number | string | null
  isCurrentYear: boolean
}

function NewCustomerRevenueCell({
  gesamtNeukundenUmsatz,
  ytdNeukundenUmsatz,
  gesamtKundenNeu,
  ytdKundenNeu,
  neukundenUmsatzYoyPercent,
  kundenNeuYoyPercent,
  isCurrentYear
}: NewCustomerRevenueCellProps) {
  const hasData = gesamtNeukundenUmsatz !== undefined || ytdNeukundenUmsatz !== undefined

  if (!hasData) {
    return <span className='text-muted-foreground'>—</span>
  }

  const umsatzYoyNum = neukundenUmsatzYoyPercent != null ? Number(neukundenUmsatzYoyPercent) : null
  const kundenYoyNum = kundenNeuYoyPercent != null ? Number(kundenNeuYoyPercent) : null

  const umsatzYoyColor =
    umsatzYoyNum === null
      ? 'text-muted-foreground'
      : umsatzYoyNum > 0
        ? 'text-success'
        : umsatzYoyNum < 0
          ? 'text-destructive'
          : 'text-muted-foreground'

  const kundenYoyColor =
    kundenYoyNum === null
      ? 'text-muted-foreground'
      : kundenYoyNum > 0
        ? 'text-success'
        : kundenYoyNum < 0
          ? 'text-destructive'
          : 'text-muted-foreground'

  return (
    <div className='flex flex-col gap-1 py-1'>
      <div className='flex flex-col gap-1'>
        <div className='flex items-center justify-between text-sm'>
          <span className='text-muted-foreground'>Ums. Ges:</span>
          <span className='font-medium tabular-nums'>{priceFormatter(gesamtNeukundenUmsatz)}</span>
        </div>
        {isCurrentYear && (
          <div className='flex items-center justify-between text-sm'>
            <span className='text-muted-foreground'>Ums. YTD:</span>
            <span className='font-medium tabular-nums'>{priceFormatter(ytdNeukundenUmsatz)}</span>
          </div>
        )}
        {umsatzYoyNum !== null && (
          <div className='flex items-center justify-between text-sm'>
            <span className='text-muted-foreground'>Ums. YoY:</span>
            <span className={`font-medium tabular-nums ${umsatzYoyColor}`}>
              {umsatzYoyNum > 0 ? '+' : ''}
              {percentFormatter(neukundenUmsatzYoyPercent)}
            </span>
          </div>
        )}
      </div>
      <div className='border-t border-border pt-1 flex flex-col gap-1'>
        <div className='flex items-center justify-between text-sm'>
          <span className='text-muted-foreground'>NK Ges:</span>
          <span className='font-medium tabular-nums'>{numberFormatter(gesamtKundenNeu)}</span>
        </div>
        {isCurrentYear && (
          <div className='flex items-center justify-between text-sm'>
            <span className='text-muted-foreground'>NK YTD:</span>
            <span className='font-medium tabular-nums'>{numberFormatter(ytdKundenNeu)}</span>
          </div>
        )}
        {kundenYoyNum !== null && (
          <div className='flex items-center justify-between text-sm'>
            <span className='text-muted-foreground'>NK YoY:</span>
            <span className={`font-medium tabular-nums ${kundenYoyColor}`}>
              {kundenYoyNum > 0 ? '+' : ''}
              {percentFormatter(kundenNeuYoyPercent)}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

// ============================================
// PERFORMANCE COLUMN HELPERS
// ============================================

const currentYear = new Date().getFullYear()
const years = [2025, 2024, 2023, 2022] as const

type YearKey = 'year2025' | 'year2024' | 'year2023' | 'year2022'

function getYearKey(year: number): YearKey {
  return `year${year}` as YearKey
}

function createRevenueCustomerColumns<T extends { [K in YearKey]?: YearPerformanceData }>(
  headerPrefix: string = 'Umsatz + Kunden'
): DataGridColumn<T>[] {
  return years.map((year) => {
    const yearKey = getYearKey(year)
    const isCurrentYear = year === currentYear

    return {
      field: yearKey,
      header: `${headerPrefix} ${year}`,
      width: 180,
      sortable: true,
      render: (_value: unknown, row: T) => {
        const yearData = row[yearKey]
        return (
          <RevenueCustomerCell
            gesamtUmsatz={yearData?.gesamtUmsatz}
            ytdUmsatz={yearData?.ytdUmsatz}
            gesamtKunden={yearData?.gesamtKunden}
            ytdKunden={yearData?.ytdKunden}
            umsatzYoyPercent={yearData?.umsatzYoyPercent}
            kundenYoyPercent={yearData?.kundenYoyPercent}
            isCurrentYear={isCurrentYear}
          />
        )
      }
    }
  })
}

function createBgwColumns<T extends { [K in YearKey]?: YearPerformanceData }>(
  headerPrefix: string = 'BGW'
): DataGridColumn<T>[] {
  return years.map((year) => {
    const yearKey = getYearKey(year)
    const isCurrentYear = year === currentYear

    return {
      field: `${yearKey}_bgw` as keyof T & string,
      header: `${headerPrefix} ${year}`,
      width: 140,
      sortable: true,
      render: (_value: unknown, row: T) => {
        const yearData = row[yearKey]
        return (
          <MultiValueCell
            gesamtValue={yearData?.gesamtBgw}
            ytdValue={yearData?.ytdBgw}
            yoyPercent={yearData?.bgwYoyPercent}
            formatValue={priceFormatter}
            isCurrentYear={isCurrentYear}
          />
        )
      }
    }
  })
}

function createMargeColumns<T extends { [K in YearKey]?: YearPerformanceData }>(
  headerPrefix: string = 'Marge %'
): DataGridColumn<T>[] {
  return years.map((year) => {
    const yearKey = getYearKey(year)
    const isCurrentYear = year === currentYear

    return {
      field: `${yearKey}_marge` as keyof T & string,
      header: `${headerPrefix} ${year}`,
      width: 140,
      sortable: true,
      render: (_value: unknown, row: T) => {
        const yearData = row[yearKey]
        return (
          <MultiValueCell
            gesamtValue={yearData?.gesamtMarge}
            ytdValue={yearData?.ytdMarge}
            yoyPercent={yearData?.margeYoyDelta}
            formatValue={percentFormatter}
            isCurrentYear={isCurrentYear}
          />
        )
      }
    }
  })
}

function createOrdersAvgRevenueColumns<T extends { [K in YearKey]?: YearPerformanceData }>(
  headerPrefix: string = 'Aufträge + Ø Umsatz'
): DataGridColumn<T>[] {
  return years.map((year) => {
    const yearKey = getYearKey(year)
    const isCurrentYear = year === currentYear

    return {
      field: `${yearKey}_orders` as keyof T & string,
      header: `${headerPrefix} ${year}`,
      width: 180,
      sortable: true,
      render: (_value: unknown, row: T) => {
        const yearData = row[yearKey]
        return (
          <OrdersAvgRevenueCell
            gesamtAuftraege={yearData?.gesamtAuftraege}
            ytdAuftraege={yearData?.ytdAuftraege}
            gesamtAvgUmsatzProAuftrag={undefined}
            ytdAvgUmsatzProAuftrag={undefined}
            auftraegeYoyPercent={yearData?.auftraegeYoyPercent}
            avgUmsatzProAuftragYoyPercent={undefined}
            isCurrentYear={isCurrentYear}
          />
        )
      }
    }
  })
}

function createNewCustomerMetricsColumns<T extends { [K in YearKey]?: YearPerformanceData }>(
  headerPrefix: string = 'Neukunden'
): DataGridColumn<T>[] {
  return years.map((year) => {
    const yearKey = getYearKey(year)
    const isCurrentYear = year === currentYear

    return {
      field: `${yearKey}_newcust` as keyof T & string,
      header: `${headerPrefix} ${year}`,
      width: 180,
      sortable: true,
      render: (_value: unknown, row: T) => {
        const yearData = row[yearKey]
        return (
          <NewCustomerRevenueCell
            gesamtNeukundenUmsatz={yearData?.gesamtNeukundenUmsatz}
            ytdNeukundenUmsatz={yearData?.ytdNeukundenUmsatz}
            gesamtKundenNeu={yearData?.gesamtKundenNeu}
            ytdKundenNeu={yearData?.ytdKundenNeu}
            neukundenUmsatzYoyPercent={yearData?.neukundenUmsatzYoyPercent}
            kundenNeuYoyPercent={yearData?.kundenNeuYoyPercent}
            isCurrentYear={isCurrentYear}
          />
        )
      }
    }
  })
}

// ============================================
// REGION PERFORMANCE COLUMNS
// ============================================

export function createRegionPerformanceColumns(options?: { isRestrictedMode?: boolean }): DataGridColumn<RegionPerformanceGridRow>[] {
  const baseColumns: DataGridColumn<RegionPerformanceGridRow>[] = [
    {
      field: 'department',
      header: 'Region',
      width: 180,
      pinned: 'left',
      sortable: true
    },
    {
      field: 'rmId',
      header: 'RM',
      width: 100,
      pinned: 'left',
      sortable: true
    },
    {
      field: 'adms',
      header: 'ADMs',
      width: 80,
      pinned: 'left',
      sortable: false,
      render: (value) => {
        if (!value || value === '') {
          return <span className='text-muted-foreground'>—</span>
        }
        const admNumbers = String(value)
          .split(',')
          .map((adm: string) => adm.trim())
          .filter((adm: string) => adm !== '')
        return <span className='font-medium'>{admNumbers.length}</span>
      }
    }
  ]

  return [
    ...baseColumns,
    ...createRevenueCustomerColumns<RegionPerformanceGridRow>(),
    ...(options?.isRestrictedMode ? [] : createBgwColumns<RegionPerformanceGridRow>()),
    ...(options?.isRestrictedMode ? [] : createMargeColumns<RegionPerformanceGridRow>()),
    ...createOrdersAvgRevenueColumns<RegionPerformanceGridRow>(),
    ...createNewCustomerMetricsColumns<RegionPerformanceGridRow>()
  ]
}

// ============================================
// ADM PERFORMANCE COLUMNS
// ============================================

export function createAdmPerformanceColumns(options?: { isRestrictedMode?: boolean }): DataGridColumn<AdmPerformanceGridRow>[] {
  const baseColumns: DataGridColumn<AdmPerformanceGridRow>[] = [
    {
      field: 'admNummer',
      header: 'ADM',
      width: 100,
      pinned: 'left',
      sortable: true
    },
    {
      ...idmColumnWithField<AdmPerformanceGridRow>('idmId'),
      pinned: 'left',
      sortable: true
    },
    {
      field: 'vkg',
      header: 'VKG',
      width: 140,
      pinned: 'left',
      sortable: true
    },
    {
      field: 'idglId',
      header: 'IDGL',
      width: 100,
      pinned: 'left',
      sortable: true
    },
    {
      field: 'department',
      header: 'Region',
      width: 140,
      pinned: 'left',
      sortable: true
    },
    {
      field: 'rmId',
      header: 'RM',
      width: 100,
      pinned: 'left',
      sortable: true
    }
  ]

  return [
    ...baseColumns,
    ...createRevenueCustomerColumns<AdmPerformanceGridRow>(),
    ...(options?.isRestrictedMode ? [] : createBgwColumns<AdmPerformanceGridRow>()),
    ...(options?.isRestrictedMode ? [] : createMargeColumns<AdmPerformanceGridRow>()),
    ...createOrdersAvgRevenueColumns<AdmPerformanceGridRow>(),
    ...createNewCustomerMetricsColumns<AdmPerformanceGridRow>()
  ]
}

// ============================================
// RM PERFORMANCE COLUMNS
// ============================================

export function createRmPerformanceColumns(options?: { isRestrictedMode?: boolean }): DataGridColumn<RmPerformanceGridRow>[] {
  const baseColumns: DataGridColumn<RmPerformanceGridRow>[] = [
    {
      field: 'rmId',
      header: 'RM',
      width: 100,
      pinned: 'left',
      sortable: true,
      render: (value, row) => {
        const displayValue = String(value || row.rmId || '—')
        return <span className='font-medium'>{displayValue}</span>
      }
    },
    {
      field: 'regions',
      header: 'Regionen',
      width: 200,
      pinned: 'left',
      sortable: true,
      render: (value, row) => {
        const regions = String(value || row.regions || '')
        if (!regions) {
          return <span className='text-muted-foreground'>—</span>
        }
        return (
          <span className='truncate' title={regions}>
            {regions}
          </span>
        )
      }
    },
    {
      field: 'adms',
      header: 'ADMs',
      width: 80,
      pinned: 'left',
      sortable: false,
      render: (value) => {
        if (!value || value === '') {
          return <span className='text-muted-foreground'>—</span>
        }
        const admNumbers = String(value)
          .split(',')
          .map((adm: string) => adm.trim())
          .filter((adm: string) => adm !== '')
        return <span className='font-medium'>{admNumbers.length}</span>
      }
    }
  ]

  return [
    ...baseColumns,
    ...createRevenueCustomerColumns<RmPerformanceGridRow>(),
    ...(options?.isRestrictedMode ? [] : createBgwColumns<RmPerformanceGridRow>()),
    ...(options?.isRestrictedMode ? [] : createMargeColumns<RmPerformanceGridRow>()),
    ...createOrdersAvgRevenueColumns<RmPerformanceGridRow>(),
    ...createNewCustomerMetricsColumns<RmPerformanceGridRow>()
  ]
}

export const regionPerformanceFilters: DataGridFilter[] = []
export const admPerformanceFilters: DataGridFilter[] = []
export const rmPerformanceFilters: DataGridFilter[] = []

// ============================================
// CAMPAIGN CUSTOMER COLUMNS
// ============================================

const campaignCurrentYear = new Date().getFullYear()

export const baseCampaignCustomerColumns: DataGridColumn<CampaignCustomerGridRow>[] = [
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
    }
  },
  {
    field: 'customerName',
    header: 'Name',
    minWidth: 180,
    flex: 1
  },
  admColumn<CampaignCustomerGridRow>(),
  idmColumn<CampaignCustomerGridRow>(),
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
    field: 'contactsCount',
    header: 'Kontakte',
    width: 90,
    type: 'number',
    align: 'center'
  },
  {
    field: 'street',
    header: 'Straße',
    width: 150
  },
  {
    field: 'postalCode',
    header: 'PLZ',
    width: 70
  },
  {
    field: 'city',
    header: 'Ort',
    width: 120
  },
  {
    field: 'appointmentDate',
    header: 'Termin',
    width: 100,
    type: 'date'
  },
  {
    field: 'offerCount',
    header: 'Angebote',
    width: 90,
    type: 'number',
    align: 'right'
  },
  {
    field: 'contractCount',
    header: 'Aufträge',
    width: 90,
    type: 'number',
    align: 'right'
  },
  {
    field: 'grossIncome',
    header: 'Umsatz',
    width: 100,
    type: 'currency',
    align: 'right'
  },
  {
    field: 'currentYearIncome',
    header: campaignCurrentYear.toString(),
    width: 100,
    type: 'currency',
    align: 'right'
  },
  {
    field: 'lastYearIncome',
    header: (campaignCurrentYear - 1).toString(),
    width: 100,
    type: 'currency',
    align: 'right'
  },
  {
    field: 'for2YearIncome',
    header: (campaignCurrentYear - 2).toString(),
    width: 100,
    type: 'currency',
    align: 'right',
    hidden: true
  },
  {
    field: 'for3YearIncome',
    header: (campaignCurrentYear - 3).toString(),
    width: 100,
    type: 'currency',
    align: 'right',
    hidden: true
  },
  {
    field: 'for4YearIncome',
    header: (campaignCurrentYear - 4).toString(),
    width: 100,
    type: 'currency',
    align: 'right',
    hidden: true
  },
  {
    field: 'flagReason',
    header: 'Status',
    width: 130,
    type: 'status',
    status: {
      variant: (value) => getReportingFlagVariant(value as string)
    }
  },
  {
    field: 'reason',
    header: 'Statusdetail',
    width: 150
  },
  {
    field: 'comment',
    header: 'Notiz',
    width: 200
  },
  {
    field: 'updatedByName',
    header: 'Zuletzt bearbeitet von',
    width: 160,
    hidden: true
  },
  {
    field: 'updatedAt',
    header: 'Zuletzt bearbeitet',
    width: 130,
    type: 'date',
    hidden: true
  }
]

export interface CreateCampaignCustomerColumnsOptions {
  actions?: DataGridAction<CampaignCustomerGridRow>[]
}

export function createCampaignCustomerColumns({
  actions = []
}: CreateCampaignCustomerColumnsOptions = {}): DataGridColumn<CampaignCustomerGridRow>[] {
  const columns = [...baseCampaignCustomerColumns]

  if (actions.length > 0) {
    columns.push({
      field: 'actions' as keyof CampaignCustomerGridRow,
      header: '',
      type: 'actions',
      actions,
      pinned: 'right',
      width: 80
    })
  }

  return columns
}

export interface CampaignCustomerActionsParams {
  onViewDetails: (row: CampaignCustomerGridRow) => void
  onEditFlag: (row: CampaignCustomerGridRow) => void
}

export function createCampaignCustomerActions({
  onViewDetails,
  onEditFlag
}: CampaignCustomerActionsParams): DataGridAction<CampaignCustomerGridRow>[] {
  return [
    {
      icon: Eye,
      label: 'Details ansehen',
      onClick: onViewDetails
    },
    {
      icon: Pencil,
      label: 'Markieren',
      onClick: onEditFlag
    }
  ]
}

export interface CreateCampaignCustomerFiltersOptions {
  campaignId: string
  campaignStartDate?: string
  campaignEndDate?: string
}

export function createCampaignCustomerFilters({
  campaignStartDate,
  campaignEndDate
}: CreateCampaignCustomerFiltersOptions): DataGridFilter[] {
  return [
    {
      id: 'flagStatus',
      label: 'Status',
      field: 'flagStatus',
      type: 'select',
      options: CAMPAIGN_FLAG_OPTIONS,
      defaultValue: 'Alle'
    },
    {
      id: 'showAll',
      label: 'Alle anzeigen',
      field: 'showAll',
      type: 'boolean',
      defaultValue: false
    },
    {
      id: 'dateFrom',
      label: 'Von',
      field: 'dateFrom',
      type: 'date',
      defaultValue: campaignStartDate?.split('T')[0] ?? '',
      minDate: campaignStartDate,
      maxDate: campaignEndDate
    },
    {
      id: 'dateTo',
      label: 'Bis',
      field: 'dateTo',
      type: 'date',
      defaultValue: campaignEndDate?.split('T')[0] ?? '',
      minDate: campaignStartDate,
      maxDate: campaignEndDate
    }
  ]
}

// ============================================
// NEW CUSTOMER COLUMNS (CAMPAIGN)
// ============================================

export const baseNewCustomerColumns: DataGridColumn<NewCustomerGridRow>[] = [
  {
    field: 'customerId',
    header: 'Kunden-Nr.',
    width: 110,
    pinned: 'left',
    type: 'copyableLink',
    copyableLink: {
      href: (row) => (row.customerId ? `/info/customer/${row.customerId}` : '#'),
      internal: true,
      entityIcon: (value) => getCustomerEntityIcon(value)
    }
  },
  {
    field: 'ebiNr',
    header: 'EBI-Nr.',
    width: 100,
    type: 'copyable'
  },
  {
    field: 'name',
    header: 'Name',
    minWidth: 180,
    flex: 1,
    type: 'copyable'
  },
  {
    field: 'branch',
    header: 'Branche',
    width: 120
  },
  {
    field: 'contactsCount',
    header: 'Kontakte',
    width: 90,
    type: 'number',
    align: 'center'
  },
  admColumn<NewCustomerGridRow>(),
  idmColumn<NewCustomerGridRow>(),
  {
    field: 'region',
    header: 'AGR',
    width: 80
  },
  {
    field: 'salesGroup',
    header: 'VKG',
    width: 80
  },
  {
    field: 'appointmentDate',
    header: 'Termin',
    width: 100,
    type: 'date'
  },
  {
    field: 'flagReason',
    header: 'Status',
    width: 130,
    type: 'status',
    status: {
      variant: (value) => getReportingFlagVariant(value as string)
    }
  },
  {
    field: 'reason',
    header: 'Statusdetail',
    width: 150
  },
  {
    field: 'comment',
    header: 'Notiz',
    width: 200
  },
  {
    field: 'updatedByName',
    header: 'Zuletzt bearbeitet von',
    width: 160,
    hidden: true
  },
  {
    field: 'updatedAt',
    header: 'Zuletzt bearbeitet',
    width: 130,
    type: 'date',
    hidden: true
  },
  {
    field: 'offerCount',
    header: 'Angebote',
    width: 90,
    type: 'number',
    align: 'right'
  },
  {
    field: 'contractCount',
    header: 'Aufträge',
    width: 90,
    type: 'number',
    align: 'right'
  },
  {
    field: 'grossIncome',
    header: 'Umsatz',
    width: 100,
    type: 'currency',
    align: 'right'
  },
  {
    field: 'email',
    header: 'E-Mail',
    width: 180,
    type: 'copyable',
    hidden: true
  },
  {
    field: 'phoneNumber',
    header: 'Rufnummer',
    width: 130,
    type: 'copyable',
    hidden: true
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
  }
]

export interface CreateNewCustomerColumnsOptions {
  actions?: DataGridAction<NewCustomerGridRow>[]
  canChangeAdm?: boolean
}

export function createNewCustomerColumns({
  actions = []
}: CreateNewCustomerColumnsOptions = {}): DataGridColumn<NewCustomerGridRow>[] {
  const columns = [...baseNewCustomerColumns]

  if (actions.length > 0) {
    columns.push({
      field: 'actions' as keyof NewCustomerGridRow,
      header: '',
      type: 'actions',
      actions,
      pinned: 'right',
      width: 120
    })
  }

  return columns
}

export interface NewCustomerActionsParams {
  onViewDetails?: (row: NewCustomerGridRow) => void
  onEditFlag: (row: NewCustomerGridRow) => void
  onOpenContacts: (row: NewCustomerGridRow) => void
  onChangeAdm?: (row: NewCustomerGridRow) => void
  canChangeAdm?: boolean
}

export function createNewCustomerActions({
  onViewDetails,
  onEditFlag,
  onOpenContacts,
  onChangeAdm,
  canChangeAdm = false
}: NewCustomerActionsParams): DataGridAction<NewCustomerGridRow>[] {
  const actions: DataGridAction<NewCustomerGridRow>[] = []

  actions.push({
    icon: Pencil,
    label: 'Markieren',
    onClick: onEditFlag,
    hidden: (row) => !!row.customerId
  })

  if (onViewDetails) {
    actions.push({
      icon: Eye,
      label: 'Kunde anzeigen',
      onClick: onViewDetails,
      hidden: (row) => !row.customerId
    })
  }

  actions.push({
    icon: Users,
    label: 'Kontakte öffnen',
    onClick: onOpenContacts
  })

  if (canChangeAdm && onChangeAdm) {
    actions.push({
      icon: UserCog,
      label: 'Zuweisung ändern',
      onClick: onChangeAdm,
      hidden: (row) => !!row.customerId
    })
  }

  return actions
}

export interface CreateNewCustomerFiltersOptions {
  campaignId: string
  campaignStartDate?: string
  campaignEndDate?: string
}

export function createNewCustomerFilters({
  campaignStartDate,
  campaignEndDate
}: CreateNewCustomerFiltersOptions): DataGridFilter[] {
  return [
    {
      id: 'flagStatus',
      label: 'Status',
      field: 'flagStatus',
      type: 'select',
      options: CAMPAIGN_FLAG_OPTIONS,
      defaultValue: 'Alle'
    },
    {
      id: 'showAll',
      label: 'Alle anzeigen',
      field: 'showAll',
      type: 'boolean',
      defaultValue: false
    },
    {
      id: 'statusDetail',
      label: 'Statusdetail',
      field: 'statusDetail',
      type: 'select',
      options: CAMPAIGN_STATUS_DETAIL_OPTIONS,
      defaultValue: 'Alle'
    },
    {
      id: 'dateFrom',
      label: 'Von',
      field: 'dateFrom',
      type: 'date',
      defaultValue: campaignStartDate?.split('T')[0] ?? '',
      minDate: campaignStartDate,
      maxDate: campaignEndDate
    },
    {
      id: 'dateTo',
      label: 'Bis',
      field: 'dateTo',
      type: 'date',
      defaultValue: campaignStartDate?.split('T')[0] ?? '',
      minDate: campaignStartDate,
      maxDate: campaignEndDate
    }
  ]
}
