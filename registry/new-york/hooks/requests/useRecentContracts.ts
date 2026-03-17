'use client'

import { useQuery } from '@tanstack/react-query'
import { gridService } from '@/api/services/grid.service'
import { useAuthContext } from '@/contexts/AuthContext'
import type { ContractGridDto } from '@/api/dtos/gridDtos/contractGridDto'

export interface RecentContractItem {
  id: string
  customerName: string
  customerNr: string
  adm: string
  idm: string
  contractValue: number
  currency: string
  createdAt?: string
  positionCount: number
  type: string
}

export interface UseRecentContractsResult {
  data: RecentContractItem[] | undefined
  totalCount: number | undefined
  isLoading: boolean
}

function mapToRecentContractItem(contract: ContractGridDto): RecentContractItem {
  return {
    id: contract.id,
    customerName: contract.customerName,
    customerNr: contract.customerNr,
    adm: contract.adm,
    idm: contract.idm,
    contractValue: contract.contractValue ?? 0,
    currency: contract.currency ?? 'EUR',
    createdAt: contract.createdAt,
    positionCount: contract.positionCount,
    type: contract.type,
  }
}

export function useRecentContracts(limit = 5): UseRecentContractsResult {
  const { alternateIdentity } = useAuthContext()

  const now = new Date()
  const thirtyDaysAgo = new Date(now)
  thirtyDaysAgo.setDate(now.getDate() - 30)

  const dateFrom = thirtyDaysAgo.toISOString().split('T')[0]
  const dateTo = now.toISOString().split('T')[0]

  const query = useQuery({
    queryKey: ['contracts.recent', limit, alternateIdentity],
    queryFn: async ({ signal }) => {
      const response = await gridService.contracts.getAllPaged(
        {
          page: 1,
          pageSize: limit.toString(),
          sortColumn: 'CreatedAt',
          sortDirection: 'desc',
          DateFrom: dateFrom,
          DateTo: dateTo,
          ShowAll: 'false',
        },
        signal
      )

      if (response.data.success && response.data.data) {
        return response.data.data.map(mapToRecentContractItem)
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
