'use client'
import { QUERY_KEYS } from '@/models/queryKeyTypes'
import { gridService } from '@/api/services/grid.service'
import type { Rs2IdentityWithUserDto } from '@/api/services/workGroups.service'
import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import type { MappedEmployeeDropdown } from './useGetMyIdmNrs'

interface IOutput {
  pvas?: Rs2IdentityWithUserDto[]
  mappedPvas: MappedEmployeeDropdown[]
  isLoadingPvas: boolean
}

export const useGetPvas = (): IOutput => {
  const { data: pvas, isLoading: isLoadingPvas } = useQuery<Rs2IdentityWithUserDto[]>({
    queryKey: [QUERY_KEYS.BACKLOGS.PVAS],
    queryFn: async () => {
      const response = await gridService.backlogs.getPvas()
      return response.data.data
    },
    retry: 0,
    staleTime: 1000 * 60 * 60
  })

  const mappedPvas = useMemo(() => {
    if (!pvas) return []
    const uniquePvas = pvas.reduce((acc, pva) => {
      const id = pva.id ?? ''
      const existing = acc.get(id)

      if (!existing || (!existing.isActive && pva.isActive)) {
        acc.set(id, pva)
      }

      return acc
    }, new Map<string, Rs2IdentityWithUserDto>())

    return Array.from(uniquePvas.values())
      .sort((a, b) => (a.id ?? '').localeCompare(b.id ?? ''))
      .map((pva) => ({
        key: pva.id ?? '',
        label: 'pva',
        value: pva.fullName ?? '',
        azureId: pva.azureId
      }))
  }, [pvas])

  return { pvas, mappedPvas, isLoadingPvas }
}
