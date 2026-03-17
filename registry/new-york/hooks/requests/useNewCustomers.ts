'use client'

import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { gridService } from '@/api/services/grid.service'
import { useAuthContext } from '@/contexts/AuthContext'
import { isInMonth } from '@/utilities/dateFilters'
import type { CustomerGridDto } from '@/api/dtos/gridDtos/customerGridDto'
import type { NewCustomerItem } from '@/components/atomic/organisms/NewCustomersCard'

/** Options for useNewCustomers hook */
export interface UseNewCustomersOptions {
  /** Maximum number of customers to display (default: 5) */
  limit?: number
  /** Month to filter by (1-12). If undefined, shows all customers for the year */
  month?: number
  /** Year to filter by (default: current year) */
  year?: number
  /** Whether the query should run (default: true) */
  enabled?: boolean
}

/** Return type for useNewCustomers hook */
export interface UseNewCustomersResult {
  /** List of new customers (filtered by month, limited) */
  data: NewCustomerItem[] | undefined
  /** Total count of customers matching the filter (for "X von Y" display) */
  totalCount: number | undefined
  /** Whether data is loading */
  isLoading: boolean
  /** Whether count is loading */
  isLoadingCount: boolean
}

/**
 * Map CustomerGridDto to NewCustomerItem
 */
function mapToNewCustomerItem(customer: CustomerGridDto): NewCustomerItem {
  return {
    id: customer.id,
    customerName: customer.customerName ?? customer.customerShortName ?? customer.id,
    adm: customer.adm,
    creationDate: customer.creationDate ?? new Date().toISOString(),
    currentYearIncome: customer.currentYearIncome,
    branch: customer.branch,
    isWebshopCustomer: customer.isWebshopCustomer,
    purchasedInNewShop: customer.purchasedInNewShop
  }
}

/**
 * Hook to fetch recent new customers for the dashboard.
 *
 * Fetches customers created in the specified year via API (using `createdAt` filter),
 * then filters by month client-side (API doesn't support month-level filtering).
 *
 * Automatically refetches when alternate identity changes (user impersonation).
 *
 * @param options - Configuration options
 *
 * @example
 * ```tsx
 * // Current month (default)
 * const { data, totalCount, isLoading } = useNewCustomers()
 *
 * // Specific month
 * const { data, totalCount, isLoading } = useNewCustomers({ month: 1, year: 2026 })
 *
 * // Full year (no month filter)
 * const { data, totalCount, isLoading } = useNewCustomers({ month: undefined })
 * ```
 */
export function useNewCustomers(options: UseNewCustomersOptions = {}): UseNewCustomersResult {
  const currentDate = new Date()
  const {
    limit = 5,
    month = currentDate.getMonth() + 1, // Default: current month (1-12)
    year = currentDate.getFullYear(),
    enabled = true
  } = options

  const { alternateIdentity } = useAuthContext()

  // Fetch all customers for the year (API only supports year-level filtering via createdAt)
  // We fetch more than needed to ensure we have enough after client-side month filtering
  const fetchLimit = month !== undefined ? 300 : limit // Fetch more if filtering by month

  const query = useQuery({
    queryKey: ['customers.recent', year, fetchLimit, alternateIdentity],
    queryFn: async ({ signal }) => {
      const response = await gridService.customers.getAllPaged(
        {
          page: 1,
          pageSize: fetchLimit.toString(),
          sortColumn: 'CreationDate', // PascalCase für Backend
          sortDirection: 'desc',
          createdAt: year.toString(), // API uses createdAt for year filtering
          status: 'Aktiv',
          ShowAll: 'false', // CRITICAL: Enables ADM access filtering
          ignoreCount: true
        },
        signal
      )

      if (response.data.success && response.data.data) {
        return response.data.data.map(mapToNewCustomerItem)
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
    const monthFiltered = query.data.filter((customer) => isInMonth(customer.creationDate, year, month))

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
