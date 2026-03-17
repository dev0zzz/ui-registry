'use client'

import { useQuery } from '@tanstack/react-query'
import { gridService } from '@/api/services/grid.service'
import { useAuthContext } from '@/contexts/AuthContext'
import type { OrderGridDto } from '@/api/dtos/gridDtos/orderGridDto'

export interface RecentOrderItem {
  id: string
  supplierName: string
  customerId?: string
  customerName?: string
  adm?: string
  idm?: string
  orderValue: number
  createdDate?: string
  status: string
  positionCount: number
}

export interface UseRecentOrdersResult {
  data: RecentOrderItem[] | undefined
  totalCount: number | undefined
  isLoading: boolean
}

function mapToRecentOrderItem(order: OrderGridDto): RecentOrderItem {
  return {
    id: order.id,
    supplierName: order.supplierName,
    customerId: order.customerId,
    customerName: order.customerName,
    adm: order.adm,
    idm: order.idm,
    orderValue: order.orderValue,
    createdDate: order.createdDate,
    status: order.status,
    positionCount: order.positionCount,
  }
}

export function useRecentOrders(limit = 5): UseRecentOrdersResult {
  const { alternateIdentity } = useAuthContext()

  const now = new Date()
  const thirtyDaysAgo = new Date(now)
  thirtyDaysAgo.setDate(now.getDate() - 30)

  const dateFrom = thirtyDaysAgo.toISOString().split('T')[0]
  const dateTo = now.toISOString().split('T')[0]

  const query = useQuery({
    queryKey: ['orders.recent', limit, alternateIdentity],
    queryFn: async ({ signal }) => {
      const response = await gridService.orders.getAllPaged(
        {
          page: 1,
          pageSize: limit.toString(),
          sortColumn: 'CreatedDate',
          sortDirection: 'desc',
          DateFrom: dateFrom,
          DateTo: dateTo,
          ShowAll: 'false',
        },
        signal
      )

      if (response.data.success && response.data.data) {
        return response.data.data.map(mapToRecentOrderItem)
      }
      return []
    },
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 60,
    refetchOnWindowFocus: false,
  })

  return {
    data: query.data,
    totalCount: query.data?.length,
    isLoading: query.isLoading,
  }
}
