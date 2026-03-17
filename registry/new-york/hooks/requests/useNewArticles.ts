'use client'

import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { gridService } from '@/api/services/grid.service'
import { useAuthContext } from '@/contexts/AuthContext'
import type { ProductGridDto } from '@/api/dtos/gridDtos/productGridDto'
import type { NewArticleItem } from '@/components/atomic/organisms/NewArticlesCard'

/** Options for useNewArticles hook */
export interface UseNewArticlesOptions {
  /** Maximum number of articles to display (default: 5) */
  limit?: number
  /** Month to filter by (1-12). If undefined, shows all articles for the year */
  month?: number
  /** Year to filter by (default: current year) */
  year?: number
  /** Whether the query should run (default: true) */
  enabled?: boolean
}

/** Return type for useNewArticles hook */
export interface UseNewArticlesResult {
  /** List of new articles (filtered by month, limited) */
  data: NewArticleItem[] | undefined
  /** Total count of articles matching the filter (for "X von Y" display) */
  totalCount: number | undefined
  /** Whether data is loading */
  isLoading: boolean
  /** Whether count is loading */
  isLoadingCount: boolean
}

/**
 * Map ProductGridDto to NewArticleItem
 */
function mapToNewArticleItem(product: ProductGridDto): NewArticleItem {
  return {
    id: product.id,
    name: product.name,
    imgUrl: product.imgUrl,
    createdAt: product.createdAt ?? new Date().toISOString(),
    supplierNr: product.supplierNr,
    supplierId: product.supplierId,
    productResponsibleName: product.productResponsible,
    productResponsibleId: product.productResponsibleId,
    grossPrice: product.gross,
    isInShop: product.shopGroupId != null || product.sellStatus === true
  }
}

/**
 * Check if a date falls within a specific month/year
 */
function isInMonth(dateStr: string | Date | undefined, year: number, month: number): boolean {
  if (!dateStr) return false
  const date = new Date(dateStr)
  return date.getFullYear() === year && date.getMonth() + 1 === month
}

/**
 * Hook to fetch recent new articles for the dashboard.
 *
 * Fetches products created in the specified year via API (using `createdAt` filter),
 * then filters by month client-side (API doesn't support month-level filtering).
 *
 * Automatically refetches when alternate identity changes (user impersonation).
 *
 * @param options - Configuration options
 *
 * @example
 * ```tsx
 * // Current month (default)
 * const { data, totalCount, isLoading } = useNewArticles()
 *
 * // Specific month
 * const { data, totalCount, isLoading } = useNewArticles({ month: 1, year: 2026 })
 *
 * // Full year (no month filter)
 * const { data, totalCount, isLoading } = useNewArticles({ month: undefined })
 * ```
 */
export function useNewArticles(options: UseNewArticlesOptions = {}): UseNewArticlesResult {
  const currentDate = new Date()
  const {
    limit = 5,
    month = currentDate.getMonth() + 1, // Default: current month (1-12)
    year = currentDate.getFullYear(),
    enabled = true
  } = options

  const { alternateIdentity } = useAuthContext()

  // Fetch all articles for the year (API supports year-level filtering via createdAt parameter)
  // We fetch more than needed to ensure we have enough after client-side month filtering
  const fetchLimit = month !== undefined ? 300 : limit // Fetch more if filtering by month

  const query = useQuery({
    queryKey: ['products.recent', year, alternateIdentity],
    queryFn: async ({ signal }) => {
      // ProductsGrid API supports year-level filtering via CreatedAt parameter
      // We filter by year on the backend and by month client-side
      // Note: Backend expects PascalCase column names (CreatedAt, not createdAt)
      const response = await gridService.products.getAllPaged(
        {
          page: 1,
          pageSize: fetchLimit.toString(),
          sortColumn: 'CreatedAt',
          sortDirection: 'desc',
          status: 'Aktiv',
          inventoryStatus: 'Alle',
          createdAt: year.toString() // Jahr-Filter für Backend
        },
        signal
      )

      if (response.data.success && response.data.data) {
        return response.data.data.map(mapToNewArticleItem)
      }
      return []
    },
    enabled,
    staleTime: 1000 * 60 * 5, // 5 minutes fresh
    gcTime: 1000 * 60 * 60, // 1 hour in cache
    refetchOnWindowFocus: false
  })

  // Client-side filtering by month
  const { filteredData, totalCount } = useMemo(() => {
    if (!query.data) {
      return { filteredData: undefined, totalCount: undefined }
    }

    // If no month filter, return all data
    if (month === undefined) {
      return {
        filteredData: query.data.slice(0, limit),
        totalCount: query.data.length
      }
    }

    // Filter by month client-side
    const monthFiltered = query.data.filter((article) => isInMonth(article.createdAt, year, month))

    return {
      filteredData: monthFiltered.slice(0, limit),
      totalCount: monthFiltered.length
    }
  }, [query.data, month, year, limit])

  return {
    data: filteredData,
    totalCount,
    isLoading: query.isLoading,
    isLoadingCount: query.isLoading
  }
}
