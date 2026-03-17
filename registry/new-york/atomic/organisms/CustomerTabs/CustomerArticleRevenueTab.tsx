'use client'

import * as React from 'react'
import { useMemo, useCallback, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { Eye } from 'lucide-react'

import { SmartGrid, type SmartGridEntityHeader } from '@/components/atomic/organisms/SmartGrid'
import type { DataGridAction } from '@/components/atomic/organisms/DataGrid'
import type { CustomerArticleRevenueGridRow } from '@/components/atomic/organisms/DataGrid/config/products'
import { QRCodeSVG } from 'qrcode.react'
import { Card, CardContent } from '@/components/atomic/atoms/Card'
import { ProductImage } from '@/components/atomic/molecules/ProductImage/ProductImage'
import { EntityIcon } from '@/components/atomic/atoms/EntityIcon/EntityIcon'
import { InfoCard } from '@/components/atomic/molecules/InfoCard'
import { getEntityColorClasses } from '@/types/entities'
import { getVisibleYears } from '@/utilities/date'
import { formatSpiralProductNumber, formatPrice } from '@/utilities/format'
import { cn } from '@/lib/utils'
import { gridService } from '@/api/services/grid.service'
import type { CustomerArticleRevenueSummaryDto } from '@/api/dtos/gridDtos'

// ============================================
// Types
// ============================================

export interface CustomerArticleRevenueTabProps {
  /** Customer ID to filter article revenue by */
  customerId: string
  /** Entity header to display above the grid (replaces Hero Section) */
  entityHeader?: SmartGridEntityHeader
  /** Callback when a revenue/quantity cell is clicked (navigates to sales tab) */
  onRevenueCellClick?: (articleId: string, year: number) => void
}

// ============================================
// Revenue Gallery Card
// ============================================

const years = getVisibleYears(4)
const fullYearLabels = years.map(String)
const yearLabels = fullYearLabels.map((y) => y.slice(-2))
const productColorClasses = getEntityColorClasses('product')

function RevenueGalleryCard({
  product,
  onClick,
  onRevenueCellClick
}: {
  product: CustomerArticleRevenueGridRow
  onClick: () => void
  onRevenueCellClick?: (articleId: string, year: number) => void
}): React.JSX.Element {
  const colorClasses = productColorClasses
  const webshopUrl = `https://shop.spiral.at/Produkt/Detail/${product.id}`
  const revenues = [product.revenue0, product.revenue1, product.revenue2, product.revenue3]
  const quantities = [product.quantity0, product.quantity1, product.quantity2, product.quantity3]

  return (
    <Card className='group h-full cursor-pointer transition-shadow hover:shadow-md' onClick={onClick}>
      <CardContent className='flex flex-col gap-3 p-4'>
        {/* Image + QR Code */}
        <div className='flex items-start justify-between gap-2'>
          <ProductImage src={product.imgUrl} alt={product.name} size='md' showLightbox={false} showCount={false} className='shrink-0' />
          <div className='shrink-0'>
            <QRCodeSVG value={webshopUrl} size={96} level='L' className='rounded' />
          </div>
        </div>

        {/* Article badge */}
        <div
          className={cn(
            'inline-flex w-fit items-center gap-1 rounded-md border px-1.5 py-0.5',
            colorClasses.bg,
            colorClasses.border
          )}
        >
          <EntityIcon entityType='product' size='xs' className={colorClasses.text} />
          <span className={cn('text-xs font-semibold tabular-nums', colorClasses.text)}>
            {formatSpiralProductNumber(product.id)}
          </span>
        </div>

        {/* Product name */}
        <p className='line-clamp-2 text-sm leading-snug text-foreground' title={product.name}>
          {product.name}
        </p>

        {/* Revenue/Quantity mini table */}
        <table className='w-full text-xs tabular-nums'>
          <thead>
            <tr className='border-b border-border'>
              <th className='pb-1 text-left font-normal text-muted-foreground' />
              {yearLabels.map((label) => (
                <th key={label} className='pb-1 text-right font-semibold text-muted-foreground'>
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className='py-1 pr-2 text-muted-foreground'>Umsatz</td>
              {revenues.map((rev, i) => {
                const hasValue = rev != null && rev > 0
                return (
                  <td
                    key={i}
                    className={cn(
                      'py-1 text-right font-semibold text-foreground',
                      hasValue && onRevenueCellClick && 'cursor-pointer hover:text-primary'
                    )}
                    onClick={
                      hasValue && onRevenueCellClick
                        ? (e) => {
                            e.stopPropagation()
                            onRevenueCellClick(product.id, years[i])
                          }
                        : undefined
                    }
                  >
                    {!rev && !quantities[i] ? '–' : rev ? formatPrice(rev, true) : '0,00 EUR'}
                  </td>
                )
              })}
            </tr>
            <tr>
              <td className='py-1 pr-2 text-muted-foreground'>Menge</td>
              {quantities.map((qty, i) => {
                const hasValue = qty != null && qty > 0
                return (
                  <td
                    key={i}
                    className={cn(
                      'py-1 text-right text-foreground',
                      hasValue && onRevenueCellClick && 'cursor-pointer hover:text-primary'
                    )}
                    onClick={
                      hasValue && onRevenueCellClick
                        ? (e) => {
                            e.stopPropagation()
                            onRevenueCellClick(product.id, years[i])
                          }
                        : undefined
                    }
                  >
                    {qty ? qty.toLocaleString('de-DE') : '–'}
                  </td>
                )
              })}
            </tr>
          </tbody>
        </table>
      </CardContent>
    </Card>
  )
}

// ============================================
// Revenue Summary Bar (InfoCard-based, same style as SalesStatisticsBar)
// ============================================

function RevenueSummaryBar({
  data,
  isLoading
}: {
  data: CustomerArticleRevenueSummaryDto | undefined
  isLoading: boolean
}): React.JSX.Element {
  const colorClasses = productColorClasses
  const revenues = [data?.revenueSum0, data?.revenueSum1, data?.revenueSum2, data?.revenueSum3]
  const articleCounts = [data?.articleCount0, data?.articleCount1, data?.articleCount2, data?.articleCount3]

  return (
    <div className='hidden lg:flex items-stretch border-b bg-muted/30'>
      <InfoCard
        header='Artikel'
        value={data?.totalArticles?.toLocaleString('de-DE')}
        loading={isLoading}
        size='inline'
        accentBorder='primary'
        className='flex-1'
      />
      <InfoCard
        header={`Mehrjährig (${fullYearLabels[0]}+${fullYearLabels[1]})`}
        value={data?.articlesMultiYear?.toLocaleString('de-DE')}
        loading={isLoading}
        size='inline'
        className='flex-1'
      />
      {fullYearLabels.map((year, i) => (
        <InfoCard
          key={year}
          header={year}
          value={
            <span className='inline-flex items-center gap-2'>
              <span>{revenues[i] ? revenues[i]!.toLocaleString('de-DE', { maximumFractionDigits: 0 }) : '0'} €</span>
              <span className={cn('inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5', colorClasses.bg, colorClasses.border)}>
                <EntityIcon entityType='product' size='xs' className={colorClasses.text} />
                <span className={cn('text-xs font-semibold tabular-nums', colorClasses.text)}>{articleCounts[i] ?? 0}</span>
              </span>
            </span>
          }
          loading={isLoading}
          size='inline'
          className='flex-1'
        />
      ))}
    </div>
  )
}

// ============================================
// Component
// ============================================

export function CustomerArticleRevenueTab({
  customerId,
  entityHeader,
  onRevenueCellClick
}: CustomerArticleRevenueTabProps): React.JSX.Element {
  const router = useRouter()

  const [activeSearchText, setActiveSearchText] = useState<string | undefined>(undefined)
  const [activeFamilyId, setActiveFamilyId] = useState<string | undefined>(undefined)

  const handleActiveFiltersChange = useCallback(
    (state: { filters: Record<string, unknown>; searchValue: string }) => {
      setActiveSearchText(state.searchValue || undefined)
      setActiveFamilyId(state.filters.familyId ? String(state.filters.familyId) : undefined)
    },
    []
  )

  const actions: DataGridAction<CustomerArticleRevenueGridRow>[] = useMemo(
    () => [
      {
        icon: Eye,
        label: 'Artikel anzeigen',
        onClick: (row) => router.push(`/info/product/${row.id}`)
      }
    ],
    [router]
  )

  const { data: summary, isLoading: isSummaryLoading } = useQuery({
    queryKey: ['customerArticleRevenueSummary', customerId, activeSearchText, activeFamilyId],
    queryFn: async ({ signal }) => {
      const response = await gridService.customerArticleRevenue.getSummary(
        customerId,
        activeSearchText,
        activeFamilyId,
        signal
      )
      return response.data
    },
    enabled: !!customerId,
    staleTime: 1000 * 60,
    gcTime: 1000 * 60 * 60
  })

  return (
    <SmartGrid
      preset='customerArticleRevenue'
      customerId={customerId}
      gridId='customer-article-revenue'
      entityHeader={entityHeader}
      actions={actions}
      onActiveFiltersChange={handleActiveFiltersChange}
      galleryEnabled
      columnOptions={{ onRevenueCellClick }}
      galleryCardRenderer={(row) => {
        const product = row as unknown as CustomerArticleRevenueGridRow
        return (
          <RevenueGalleryCard
            product={product}
            onClick={() => router.push(`/info/product/${product.id}`)}
            onRevenueCellClick={onRevenueCellClick}
          />
        )
      }}
      summaryContent={<RevenueSummaryBar data={summary} isLoading={isSummaryLoading} />}
    />
  )
}
