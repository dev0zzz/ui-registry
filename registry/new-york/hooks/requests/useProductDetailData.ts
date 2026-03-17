'use client'

import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/models/queryKeyTypes'
import { productService } from '@/api/services/product.service'
import { orderService } from '@/api/services/orders.service'
import { customerService } from '@/api/services/customer.service'
import { gridService } from '@/api/services/grid.service'
import { usePackageSize } from './usePackageSize'
import { useProductPrices } from './useProductPrices'
import { useCustomerPrice } from './useCustomerPrice'
import { useRequest } from './useRequest'

import type { ProductStockDto } from '@/api/dtos/productStockDto'
import type { OrderItemGroupDto, OrderItemDto } from '@/api/dtos/orderItemDto'
import type { YearlyProductSellStatistic } from '@/api/dtos/yearyProductSellStatistic'
import type { SetItemDto } from '@/api/dtos/setItemDto'
import type { ArticleChangeDetailDto } from '@/api/dtos/articleChangeDetailDto'
import type { SetItemGridDto } from '@/api/dtos/gridDtos/setItemGridDto'

// Download type
interface DownloadItem {
  type: string
  url: string
}

/**
 * Aggregated data fetching hook for Product Detail page.
 * Extracts all data fetching from ProductInfoContent sub-components.
 *
 * This hook consolidates data fetching that was previously scattered across:
 * - CalcRow (price finding, packaging, prices, customer price, permissions)
 * - SellCard (prices, customer price, customer group)
 * - StockCard (inventory, full inventory, statistics)
 * - OrdersCard (open orders, last order, order history)
 * - SetsCard (set items)
 * - DownloadsCard (downloads)
 */
