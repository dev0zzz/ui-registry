import { KlinkhammerPackaging } from '@/api/dtos/klinkhammerPackaging'
import { QUERY_KEYS } from '@/models/queryKeyTypes'
import { klinkhammerService, UpdatePackageValidityDto } from '@/api/services/klinkhammer.service'
import { UseMutateFunction, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { useMemo } from 'react'

interface Output {
  packagingSize?: KlinkhammerPackaging[]
  isLoadingPackageSize: boolean
  error: Error | null
  updateInfo: UseMutateFunction<void, Error, UpdatePackageValidityDto, unknown>
  isUpdating: boolean
  reset: () => void
  isSuccess: boolean
}

export const usePackageSize = (id: string): Output => {
  const queryKey = useMemo(() => [QUERY_KEYS.KLINKHAMMER.PACKAGING, id], [id])
  const qc = useQueryClient()
  const {
    data: packagingSize,
    isLoading: isLoadingPackageSize,
    refetch,
    error
  } = useQuery({
    queryKey,
    queryFn: async () => {
      const resp = await klinkhammerService.getPackaging(id)
      if (!resp.data.success) {
        toast.warning('Keine Verpackungseinheiten gefunden')
        return []
      }
      return resp.data.data
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 60
  })
  const {
    mutate: updateInfo,
    isPending: isUpdating,
    isSuccess,
    reset
  } = useMutation({
    mutationFn: async (updatedData: UpdatePackageValidityDto) => {
      const resp = await klinkhammerService.updateValidity(updatedData)
      if (!resp.data.success) {
        toast.error('Fehler beim Aktualisieren der Verpackungseinheiten')
        throw new Error('Fehler beim Aktualisieren der Verpackungseinheiten')
      }
    },
    onSuccess: async () => {
      toast.success('Verpackungseinheiten erfolgreich aktualisiert')
      await refetch()
      await qc.invalidateQueries({
        queryKey
      })
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Fehler beim Aktualisieren der Verpackungseinheiten')
    }
  })
  return { packagingSize, isLoadingPackageSize, error, updateInfo, isUpdating, isSuccess, reset }
}
