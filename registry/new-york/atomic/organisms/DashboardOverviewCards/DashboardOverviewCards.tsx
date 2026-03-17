'use client'

import * as React from 'react'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { InfoCard } from '@/components/atomic/molecules/InfoCard'
import { Badge } from '@/components/atomic/atoms/Badge'
import { Button } from '@/components/atomic/atoms/Button'
import { Select, type SelectOption } from '@/components/atomic/atoms/Select'
import { EntityIcon } from '@/components/atomic/atoms/EntityIcon'
import { CopyableLink } from '@/components/atomic/atoms/CopyableLink'
import { EmployeePopoverWithData } from '@/components/atomic/organisms/EmployeePopoverWithData'
import { getCustomerEntityIcon } from '@/components/atomic/organisms/DataGrid/config/sharedColumns'
import { MONTH_OPTIONS } from '@/utilities/dateFilters'
import type { OpenOfferItem } from '@/hooks/requests/useOpenOffers'
import type { RecentContractItem } from '@/hooks/requests/useRecentContracts'
import type { NewCustomerItem } from '@/components/atomic/organisms/NewCustomersCard'
import type { NewArticleItem } from '@/components/atomic/organisms/NewArticlesCard'

// ============================================
// Types
// ============================================

export interface DashboardOverviewCardsProps {
  /** Open offers data */
  openOffers?: OpenOfferItem[]
  /** Total count of open offers */
  openOffersCount?: number
  /** Loading state for open offers */
  isLoadingOpenOffers?: boolean

  /** Recent contracts data */
  recentContracts?: RecentContractItem[]
  /** Total count of recent contracts */
  recentContractsCount?: number
  /** Loading state for recent contracts */
  isLoadingRecentContracts?: boolean

  /** New customers data (full objects) */
  newCustomers?: NewCustomerItem[]
  /** New customers count */
  newCustomersCount?: number
  /** Loading state for new customers */
  isLoadingNewCustomers?: boolean
  /** Selected year for customers filter */
  selectedCustomerYear?: number
  /** Callback when customer year changes */
  onCustomerYearChange?: (year: number) => void
  /** Selected month for customers filter */
  selectedCustomerMonth?: number
  /** Callback when customer month changes */
  onCustomerMonthChange?: (month: number) => void

  /** New articles data (full objects) */
  newArticles?: NewArticleItem[]
  /** New articles count */
  newArticlesCount?: number
  /** Loading state for new articles */
  isLoadingNewArticles?: boolean
  /** Selected year for articles filter */
  selectedArticleYear?: number
  /** Callback when article year changes */
  onArticleYearChange?: (year: number) => void
  /** Selected month for articles filter */
  selectedArticleMonth?: number
  /** Callback when article month changes */
  onArticleMonthChange?: (month: number) => void

  /** Navigation callback for "Alle anzeigen" links */
  onNavigate?: (path: string) => void
}

// ============================================
// Constants
// ============================================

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
// Helpers
// ============================================

function formatCurrency(value: number, currency = 'EUR'): string {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

function formatDate(dateStr?: string | Date): string {
  if (!dateStr) return '–'
  const date = new Date(dateStr)
  return date.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })
}

function daysUntil(dateStr?: string): number | null {
  if (!dateStr) return null
  const now = new Date()
  const target = new Date(dateStr)
  const diff = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  return diff
}

// ============================================
// Table Header component
// ============================================

function TableHeader({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'flex items-center gap-3 pb-2 border-b border-border text-xs font-medium text-muted-foreground uppercase tracking-wide',
        className
      )}
    >
      {children}
    </div>
  )
}

// ============================================
// Sub-components
// ============================================

