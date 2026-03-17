'use client'
import { useAuthContext } from '@/contexts/AuthContext'
import { QUERY_KEYS } from '@/models/queryKeyTypes'
import { workGroupsService } from '@/api/services/workGroups.service'
import { ResourceType } from '@/models/permissionType'
import { useQuery } from '@tanstack/react-query'
import { KeyValue } from '@/utilities/baseFormValues'

interface IOutput {
  saleGroups?: KeyValue[]
  defaultSaleGroup?: string
  isLoadingSaleGroups: boolean
}

export const useGetMySaleGroups = (resource?: ResourceType): IOutput => {
  const { alternateIdentity } = useAuthContext()
  const { data: saleGroups, isLoading: isLoadingSaleGroups } = useQuery<KeyValue[]>({
    queryKey: [QUERY_KEYS.AUTH.MY_SALE_GROUPS, alternateIdentity, resource],
    queryFn: async () => {
      if (!resource) return []
      const response = await workGroupsService.mySaleGroups(resource)
      return response.data.data
    },
    retry: 0,
    enabled: !!resource,
    staleTime: 1000 * 60 * 60
  })

  const defaultSaleGroup = saleGroups?.length == 1 ? saleGroups[0].key : undefined
  return { saleGroups, defaultSaleGroup, isLoadingSaleGroups }
}
