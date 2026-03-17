'use client'

import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/models/queryKeyTypes'
import { productService } from '@/api/services/product.service'
import { orderService } from '@/api/services/orders.service'
import { gridService } from '@/api/services/grid.service'

import type { ProductDetailBundleDto } from '@/api/dtos/productDetailBundleDto'
import type { ProductStockDto } from '@/api/dtos/productStockDto'
import type { OrderItemGroupDto } from '@/api/dtos/orderItemDto'
import type { YearlyProductSellStatistic } from '@/api/dtos/yearyProductSellStatistic'
import type { SetItemGridDto } from '@/api/dtos/gridDtos/setItemGridDto'

/**
 * Optimized data fetching hook for Product Detail page.
 * Uses a single combined endpoint to fetch most data in one request,
 * reducing ~13 separate API calls to 1 + a few lazy-loaded extras.
 *
 * Remaining separate calls (not in bundle):
 * - Sell statistics (has variable query params: customerId, useFamily, useVariant)
 * - Branche statistics (has variable query params)
 * - Full inventory (only when modal opens)
 * - Order history (only when modal opens)
 * - Product history (only when modal opens)
 * - Set backlogs (grid query with filtering)
 */
export function useProductDetailBundle(
  productId: string,
  customerId?: string,
  options?: {
    enableInventory?: boolean
    enableOrders?: boolean
    inventoryModalOpen?: boolean
    orderHistoryModalOpen?: boolean
  }
) {
  const {
    enableInventory: _enableInventory = true,
    enableOrders = true,
    inventoryModalOpen = false,
    orderHistoryModalOpen = false
  } = options ?? {}

  // ============================================
  // Main Bundle (replaces ~13 separate calls)
  // ============================================
  const { data: bundle, isLoading: isLoadingBundle } = useQuery<ProductDetailBundleDto>({
    queryKey: ['PRODUCT.DETAIL_BUNDLE', productId, customerId],
    queryFn: async ({ signal }) => {
      const response = await productService.getDetailBundle(productId, customerId, signal)
      return response.data.success ? response.data.data : ({} as ProductDetailBundleDto)
    },
    enabled: !!productId,
    staleTime: 1000 * 60 * 2, // 2 minutes
    gcTime: 1000 * 60 * 60 // 1 hour in cache
  })

  // ============================================
  // Sell Statistics (separate - has variable params)
  // ============================================
  const { data: stockStatistics } = useQuery<YearlyProductSellStatistic[]>({
    queryKey: [QUERY_KEYS.PRODUCT.SELL_STATISTICS, productId],
    queryFn: async ({ signal }) => {
      const response = await productService.getSellStatistics(productId, undefined, false, false, signal)
      return response.data.success ? response.data.data : []
    },
    enabled: !!productId,
    gcTime: 1000 * 60 * 60
  })

  // ============================================
  // Modal-gated data (lazy-loaded)
  // ============================================

  // Full inventory (only when modal opens)
  const { data: fullInventoryData, isLoading: isLoadingFullInventory } = useQuery<ProductStockDto[]>({
    queryKey: [QUERY_KEYS.PRODUCT.INVENTORY_FULL, productId],
    queryFn: async () => {
      const response = await productService.getInventoryDetails(productId, true)
      return response.data.success ? response.data.data : []
    },
    enabled: !!productId && inventoryModalOpen,
    gcTime: 1000 * 60 * 60
  })

  // Order history (only when modal opens)
  const { data: orderHistory, isLoading: isLoadingOrderHistory } = useQuery<OrderItemGroupDto[]>({
    queryKey: [QUERY_KEYS.ORDERS.HISTORY, productId],
    queryFn: async ({ signal }) => {
      const response = await orderService.getOrderHistory(productId, signal)
      return response.data.success ? response.data.data : []
    },
    enabled: !!productId && orderHistoryModalOpen,
    gcTime: 1000 * 60 * 60
  })

  // Set backlogs (grid query, not part of bundle)
  const { data: setBacklogs, isLoading: isLoadingSetBacklogs } = useQuery<SetItemGridDto[]>({
    queryKey: [QUERY_KEYS.PRODUCT.SET_BACKLOGS, productId],
    queryFn: async ({ signal }) => {
      const response = await gridService.productSets.getAllPaged(
        {
          productId,
          page: 1,
          pageSize: '100',
          sortColumn: 'id',
          sortDirection: 'asc'
        },
        signal
      )
      const items = (response.data?.data as SetItemGridDto[]) ?? []
      return items.filter((item) => Number(item.neededStockDifference) > 0)
    },
    enabled: !!productId && enableOrders,
    staleTime: 1000 * 60 * 5
  })

  // ============================================
  // Extract data from bundle
  // ============================================
  const allOpenOrders = bundle?.openOrders?.flatMap((group) => group.orders) ?? []

  return {
    // CalcRow data (from bundle)
    priceFindingData: bundle?.priceFinding ?? null,
    isLoadingPriceFinding: isLoadingBundle,
    packagingSize: bundle?.packaging ?? null,
    updatePackagingInfo: undefined,
    isLoadingPackaging: isLoadingBundle,
    prices: bundle?.prices ?? null,
    isLoadingPrices: isLoadingBundle,
    customerPrice: bundle?.customerPrice ?? null,
    isLoadingCustomerPrice: isLoadingBundle,

    // SellCard data (from bundle)
    customerGroup: bundle?.customerGroup?.[0] ?? null,
    isLoadingCustomerGroup: isLoadingBundle,

    // StockCard data (from bundle + separate)
    stockData: bundle?.inventorySummary ?? null,
    isLoadingStock: isLoadingBundle,
    fullInventoryData,
    isLoadingFullInventory,
    stockStatistics,

    // OrdersCard data (from bundle + separate)
    openOrders: bundle?.openOrders ?? null,
    allOpenOrders,
    isLoadingOpenOrders: isLoadingBundle,
    lastOrder: bundle?.lastOrder ?? null,
    isLoadingLastOrder: isLoadingBundle,
    orderHistory,
    isLoadingOrderHistory,

    // SetsCard data (from bundle)
    sets: bundle?.setItems ?? null,
    isLoadingSets: isLoadingBundle,

    // DownloadsCard data (from bundle)
    downloads: bundle?.downloads ?? null,
    isLoadingDownloads: isLoadingBundle,

    // ArticleChangeDetails (from bundle)
    articleChangeDetails: bundle?.articleChangeDetails ?? null,
    isLoadingArticleChangeDetails: isLoadingBundle,

    // Set Backlogs (separate)
    setBacklogs,
    isLoadingSetBacklogs,

    // Combined loading state
    isLoading: isLoadingBundle
  }
}

export type ProductDetailBundleData = ReturnType<typeof useProductDetailBundle>
