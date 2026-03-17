'use client'

import * as React from 'react'
import Link from 'next/link'
import { Package, ArrowRight } from 'lucide-react'

// Atomic Design Components
import { Card, CardHeader, CardContent } from '@/components/atomic/atoms/Card'
import { Spinner } from '@/components/atomic/atoms/Spinner'
import { EntityIcon, getEntityColorClasses } from '@/components/atomic/atoms/EntityIcon'
import { CopyableLink } from '@/components/atomic/atoms/CopyableLink'
import { Select, type SelectOption } from '@/components/atomic/atoms/Select'
import { EmployeePopoverWithData } from '@/components/atomic/organisms/EmployeePopoverWithData'

// Utilities
import { formatDate } from '@/utilities/date'
import { formatPrice, formatSpiralProductNumber } from '@/utilities/format'

// ============================================
// Constants
// ============================================

/** German month names for dropdown */
const MONTH_OPTIONS: SelectOption[] = [
  { value: '1', label: 'Januar' },
  { value: '2', label: 'Februar' },
  { value: '3', label: 'März' },
  { value: '4', label: 'April' },
  { value: '5', label: 'Mai' },
  { value: '6', label: 'Juni' },
  { value: '7', label: 'Juli' },
  { value: '8', label: 'August' },
  { value: '9', label: 'September' },
  { value: '10', label: 'Oktober' },
  { value: '11', label: 'November' },
  { value: '12', label: 'Dezember' }
]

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

/** Extract initials or short name from PM name */
function getShortPMName(name?: string): string {
  if (!name) return '—'
  const parts = name.trim().split(/\s+/)
  if (parts.length === 0) return '—'
  if (parts.length === 1) return parts[0].substring(0, 8)
  // Return first initial + last name initial
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}

// ============================================
// Types
// ============================================

/** New article item mapped from ProductGridDto */
export interface NewArticleItem {
  /** Product ID (Artikelnummer) */
  id: string
  /** Product name */
  name: string
  /** Product image URL */
  imgUrl?: string
  /** Creation date (Artikelgeburt) */
  createdAt: string | Date
  /** Supplier number */
  supplierNr?: string
  /** Supplier ID for link/popover */
  supplierId?: string
  /** Product Manager name */
  productResponsibleName?: string
  /** Product Manager RS2 ID for EmployeePopover */
  productResponsibleId?: string
  /** Gross price */
  grossPrice?: number
  /** Is product in shop (shopGroupId !== null || sellStatus) */
  isInShop: boolean
}

