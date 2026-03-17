import { WorkGroupDto } from '@/api/dtos/workGroupDto'
import { UpdateWorkgroupRequest, workGroupsService } from '@/api/services/workGroups.service'
import { QUERY_KEYS } from '@/models/queryKeyTypes'
import { useQuery, useMutation, useQueryClient, UseMutateAsyncFunction } from '@tanstack/react-query'
import { toast } from 'react-toastify'

/**
 * Hook for fetching and updating workgroup information.
 */
export const useWorkGroupInfo = (
  id?: string
): {
  info: WorkGroupDto | undefined
  isLoading: boolean
  error: Error | null
  updateInfo: UseMutateAsyncFunction<void, Error, UpdateWorkgroupRequest, unknown>
  isUpdating: boolean
  reset: () => void
  isSuccess: boolean
} => {
  const qc = useQueryClient()
  const queryKey = [QUERY_KEYS.WORK_GROUPS.DETAIL, id]

  const { data, isLoading, error, refetch } = useQuery({
    queryKey,
    queryFn: async () => {
      const resp = await workGroupsService.get(id ?? '')
      if (!resp.data.success) {
        toast.error('Fehler beim Laden der Arbeitsgruppe')
        return
      }
      return resp.data.data
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 60, // 1 hour
    refetchOnWindowFocus: false
  })

  const {
    mutateAsync: updateInfo,
    isPending: isUpdating,
    reset,
    isSuccess
  } = useMutation({
    mutationFn: async (updatedData: UpdateWorkgroupRequest): Promise<void> => {
      if (!id) {
        toast.error('Arbeitsgruppen-ID ist erforderlich')
        return
      }
      const requestData = { ...updatedData, id }
      const resp = await workGroupsService.update(id, requestData)
      if (!resp.data.success) {
        toast.error('Fehler beim Aktualisieren der Arbeitsgruppe')
        throw new Error('Fehler beim Aktualisieren der Arbeitsgruppe')
      }
    },
    onSuccess: () => {
      toast.success('Arbeitsgruppe erfolgreich aktualisiert')
      refetch()
      qc.invalidateQueries({ queryKey })
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.WORK_GROUPS.OWNED] })
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.WORK_GROUPS.ASSIGNED] })
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Fehler beim Aktualisieren der Arbeitsgruppe')
    }
  })

  return {
    info: data,
    isLoading,
    error,
    updateInfo,
    isUpdating,
    reset,
    isSuccess
  }
}
