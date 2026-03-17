'use client'

import * as React from 'react'
import Link from 'next/link'
import { Users, ArrowRight, Globe } from 'lucide-react'

// Atomic Design Components
import { Card, CardHeader, CardContent } from '@/components/atomic/atoms/Card'
import { Badge } from '@/components/atomic/atoms/Badge'
import { Spinner } from '@/components/atomic/atoms/Spinner'
import { EntityIcon, getEntityColorClasses } from '@/components/atomic/atoms/EntityIcon'
import { CopyableLink } from '@/components/atomic/atoms/CopyableLink'
import { Select, type SelectOption } from '@/components/atomic/atoms/Select'
import { getCustomerEntityIcon } from '@/components/atomic/organisms/DataGrid/config/sharedColumns'

// Utilities
import { formatDate } from '@/utilities/date'
import { formatPrice } from '@/utilities/format'
import { MONTH_OPTIONS } from '@/utilities/dateFilters'

/** Generate year options for the last 5 years */
function getYearOptions(): SelectOption[] {
  const currentYear = new Date().getFullYear()
  const years: SelectOption[] = []
  for (let i = 0; i < 5; i++) {
    const year = currentYear - i
    years.push({ value: year.toString(), label: year.toString() })
  }
  return years
}

// ============================================
// Types
// ============================================

/** New customer item mapped from CustomerGridDto */
export interface NewCustomerItem {
  /** Customer ID (Kundennummer) */
  id: string
  /** Customer name */
  customerName: string
  /** ADM (Außendienst-Mitarbeiter) */
  adm?: string
  /** "Kunde seit" date */
  creationDate: string | Date
  /** Revenue in current year (€ amount) */
  currentYearIncome?: number
  /** Industry/Branch */
  branch?: string
  /** Is registered in webshop */
  isWebshopCustomer?: boolean
  /** Has purchased in new webshop (optional) */
  purchasedInNewShop?: boolean
}

/** Props for NewCustomersCard (presentational - data fetching at page level) */
export interface NewCustomersCardProps {
  /** List of new customers to display */
  customers: NewCustomerItem[]
  /** Total count of customers matching filter (for "X von Y" display) */
  totalCount?: number
  /** Currently selected year */
  selectedYear?: number
  /** Callback when year selection changes */
  onYearChange?: (year: number) => void
  /** Currently selected month (1-12) */
  selectedMonth?: number
  /** Callback when month selection changes */
  onMonthChange?: (month: number) => void
  /** Loading state */
  isLoading?: boolean
}

// ============================================
// Sub-Components
// ============================================

interface CustomerRowProps {
  customer: NewCustomerItem
}

function CustomerRow({ customer }: CustomerRowProps): React.JSX.Element {
  const hasRevenue = customer.currentYearIncome != null && customer.currentYearIncome > 0

  const entityType = getCustomerEntityIcon(customer.id)
  const colorClasses = getEntityColorClasses(entityType)

  return (
    <div className='flex items-center gap-4 py-2 border-b border-border last:border-b-0'>
      {/* Kundennummer */}
      <div className='w-28 shrink-0 flex items-center gap-1'>
        <EntityIcon entityType={entityType} size='sm' className={colorClasses.text} />
        <CopyableLink
          href={`/info/customer/${customer.id}`}
          size='sm'
          internal
          showInternalIcon
          copyValue={customer.id}
        >
          {customer.id}
        </CopyableLink>
      </div>

      {/* Customer Name */}
      <div className='flex-1 min-w-0'>
        <span className='text-sm font-medium text-foreground truncate block'>{customer.customerName}</span>
      </div>

      {/* Kunde seit */}
      <div className='w-24 shrink-0 text-sm text-muted-foreground text-right'>{formatDate(customer.creationDate)}</div>

      {/* Umsatz */}
      <div className='w-24 shrink-0 text-sm text-right'>
        {hasRevenue ? (
          <span className='text-foreground'>€ {formatPrice(customer.currentYearIncome)}</span>
        ) : (
          <span className='text-muted-foreground'>—</span>
        )}
      </div>

      {/* Webshop Badge */}
      <div className='w-20 shrink-0 flex justify-center'>
        {customer.isWebshopCustomer ? (
          <Badge variant='success' size='sm' icon={<Globe className='h-3 w-3' />}>
            Web
          </Badge>
        ) : (
          <Badge variant='secondary' size='sm'>
            —
          </Badge>
        )}
      </div>
    </div>
  )
}

// ============================================
// Main Component
// ============================================