/** Props for NewArticlesCard (presentational - data fetching at page level) */
export interface NewArticlesCardProps {
  /** List of new articles to display */
  articles: NewArticleItem[]
  /** Total count of articles matching filter (for "X von Y" display) */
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

interface ArticleRowProps {
  article: NewArticleItem
}

function ArticleRow({ article }: ArticleRowProps): React.JSX.Element {
  const hasPrice = article.grossPrice != null && article.grossPrice > 0

  const colorClasses = getEntityColorClasses('product')
  const formattedId = formatSpiralProductNumber(article.id)

  return (
    <div className='flex items-center gap-4 py-2 border-b border-border last:border-b-0'>
      {/* Artikelnummer */}
      <div className='w-28 shrink-0 flex items-center gap-1'>
        <EntityIcon entityType='product' size='sm' className={colorClasses.text} />
        <CopyableLink href={`/info/product/${article.id}`} size='sm' internal showInternalIcon copyValue={article.id}>
          {formattedId}
        </CopyableLink>
      </div>

      {/* Article Name */}
      <div className='flex-1 min-w-0'>
        <span className='text-sm font-medium text-foreground truncate block'>{article.name}</span>
      </div>

      {/* Artikelgeburt */}
      <div className='w-24 shrink-0 text-sm text-muted-foreground text-right'>{formatDate(article.createdAt)}</div>

      {/* Lieferant mit EntityIcon + Link */}
      <div className='w-24 shrink-0 text-sm text-right'>
        {article.supplierId ? (
          <span className='inline-flex items-center justify-end gap-1'>
            <EntityIcon entityType='supplier' size='sm' className={getEntityColorClasses('supplier').text} />
            <CopyableLink
              href={`/info/supplier/${article.supplierId}`}
              size='sm'
              internal
              showInternalIcon={false}
              copyValue={article.supplierId}
            >
              {article.supplierNr || article.supplierId}
            </CopyableLink>
          </span>
        ) : (
          <span className='text-muted-foreground'>—</span>
        )}
      </div>

      {/* PVA mit Popover */}
      <div className='w-16 shrink-0 text-sm text-center'>
        {article.productResponsibleId ? (
          <EmployeePopoverWithData
            id={article.productResponsibleId}
            displayText={getShortPMName(article.productResponsibleName)}
            showInfoIcon={true}
            size='sm'
          />
        ) : (
          <span className='text-muted-foreground'>—</span>
        )}
      </div>

      {/* Preis */}
      <div className='w-20 shrink-0 text-sm text-right'>
        {hasPrice ? (
          <span className='text-foreground'>€ {formatPrice(article.grossPrice)}</span>
        ) : (
          <span className='text-muted-foreground'>—</span>
        )}
      </div>
    </div>
  )
}

// ============================================
// Main Component
// ============================================

/**
 * NewArticlesCard - Shows the latest new articles with shop status
 *
 * This is a presentational component. Data fetching should happen at the Page level.
 *
 * @example
 * ```tsx
 * <NewArticlesCard
 *   articles={newArticles}
 *   totalCount={12}
 *   selectedYear={2026}
 *   onYearChange={(year) => setSelectedYear(year)}
 *   selectedMonth={1}
 *   onMonthChange={(month) => setSelectedMonth(month)}
 *   isLoading={isLoading}
 * />
 * ```
 */
function NewArticlesCard({
  articles,
  totalCount,
  selectedYear,
  onYearChange,
  selectedMonth,
  onMonthChange,
  isLoading = false
}: NewArticlesCardProps): React.JSX.Element {
  const currentYear = new Date().getFullYear()
  const currentMonth = new Date().getMonth() + 1

  // Use provided values or default to current year/month
  const activeYear = selectedYear ?? currentYear
  const activeMonth = selectedMonth ?? currentMonth

  // Get month name for display
  const monthName = MONTH_OPTIONS.find((m) => m.value === activeMonth.toString())?.label ?? ''

  // Generate year options (last 5 years)
  const yearOptions = getYearOptions()

  // Build URL for "Alle anzeigen" link with year filter + sort by creation date
  const allArticlesUrl = `/info?activeTab=products&createdAt=${activeYear}&sortColumn=createdAt&sortDirection=desc`

  // Handle year change from Select
  const handleYearChange = (value: string) => {
    onYearChange?.(parseInt(value, 10))
  }

  // Handle month change from Select
  const handleMonthChange = (value: string) => {
    onMonthChange?.(parseInt(value, 10))
  }

  // Display count: "X von Y" or just count if no total
  const displayCount = articles.length
  const hasMoreArticles = totalCount !== undefined && totalCount > displayCount

  return (
    <Card className='min-w-0'>
      <CardHeader className='flex flex-row items-start justify-between pb-2'>
        <div className='flex flex-col gap-1 min-w-0'>
          <div className='flex items-center gap-2 flex-wrap'>
            <Package className='h-4 w-4 text-primary' />
            <h2 className='heading-2'>Neuartikel</h2>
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
          {/* Count subtitle: "X von Y Neuartikel" */}
          {!isLoading && (
            <span className='text-sm text-muted-foreground'>
              {hasMoreArticles
                ? `${displayCount} von ${totalCount} Neuartikel im ${monthName} ${activeYear}`
                : `${totalCount ?? displayCount} Neuartikel im ${monthName} ${activeYear}`}
            </span>
          )}
        </div>
        <Link href={allArticlesUrl} prefetch={false} className='flex items-center gap-1 text-sm text-primary hover:underline'>
          Alle anzeigen
          <ArrowRight className='h-4 w-4' />
        </Link>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <div className='flex items-center justify-center py-8'>
            <Spinner size='lg' />
          </div>
        ) : articles.length === 0 ? (
          <div className='flex items-center justify-center py-8 text-muted-foreground text-sm'>
            Keine Neuartikel im {monthName} {activeYear}
          </div>
        ) : (
          <div className='overflow-x-auto'>
            <div className='flex flex-col min-w-[540px]'>
              {/* Table Header */}
              <div className='flex items-center gap-4 pb-2 border-b border-border text-xs font-medium text-muted-foreground uppercase tracking-wide'>
                <div className='w-28 shrink-0'>Artikel-Nr</div>
                <div className='flex-1 min-w-0'>Bezeichnung</div>
                <div className='w-24 shrink-0 text-right'>Geburt</div>
                <div className='w-24 shrink-0 text-right'>Lieferant</div>
                <div className='w-16 shrink-0 text-center'>PVA</div>
                <div className='w-20 shrink-0 text-right'>Preis</div>
              </div>

              {/* Article Rows */}
              {articles.map((article) => (
                <ArticleRow key={article.id} article={article} />
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

NewArticlesCard.displayName = 'NewArticlesCard'

export { NewArticlesCard }
