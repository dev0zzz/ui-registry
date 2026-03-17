'use client'
import { useAuthContext } from '@/contexts/AuthContext'
import { QUERY_KEYS } from '@/models/queryKeyTypes'
import { workGroupsService } from '@/api/services/workGroups.service'
import { ResourceType } from '@/models/permissionType'
import { useQuery } from '@tanstack/react-query'
import { KeyValue } from '@/utilities/baseFormValues'

interface IOutput {
  regions?: KeyValue[]
  defaultRegion?: string
  isLoadingRegions: boolean
}

export const useGetMyRegions = (resource?: ResourceType): IOutput => {
  const { alternateIdentity } = useAuthContext()
  const { data: regions, isLoading: isLoadingRegions } = useQuery<KeyValue[]>({
    queryKey: [QUERY_KEYS.AUTH.MY_REGIONS, alternateIdentity, resource],
    queryFn: async () => {
      if (!resource) return []
      const response = await workGroupsService.myRegions(resource)
      return response.data.data
    },
    retry: 0,
    enabled: !!resource,
    staleTime: 1000 * 60 * 60
  })

  const defaultRegion = regions?.length == 1 ? regions[0].key : undefined
  return { regions, defaultRegion, isLoadingRegions }
}
