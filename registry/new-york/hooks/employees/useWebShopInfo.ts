import { WebshopDataDto } from '@/api/dtos'
import { UpdateWebshopDataRequest, userService } from '@/api/services/employee/users.service'
import { QUERY_KEYS } from '@/models/queryKeyTypes'
import { useQuery, useMutation, useQueryClient, UseMutateAsyncFunction } from '@tanstack/react-query'
import { toast } from 'react-toastify'

/**
 * Hook for fetching and updating employee webshop information.
 */
export const useWebShopInfo = (
  id: string
): {
  info: WebshopDataDto | undefined
  isLoading: boolean
  error: Error | null
  updateInfo: UseMutateAsyncFunction<void, Error, UpdateWebshopDataRequest, unknown>
  isUpdating: boolean
  reset: () => void
  isSuccess: boolean
} => {
  const qc = useQueryClient()
  const queryKey = [QUERY_KEYS.USERS.PERSONAL_WEB_SHOP_DATA, id]

  const { data, isLoading, error, refetch } = useQuery({
    queryKey,
    queryFn: async () => {
      const resp = await userService.webshop.get(id)
      if (!resp.data.success) {
        toast.error('Fehler beim Laden der Mitarbeiter Webshop-Daten')
        return
      }
      return resp.data.data
    },
    enabled: !!id
  })

  const {
    mutateAsync: updateInfo,
    isPending: isUpdating,
    reset,
    isSuccess
  } = useMutation({
    mutationFn: async (updatedData: UpdateWebshopDataRequest) => {
      const resp = await userService.webshop.update(id, updatedData)
      if (!resp.data.success) {
        if (resp.data.statusCode === 409) {
          throw new Error('Keine Änderungen vorgenommen. Die Daten sind bereits aktuell.')
        }
        throw new Error('Fehler beim Aktualisieren der Mitarbeiterdaten')
      }
    },
    onSuccess: () => {
      toast.success('Webshop-Daten erfolgreich aktualisiert')
      refetch()
      qc.invalidateQueries({ queryKey })
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Fehler beim Aktualisieren der Mitarbeiterdaten')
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
