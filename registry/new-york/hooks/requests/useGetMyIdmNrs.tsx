'use client'
import { useAuthContext } from '@/contexts/AuthContext'
import { QUERY_KEYS } from '@/models/queryKeyTypes'
import { Rs2IdentityWithUserDto, workGroupsService } from '@/api/services/workGroups.service'
import { ResourceType } from '@/models/permissionType'
import { useMemo, useState } from 'react'
import { getUrlParam } from '@/utilities/misc'
import { useQuery } from '@tanstack/react-query'

export type MappedEmployeeDropdown = {
  key: string
  label: string
  value: string
  imgUrl?: string
  azureId?: string
}

interface IOutput {
  idms?: Rs2IdentityWithUserDto[]
  mappedIdmNrs: MappedEmployeeDropdown[]
  defaultIdmNr?: string
  isLoadingIdmNrs: boolean
  handleChangeVkGroupData: (value: boolean) => void
}

export const useGetMyIdmNrs = (resource: ResourceType = 'Customer'): IOutput => {
  const [showVkGroupData, setShowVkGroupData] = useState<boolean>(getUrlParam('showVKGroups') === 'true')
  const { alternateIdentity } = useAuthContext()

  const { data: idms, isLoading: isLoadingIdmNrs } = useQuery<Rs2IdentityWithUserDto[]>({
    queryKey: [QUERY_KEYS.AUTH.MY_IDMS, alternateIdentity, resource, showVkGroupData],
    queryFn: async () => {
      const response = await workGroupsService.myIdms(resource, showVkGroupData)
      return response.data.data
    },
    retry: 0,
    staleTime: 1000 * 60 * 60
  })

  const handleChangeVkGroupData = (value: boolean): void => setShowVkGroupData(value)

  const mappedIdmNrs = useMemo(() => {
    if (!idms) return []
    // Group by ID and prioritize active entries
    const uniqueIdms = idms.reduce((acc, idm) => {
      const id = idm.id ?? ''
      const existing = acc.get(id)

      if (!existing || (!existing.isActive && idm.isActive)) {
        acc.set(id, idm)
      }

      return acc
    }, new Map<string, Rs2IdentityWithUserDto>())

    return Array.from(uniqueIdms.values())
      .sort((a, b) => {
        const idA = parseInt(a.id ?? '0', 10)
        const idB = parseInt(b.id ?? '0', 10)
        return idA - idB
      })
      .map((idm) => ({
        key: idm.id ?? '',
        label: 'idm',
        value: idm.fullName ?? '',
        imgUrl: idm.imgUrl,
        azureId: idm.azureId
      }))
  }, [idms])
  const defaultIdmNr = useMemo(() => (mappedIdmNrs.length === 1 ? mappedIdmNrs[0].key : undefined), [mappedIdmNrs])
  return { idms, mappedIdmNrs, defaultIdmNr, isLoadingIdmNrs, handleChangeVkGroupData }
}
