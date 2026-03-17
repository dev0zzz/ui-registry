import { WorkGroupDto } from '@/api/dtos/workGroupDto'
import { workGroupsService } from '@/api/services/workGroups.service'
import { QUERY_KEYS } from '@/models/queryKeyTypes'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'

const MUTATIONS = {
  ADD_USER: {
    successMessage: 'Benutzer erfolgreich hinzugefügt',
    errorMessage: 'Fehler beim Hinzufügen des Benutzers',
    request: (id: string, rs2Id: string) => workGroupsService.addUser(id, rs2Id)
  },
  REMOVE_USER: {
    successMessage: 'Benutzer erfolgreich entfernt',
    errorMessage: 'Fehler beim Entfernen des Benutzers',
    request: (id: string, rs2Id: string) => workGroupsService.removeUser(id, rs2Id)
  },
  ADD_WORKGROUP: {
    successMessage: 'Arbeitsgruppe erfolgreich hinzugefügt',
    errorMessage: 'Fehler beim Hinzufügen der Arbeitsgruppe',
    request: (id: string, workgroupId: string) => workGroupsService.addWorkgroup(id, workgroupId)
  },
  REMOVE_WORKGROUP: {
    successMessage: 'Arbeitsgruppe erfolgreich entfernt',
    errorMessage: 'Fehler beim Entfernen der Arbeitsgruppe',
    request: (id: string, workgroupId: string) => workGroupsService.removeWorkgroup(id, workgroupId)
  }
} as const

const getType = (isCurrentlyInGroup: boolean, rs2Id?: string, workgroupId?: string): keyof typeof MUTATIONS => {
  if (rs2Id && workgroupId) {
    return isCurrentlyInGroup ? 'REMOVE_USER' : 'ADD_USER'
  }
  if (workgroupId) {
    return isCurrentlyInGroup ? 'REMOVE_WORKGROUP' : 'ADD_WORKGROUP'
  }
  throw new Error('Ungültige Parameter für Mutation')
}
export const useAssignedWorkGroups = (
  rs2Id: string
): {
  assignedWorkGroups: WorkGroupDto[] | undefined
  isLoading: boolean
  error: Error | null
  updateInfo: (updatedData: { id: string; rs2Id?: string; workgroupId?: string; isCurrentlyInGroup: boolean }) => void
  isUpdating: boolean
  reset: () => void
  isSuccess: boolean
} => {
  const queryKey = [QUERY_KEYS.WORK_GROUPS.ASSIGNED, rs2Id]
  const qc = useQueryClient()
  const { data, isLoading, error, refetch } = useQuery({
    queryKey,
    queryFn: async () => {
      const resp = await workGroupsService.getAllByRs2Id(rs2Id)
      if (!resp.data.success) {
        throw new Error('Fehler beim Laden der Arbeitsgruppen')
      }
      return resp.data.data
    },
    enabled: !!rs2Id
  })

  const {
    mutate: updateInfo,
    isPending: isUpdating,
    reset,
    isSuccess
  } = useMutation({
    mutationFn: async ({
      id,
      rs2Id,
      workgroupId,
      isCurrentlyInGroup
    }: {
      id: string
      rs2Id?: string
      workgroupId?: string
      isCurrentlyInGroup: boolean
    }) => {
      if (!rs2Id && !workgroupId) {
        throw new Error('Entweder rs2Id oder workgroupId muss angegeben werden')
      }
      const idToAdd = rs2Id ?? workgroupId
      if (!idToAdd) {
        throw new Error('idToAdd cannot be undefined or null')
      }
      const type = getType(isCurrentlyInGroup, rs2Id, workgroupId)
      const data = MUTATIONS[type]
      const resp = await data.request(id, idToAdd)
      if (!resp.data.success) {
        toast.error(MUTATIONS[type].errorMessage)
        throw new Error(MUTATIONS[type].errorMessage)
      }
      toast.success(MUTATIONS[type].successMessage)
    },
    onSuccess: () => {
      refetch()
      qc.invalidateQueries({
        queryKey
      })
      qc.invalidateQueries({
        queryKey: [QUERY_KEYS.WORK_GROUPS.OWNED]
      })
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Fehler beim Aktualisieren der Arbeitsgruppen')
    }
  })

  return {
    assignedWorkGroups: data,
    isLoading,
    error,
    updateInfo,
    isUpdating,
    reset,
    isSuccess
  }
}
