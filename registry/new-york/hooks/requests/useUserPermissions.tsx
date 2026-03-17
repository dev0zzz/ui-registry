import { UseMutateFunction, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/models/queryKeyTypes'
import { toast } from 'react-toastify'
import { PermissionDto, permissionsService } from '@/api/services/permissions.service'
import { useMemo } from 'react'

export const useUserPermissions = (
  id?: string
): {
  info: PermissionDto[] | undefined
  isLoading: boolean
  error: Error | null
  updateInfo: UseMutateFunction<void, Error, UserPermissionRequest, unknown>
  isUpdating: boolean
  reset: () => void
  isSuccess: boolean
} => {
  const qc = useQueryClient()
  const queryKey = useMemo(() => [QUERY_KEYS.PERMISSIONS.USER, id], [id])
  const { data, isLoading, refetch, error } = useQuery({
    queryKey,
    queryFn: async () => {
      if (!id) throw new Error('User ID is required to fetch permissions')
      const response = await permissionsService.getAllUser(id)
      if (!response.data.success) {
        toast.warning('Keine Usererlaubnis Informationen gefunden')
        return
      }
      return response.data.data
    },
    refetchOnWindowFocus: false,
    // refetchInterval: 1000 * 30,
    retry: false,
    staleTime: 1000 * 30,
    enabled: !!id
  })
  const {
    mutate: updateInfo,
    isPending: isUpdating,
    isSuccess,
    reset
  } = useMutation({
    mutationFn: async ({ id, userId, method }: UserPermissionRequest) => {
      const response =
        method === 'add'
          ? await permissionsService.addUser(id, userId)
          : await permissionsService.removeUser(id, userId)

      if (!response.data.success) {
        toast.error('Fehler beim Aktualisieren der Usererlaubnis')
        throw new Error('Fehler beim Aktualisieren der Usererlaubnis')
      }
    },
    onSuccess: async () => {
      toast.success('Usererlaubnis erfolgreich aktualisiert')
      await refetch()
      await qc.invalidateQueries({
        queryKey
      })
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Fehler beim Aktualisieren der Usererlaubnis')
    }
  })

  return { info: data, isLoading, error, updateInfo, isUpdating, isSuccess, reset }
}

export type UserPermissionRequest = {
  id: string
  userId: string
  method: 'add' | 'remove'
}
