import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'

import type { LagerkorrekturRequest, LagerkorrekturHistoryDto, LatestKorrekturDto } from '@/api/dtos/lagerkorrekturDto'
import { lagerkorrekturService } from '@/api/services/lagerkorrektur.service'
import { QUERY_KEYS } from '@/models/queryKeyTypes'
import { QUERY_CONFIG } from '@/config/queryConfig'

export function useLatestKorrekturen(keys: string[]): {
  korrekturen: LatestKorrekturDto[] | undefined
  isLoading: boolean
} {
  const { data, isLoading } = useQuery({
    queryKey: [QUERY_KEYS.LAGERKORREKTUR.LATEST, keys],
    queryFn: async () => {
      const resp = await lagerkorrekturService.getLatest(keys)
      if (!resp.data.success) {
        throw new Error('Fehler beim Laden der Korrekturen')
      }
      return resp.data.data
    },
    enabled: keys.length > 0,
    ...QUERY_CONFIG.GRID_DATA
  })

  return { korrekturen: data, isLoading }
}

export function useLagerkorrekturHistory(
  lagNr: string,
  artNr: string,
  enabled: boolean
): {
  history: LagerkorrekturHistoryDto[] | undefined
  isLoading: boolean
} {
  const { data, isLoading } = useQuery({
    queryKey: [QUERY_KEYS.LAGERKORREKTUR.HISTORY, lagNr, artNr],
    queryFn: async () => {
      const resp = await lagerkorrekturService.getHistory(lagNr, artNr)
      if (!resp.data.success) {
        throw new Error('Fehler beim Laden der Korrektur-Historie')
      }
      return resp.data.data
    },
    enabled: enabled && !!lagNr && !!artNr,
    ...QUERY_CONFIG.DEFAULT
  })

  return { history: data, isLoading }
}

export function useCreateLagerkorrektur() {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: async (data: LagerkorrekturRequest) => {
      const resp = await lagerkorrekturService.create(data)
      if (!resp.data.success) {
        throw new Error('Fehler beim Speichern der Korrektur')
      }
      return resp.data
    },
    onSuccess: () => {
      toast.success('Bestandskorrektur gespeichert')
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.LAGERKORREKTUR.LATEST] })
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.LAGERKORREKTUR.HISTORY] })
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Fehler beim Speichern der Korrektur')
    }
  })

  return {
    createKorrektur: mutation.mutate,
    isCreating: mutation.isPending
  }
}