/**
 * NewCustomersCard - Shows the latest new customers with revenue status
 *
 * This is a presentational component. Data fetching should happen at the Page level.
 *
 * @example
 * ```tsx
 * <NewCustomersCard
 *   customers={newCustomers}
 *   totalCount={12}
 *   selectedYear={2026}
 *   onYearChange={(year) => setSelectedYear(year)}
 *   selectedMonth={1}
 *   onMonthChange={(month) => setSelectedMonth(month)}
 *   isLoading={isLoading}
 * />
 * ```
 */
function NewCustomersCard({
  customers,
  totalCount,
  selectedYear,
  onYearChange,
  selectedMonth,
  onMonthChange,
  isLoading = false
}: NewCustomersCardProps): React.JSX.Element {
  const currentYear = new Date().getFullYear()
  const currentMonth = new Date().getMonth() + 1

  // Use provided values or default to current year/month
  const activeYear = selectedYear ?? currentYear
  const activeMonth = selectedMonth ?? currentMonth

  // Get month name for display
  const monthName = MONTH_OPTIONS.find((m) => m.value === activeMonth.toString())?.label ?? ''

  // Generate year options (last 5 years)
  const yearOptions = getYearOptions()

  // Build URL for "Alle anzeigen" link with year filter + sort by newest first
  const allCustomersUrl = `/info?activeTab=customers&createdAt=${activeYear}&status=Aktiv&sortColumn=creationDate&sortDirection=desc`

  // Handle year change from Select
  const handleYearChange = (value: string) => {
    onYearChange?.(parseInt(value, 10))
  }

  // Handle month change from Select
  const handleMonthChange = (value: string) => {
    onMonthChange?.(parseInt(value, 10))
  }

  // Display count: "X von Y" or just count if no total
  const displayCount = customers.length
  const hasMoreCustomers = totalCount !== undefined && totalCount > displayCount

  return (
    <Card className='min-w-0'>
      <CardHeader className='flex flex-row items-start justify-between pb-2'>
        <div className='flex flex-col gap-1 min-w-0'>
          <div className='flex items-center gap-2 flex-wrap'>
            <Users className='h-4 w-4 text-primary' />
            <h2 className='heading-2'>Neukunden</h2>
            {/* Year Selector */}
            {onYearChange && (
              <Select
                value={activeYear.toString()}
                onValueChange={handleYearChange}
                options={yearOptions}
                size='sm'
                className='w-24'
              />
            )}
            {/* Month Selector */}
            {onMonthChange && (
              <Select
                value={activeMonth.toString()}
                onValueChange={handleMonthChange}
                options={MONTH_OPTIONS}
                size='sm'
                className='w-32'
              />
            )}
          </div>
          {/* Count subtitle: "X von Y Neukunden" */}
          {!isLoading && (
            <span className='text-sm text-muted-foreground'>
              {hasMoreCustomers
                ? `${displayCount} von ${totalCount} Neukunden im ${monthName} ${activeYear}`
                : `${totalCount ?? displayCount} Neukunden im ${monthName} ${activeYear}`}
            </span>
          )}
        </div>
        <Link href={allCustomersUrl} prefetch={false} className='flex items-center gap-1 text-sm text-primary hover:underline'>
          Alle anzeigen
          <ArrowRight className='h-4 w-4' />
        </Link>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <div className='flex items-center justify-center py-8'>
            <Spinner size='lg' />
          </div>
        ) : customers.length === 0 ? (
          <div className='flex items-center justify-center py-8 text-muted-foreground text-sm'>
            Keine Neukunden im {monthName} {activeYear}
          </div>
        ) : (
          <div className='overflow-x-auto'>
            <div className='flex flex-col min-w-[480px]'>
              {/* Table Header */}
              <div className='flex items-center gap-4 pb-2 border-b border-border text-xs font-medium text-muted-foreground uppercase tracking-wide'>
                <div className='w-28 shrink-0'>Kunden-Nr</div>
                <div className='flex-1 min-w-0'>Kunde</div>
                <div className='w-24 shrink-0 text-right'>Kunde seit</div>
                <div className='w-24 shrink-0 text-right'>Umsatz {activeYear}</div>
                <div className='w-20 shrink-0 text-center'>Webshop</div>
              </div>

              {/* Customer Rows */}
              {customers.map((customer) => (
                <CustomerRow key={customer.id} customer={customer} />
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

NewCustomersCard.displayName = 'NewCustomersCard'

export { NewCustomersCard }