export function useProductDetailData(
  productId: string,
  customerId?: string,
  options?: {
    /** Enable inventory data fetching */
    enableInventory?: boolean
    /** Enable orders data fetching */
    enableOrders?: boolean
    /** Enable full inventory modal data (only when modal is open) */
    inventoryModalOpen?: boolean
    /** Enable order history modal data (only when modal is open) */
    orderHistoryModalOpen?: boolean
  }
) {
  const {
    enableInventory = true,
    enableOrders = true,
    inventoryModalOpen = false,
    orderHistoryModalOpen = false
  } = options ?? {}

  // ============================================
  // CalcRow Data
  // ============================================

  // Price finding data
  const { data: priceFindingData, isLoading: isLoadingPriceFinding } = useRequest(
    productService.getPriceFinding,
    QUERY_KEYS.PRODUCT.PRICE_FINDING,
    productId
  )

  // Packaging size
  const {
    packagingSize,
    updateInfo: updatePackagingInfo,
    isLoadingPackageSize: isLoadingPackaging
  } = usePackageSize(productId)

  // Product prices (Netto, Brutto, etc.)
  const { prices, isLoading: isLoadingPrices } = useProductPrices(productId)

  // Customer-specific price
  const { customerPrice, isLoadingPrice: isLoadingCustomerPrice } = useCustomerPrice(productId, customerId ?? '')

  // ============================================
  // SellCard Data
  // ============================================

  // Customer group (for Konzernnummer)
  const { data: customerGroup, isLoading: isLoadingCustomerGroup } = useQuery({
    queryKey: [QUERY_KEYS.CUSTOMER.GROUP, customerId],
    queryFn: async () => {
      const response = await customerService.GetCustomerGroup(customerId ?? '')
      if (response.data.success) {
        return response.data.data
      }
      return null
    },
    enabled: !!customerId,
    gcTime: 1000 * 60 * 60 // 1 hour in cache
  })

  // ============================================
  // StockCard Data
  // ============================================

  // Summary inventory data (for cards)
  const { data: stockData, isLoading: isLoadingStock } = useQuery<ProductStockDto[]>({
    queryKey: [QUERY_KEYS.PRODUCT.INVENTORY, productId],
    queryFn: async () => {
      const response = await productService.getInventoryDetails(productId)
      return response.data.success ? response.data.data : []
    },
    enabled: !!productId && enableInventory,
    gcTime: 1000 * 60 * 60 // 1 hour in cache
  })

  // Full inventory data (for modal table) - only fetch when modal is open
  const { data: fullInventoryData, isLoading: isLoadingFullInventory } = useQuery<ProductStockDto[]>({
    queryKey: [QUERY_KEYS.PRODUCT.INVENTORY_FULL, productId],
    queryFn: async () => {
      const response = await productService.getInventoryDetails(productId, true)
      return response.data.success ? response.data.data : []
    },
    enabled: !!productId && inventoryModalOpen,
    gcTime: 1000 * 60 * 60 // 1 hour in cache
  })

  // Statistics for stock duration calculation
  const { data: stockStatistics } = useRequest<YearlyProductSellStatistic[]>(
    productService.getSellStatistics,
    QUERY_KEYS.PRODUCT.SELL_STATISTICS,
    productId
  )

  // ============================================
  // OrdersCard Data
  // ============================================

  // Open orders
  const { data: openOrders, isLoading: isLoadingOpenOrders } = useQuery<OrderItemGroupDto[]>({
    queryKey: [QUERY_KEYS.ORDERS.OPEN, productId],
    queryFn: async ({ signal }) => {
      const response = await orderService.getOpenOrders(productId, signal)
      return response.data.success ? response.data.data : []
    },
    enabled: !!productId && enableOrders,
    gcTime: 1000 * 60 * 60 // 1 hour in cache
  })

  // Last order
  const { data: lastOrder, isLoading: isLoadingLastOrder } = useQuery<OrderItemDto | null>({
    queryKey: [QUERY_KEYS.ORDERS.LAST, productId],
    queryFn: async ({ signal }) => {
      const response = await orderService.getLastOrder(productId, signal)
      return response.data.success ? response.data.data : null
    },
    enabled: !!productId && enableOrders,
    gcTime: 1000 * 60 * 60 // 1 hour in cache
  })

  // Order history (for modal table) - only fetch when modal is open
  const { data: orderHistory, isLoading: isLoadingOrderHistory } = useQuery<OrderItemGroupDto[]>({
    queryKey: [QUERY_KEYS.ORDERS.HISTORY, productId],
    queryFn: async ({ signal }) => {
      const response = await orderService.getOrderHistory(productId, signal)
      return response.data.success ? response.data.data : []
    },
    enabled: !!productId && orderHistoryModalOpen,
    gcTime: 1000 * 60 * 60 // 1 hour in cache
  })

  // ============================================
  // SetsCard Data
  // ============================================

  // Product set items (if product is part of a set)
  const { data: sets, isLoading: isLoadingSets } = useRequest<SetItemDto[]>(
    productService.getSetItems,
    QUERY_KEYS.PRODUCT.SETS,
    productId
  )

  // ============================================
  // DownloadsCard Data
  // ============================================

  // Product downloads (datasheets, PDFs)
  const { data: downloads, isLoading: isLoadingDownloads } = useRequest<DownloadItem[]>(
    productService.getDownloads,
    QUERY_KEYS.PRODUCT.DOWNLOADS,
    productId
  )

  // ============================================
  // ArticleChangeDetails Data
  // ============================================

  const { data: articleChangeDetails, isLoading: isLoadingArticleChangeDetails } =
    useRequest<ArticleChangeDetailDto>(
      productService.getArticleChangeDetails,
      QUERY_KEYS.PRODUCT.ARTICLE_CHANGE_DETAILS,
      productId
    )

  // ============================================
  // Set Backlogs Data
  // ============================================

  // Set item backlogs (only for products that are sets)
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
    staleTime: 1000 * 60 * 5 // 5 minutes
  })

  // ============================================
  // Computed values
  // ============================================

  // All open orders flattened
  const allOpenOrders = openOrders?.flatMap((group) => group.orders) ?? []

  return {
    // CalcRow data
    priceFindingData,
    isLoadingPriceFinding,
    packagingSize,
    updatePackagingInfo,
    isLoadingPackaging,
    prices,
    isLoadingPrices,
    customerPrice,
    isLoadingCustomerPrice,

    // SellCard data
    customerGroup,
    isLoadingCustomerGroup,

    // StockCard data
    stockData,
    isLoadingStock,
    fullInventoryData,
    isLoadingFullInventory,
    stockStatistics,

    // OrdersCard data
    openOrders,
    allOpenOrders,
    isLoadingOpenOrders,
    lastOrder,
    isLoadingLastOrder,
    orderHistory,
    isLoadingOrderHistory,

    // SetsCard data
    sets,
    isLoadingSets,

    // DownloadsCard data
    downloads,
    isLoadingDownloads,

    // ArticleChangeDetails data
    articleChangeDetails,
    isLoadingArticleChangeDetails,

    // Set Backlogs data
    setBacklogs,
    isLoadingSetBacklogs,

    // Combined loading states
    isLoading:
      isLoadingPriceFinding ||
      isLoadingPackaging ||
      isLoadingPrices ||
      isLoadingStock ||
      isLoadingOpenOrders ||
      isLoadingLastOrder
  }
}

export type ProductDetailData = ReturnType<typeof useProductDetailData>
