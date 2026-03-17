'use client'
import { useAuthContext } from '@/contexts/AuthContext'
import { QUERY_KEYS } from '@/models/queryKeyTypes'
import { Rs2IdentityWithUserDto, workGroupsService } from '@/api/services/workGroups.service'
import { ResourceType } from '@/models/permissionType'
import { useMemo, useState } from 'react'
import { getUrlParam } from '@/utilities/misc'
import { useQuery } from '@tanstack/react-query'
import { MappedEmployeeDropdown } from './useGetMyIdmNrs'

interface IOutput {
  adms?: Rs2IdentityWithUserDto[]
  mappedAdmNrs: MappedEmployeeDropdown[]
  defaultAdmNr?: string
  isLoadingAdmNrs: boolean
  handleChangeVkGroupData: (value: boolean) => void
}

export const useGetMyAdmNrs = (resource: ResourceType = 'Customer'): IOutput => {
  const [showVkGroupData, setShowVkGroupData] = useState<boolean>(getUrlParam('showVKGroups') === 'true')
  const { alternateIdentity } = useAuthContext()
  const { data: adms, isLoading: isLoadingAdmNrs } = useQuery<Rs2IdentityWithUserDto[]>({
    queryKey: [QUERY_KEYS.AUTH.MY_ADMS, alternateIdentity, resource, showVkGroupData],
    queryFn: async () => {
      const response = await workGroupsService.myAdms(resource, showVkGroupData)
      return response.data.data
    },
    retry: 0,
    staleTime: 1000 * 60 * 60
  })

  const handleChangeVkGroupData = (value: boolean): void => setShowVkGroupData(value)

  const mappedAdmNrs = useMemo(() => {
    if (!adms) return []
    // Group by ID and prioritize active entries
    const uniqueAdms = adms.reduce((acc, adm) => {
      const id = adm.id ?? ''
      const existing = acc.get(id)

      if (!existing || (!existing.isActive && adm.isActive)) {
        acc.set(id, adm)
      }

      return acc
    }, new Map<string, Rs2IdentityWithUserDto>())

    return Array.from(uniqueAdms.values())
      .sort((a, b) => {
        const idA = parseInt(a.id ?? '0', 10)
        const idB = parseInt(b.id ?? '0', 10)
        return idA - idB
      })
      .map((adm) => ({
        key: adm.id ?? '',
        label: 'adm',
        value: adm.fullName ?? '',
        azureId: adm.azureId
      }))
  }, [adms])
  const defaultAdmNr = useMemo(() => (mappedAdmNrs.length === 1 ? mappedAdmNrs[0].key : undefined), [mappedAdmNrs])
  return { adms, mappedAdmNrs, defaultAdmNr, isLoadingAdmNrs, handleChangeVkGroupData }
}