function OffersList({ offers }: { offers: OpenOfferItem[] }) {
  if (offers.length === 0) {
    return <span className='text-xs text-muted-foreground'>Keine offenen Angebote</span>
  }

  return (
    <div className='overflow-x-auto'>
      <div className='flex flex-col min-w-[600px]'>
        <TableHeader>
          <div className='w-24 shrink-0'>Angebot</div>
          <div className='flex-1 min-w-0'>Kunde</div>
          <div className='w-16 shrink-0'>ADM</div>
          <div className='w-16 shrink-0'>IDM</div>
          <div className='w-24 shrink-0 text-right'>Wert</div>
          <div className='w-16 shrink-0 text-right'>Gültig bis</div>
        </TableHeader>
        {offers.slice(0, 3).map((offer) => {
          const days = daysUntil(offer.validTo)
          const isExpiringSoon = days !== null && days <= 7 && days >= 0
          const isExpired = days !== null && days < 0

          return (
            <div key={offer.id} className='flex items-center gap-3 py-1.5 text-xs border-b border-border/50 last:border-b-0'>
              <div className='w-24 shrink-0'>
                <CopyableLink href={`/spiralOffers/${offer.id}`} internal showInternalIcon size='sm'>
                  {offer.id}
                </CopyableLink>
              </div>
              <div className='flex-1 min-w-0 flex items-center gap-1'>
                <EntityIcon entityType={getCustomerEntityIcon(offer.adrNr)} size='xs' />
                <span className='truncate'>
                  {offer.customerName}
                  {offer.adrNr && <span className='text-muted-foreground'> ({offer.adrNr})</span>}
                </span>
              </div>
              <div className='w-16 shrink-0'>
                {offer.adm ? (
                  <div className='flex items-center gap-1'>
                    <EntityIcon entityType='adm' size='xs' />
                    <EmployeePopoverWithData id={offer.adm} size='sm' showInfoIcon={false} />
                  </div>
                ) : (
                  <span className='text-muted-foreground'>–</span>
                )}
              </div>
              <div className='w-16 shrink-0'>
                {offer.idm ? (
                  <div className='flex items-center gap-1'>
                    <EntityIcon entityType='idm' size='xs' />
                    <EmployeePopoverWithData id={offer.idm} size='sm' showInfoIcon={false} />
                  </div>
                ) : (
                  <span className='text-muted-foreground'>–</span>
                )}
              </div>
              <div className='w-24 shrink-0 text-right font-medium tabular-nums'>
                {formatCurrency(offer.value, offer.currency)}
              </div>
              <div
                className={cn(
                  'w-16 shrink-0 text-right tabular-nums',
                  isExpired ? 'text-destructive font-medium' : isExpiringSoon ? 'text-warning font-medium' : 'text-muted-foreground'
                )}
              >
                {formatDate(offer.validTo)}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function ContractsList({ contracts }: { contracts: RecentContractItem[] }) {
  if (contracts.length === 0) {
    return <span className='text-xs text-muted-foreground'>Keine Aufträge</span>
  }

  return (
    <div className='overflow-x-auto'>
      <div className='flex flex-col min-w-[600px]'>
        <TableHeader>
          <div className='w-24 shrink-0'>Auftrag</div>
          <div className='flex-1 min-w-0'>Kunde</div>
          <div className='w-16 shrink-0'>ADM</div>
          <div className='w-16 shrink-0'>IDM</div>
          <div className='w-24 shrink-0 text-right'>Wert</div>
          <div className='w-14 shrink-0 text-right'>Datum</div>
        </TableHeader>
        {contracts.slice(0, 3).map((contract) => (
          <div key={contract.id} className='flex items-center gap-3 py-1.5 text-xs border-b border-border/50 last:border-b-0'>
            <div className='w-24 shrink-0'>
              <CopyableLink href={`/contracts/${contract.id}`} internal showInternalIcon size='sm'>
                {contract.id}
              </CopyableLink>
            </div>
            <div className='flex-1 min-w-0 flex items-center gap-1'>
              <EntityIcon entityType={getCustomerEntityIcon(contract.customerNr)} size='xs' />
              <span className='truncate'>
                {contract.customerName}
                {contract.customerNr && <span className='text-muted-foreground'> ({contract.customerNr})</span>}
              </span>
            </div>
            <div className='w-16 shrink-0'>
              {contract.adm ? (
                <div className='flex items-center gap-1'>
                  <EntityIcon entityType='adm' size='xs' />
                  <EmployeePopoverWithData id={contract.adm} size='sm' showInfoIcon={false} />
                </div>
              ) : (
                <span className='text-muted-foreground'>–</span>
              )}
            </div>
            <div className='w-16 shrink-0'>
              {contract.idm ? (
                <div className='flex items-center gap-1'>
                  <EntityIcon entityType='idm' size='xs' />
                  <EmployeePopoverWithData id={contract.idm} size='sm' showInfoIcon={false} />
                </div>
              ) : (
                <span className='text-muted-foreground'>–</span>
              )}
            </div>
            <div className='w-24 shrink-0 text-right font-medium tabular-nums'>
              {formatCurrency(contract.contractValue, contract.currency)}
            </div>
            <div className='w-14 shrink-0 text-right text-muted-foreground tabular-nums'>
              {formatDate(contract.createdAt)}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function CustomersList({ customers }: { customers: NewCustomerItem[] }) {
  if (customers.length === 0) {
    return <span className='text-xs text-muted-foreground'>Keine Neukunden</span>
  }

  return (
    <div className='overflow-x-auto'>
      <div className='flex flex-col min-w-[360px]'>
        <TableHeader>
          <div className='w-24 shrink-0'>Kunden-Nr</div>
          <div className='flex-1 min-w-0'>Kunde</div>
          <div className='w-16 shrink-0'>ADM</div>
          <div className='w-16 shrink-0 text-right'>Datum</div>
        </TableHeader>
        {customers.slice(0, 3).map((customer) => (
          <div key={customer.id} className='flex items-center gap-3 py-1.5 text-xs border-b border-border/50 last:border-b-0'>
            <div className='w-24 shrink-0 flex items-center gap-1'>
              <EntityIcon entityType={getCustomerEntityIcon(customer.id)} size='xs' />
              <CopyableLink href={`/info/customer/${customer.id}`} internal showInternalIcon size='sm'>
                {customer.id}
              </CopyableLink>
            </div>
            <div className='flex-1 min-w-0 truncate'>{customer.customerName}</div>
            <div className='w-16 shrink-0'>
              {customer.adm ? (
                <div className='flex items-center gap-1'>
                  <EntityIcon entityType='adm' size='xs' />
                  <EmployeePopoverWithData id={customer.adm} size='sm' showInfoIcon={false} />
                </div>
              ) : (
                <span className='text-muted-foreground'>–</span>
              )}
            </div>
            <div className='w-16 shrink-0 text-right text-muted-foreground tabular-nums'>
              {formatDate(customer.creationDate)}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function ArticlesList({ articles }: { articles: NewArticleItem[] }) {
  if (articles.length === 0) {
    return <span className='text-xs text-muted-foreground'>Keine Neuartikel</span>
  }

  return (
    <div className='overflow-x-auto'>
      <div className='flex flex-col min-w-[300px]'>
        <TableHeader>
          <div className='w-24 shrink-0'>Artikel-Nr</div>
          <div className='flex-1 min-w-0'>Bezeichnung</div>
          <div className='w-16 shrink-0 text-right'>Datum</div>
        </TableHeader>
        {articles.slice(0, 3).map((article) => (
          <div key={article.id} className='flex items-center gap-3 py-1.5 text-xs border-b border-border/50 last:border-b-0'>
            <div className='w-24 shrink-0 flex items-center gap-1'>
              <EntityIcon entityType='product' size='xs' />
              <CopyableLink href={`/info/product/${article.id}`} internal showInternalIcon size='sm'>
                {article.id}
              </CopyableLink>
            </div>
            <div className='flex-1 min-w-0 truncate'>{article.name}</div>
            <div className='w-16 shrink-0 text-right text-muted-foreground tabular-nums'>
              {formatDate(article.createdAt)}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function YearMonthFilter({
  selectedYear,
  onYearChange,
  selectedMonth,
  onMonthChange,
}: {
  selectedYear?: number
  onYearChange?: (year: number) => void
  selectedMonth?: number
  onMonthChange?: (month: number) => void
}) {
  if (!onYearChange && !onMonthChange) return null

  const yearOptions = getYearOptions()

  return (
    <div className='flex items-center gap-2 mb-2'>
      {onYearChange && selectedYear !== undefined && (
        <Select
          value={selectedYear.toString()}
          onValueChange={(v) => onYearChange(parseInt(v, 10))}
          options={yearOptions}
          size='sm'
          className='w-20'
        />
      )}
      {onMonthChange && selectedMonth !== undefined && (
        <Select
          value={selectedMonth.toString()}
          onValueChange={(v) => onMonthChange(parseInt(v, 10))}
          options={MONTH_OPTIONS}
          size='sm'
          className='w-28'
        />
      )}
    </div>
  )
}

function ViewAllFooter({ label, path, onNavigate }: { label: string; path: string; onNavigate?: (path: string) => void }) {
  return (
    <Button
      variant='link'
      size='sm'
      className='h-auto p-0 text-xs gap-1'
      onClick={() => onNavigate?.(path)}
    >
      {label}
      <ArrowRight className='h-3 w-3' />
    </Button>
  )
}

// ============================================
// Component
// ============================================

function DashboardOverviewCards({
  openOffers,
  openOffersCount,
  isLoadingOpenOffers = false,
  recentContracts,
  recentContractsCount,
  isLoadingRecentContracts = false,
  newCustomers = [],
  newCustomersCount,
  isLoadingNewCustomers = false,
  selectedCustomerYear,
  onCustomerYearChange,
  selectedCustomerMonth,
  onCustomerMonthChange,
  newArticles = [],
  newArticlesCount,
  isLoadingNewArticles = false,
  selectedArticleYear,
  onArticleYearChange,
  selectedArticleMonth,
  onArticleMonthChange,
  onNavigate,
}: DashboardOverviewCardsProps): React.JSX.Element {
  // Build "Alle anzeigen" paths with filter params
  const customersPath = React.useMemo(() => {
    const params = new URLSearchParams({ activeTab: 'customers' })
    if (selectedCustomerYear) params.set('createdAt', selectedCustomerYear.toString())
    return `/info?${params.toString()}`
  }, [selectedCustomerYear])

  const articlesPath = React.useMemo(() => {
    const params = new URLSearchParams({ activeTab: 'products', status: 'Aktiv' })
    if (selectedArticleYear) params.set('createdAt', selectedArticleYear.toString())
    return `/info?${params.toString()}`
  }, [selectedArticleYear])

  return (
    <div className='grid grid-cols-1 lg:grid-cols-2 gap-4'>
      {/* Offene Angebote */}
      <InfoCard
        header='Offene Angebote'
        loading={isLoadingOpenOffers}
        badge={
          openOffersCount !== undefined ? (
            <Badge variant='default' size='sm'>
              {openOffersCount}
            </Badge>
          ) : undefined
        }
        footer={
          <ViewAllFooter label='Alle Angebote' path='/spiralOffers' onNavigate={onNavigate} />
        }
      >
        <OffersList offers={openOffers ?? []} />
      </InfoCard>

      {/* Letzte Aufträge */}
      <InfoCard
        header='Letzte Aufträge'
        loading={isLoadingRecentContracts}
        badge={
          recentContractsCount !== undefined ? (
            <Badge variant='default' size='sm'>
              {recentContractsCount}
            </Badge>
          ) : undefined
        }
        footer={
          <ViewAllFooter label='Alle Aufträge' path='/contracts' onNavigate={onNavigate} />
        }
      >
        <ContractsList contracts={recentContracts ?? []} />
      </InfoCard>

      {/* Neukunden */}
      <InfoCard
        header='Neukunden'
        loading={isLoadingNewCustomers}
        badge={
          newCustomersCount !== undefined ? (
            <Badge variant='default' size='sm'>
              {newCustomersCount}
            </Badge>
          ) : undefined
        }
        footer={
          <ViewAllFooter
            label='Alle Kunden'
            path={customersPath}
            onNavigate={onNavigate}
          />
        }
      >
        <YearMonthFilter
          selectedYear={selectedCustomerYear}
          onYearChange={onCustomerYearChange}
          selectedMonth={selectedCustomerMonth}
          onMonthChange={onCustomerMonthChange}
        />
        <CustomersList customers={newCustomers} />
      </InfoCard>

      {/* Neuartikel */}
      <InfoCard
        header='Neuartikel'
        loading={isLoadingNewArticles}
        badge={
          newArticlesCount !== undefined ? (
            <Badge variant='default' size='sm'>
              {newArticlesCount}
            </Badge>
          ) : undefined
        }
        footer={
          <ViewAllFooter
            label='Alle Artikel'
            path={articlesPath}
            onNavigate={onNavigate}
          />
        }
      >
        <YearMonthFilter
          selectedYear={selectedArticleYear}
          onYearChange={onArticleYearChange}
          selectedMonth={selectedArticleMonth}
          onMonthChange={onArticleMonthChange}
        />
        <ArticlesList articles={newArticles} />
      </InfoCard>
    </div>
  )
}

DashboardOverviewCards.displayName = 'DashboardOverviewCards'

export { DashboardOverviewCards }
