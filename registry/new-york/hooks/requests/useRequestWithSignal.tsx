'use client'
import { GlobalResponse } from '@/api/dtos/globalResponse'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { AxiosResponse } from 'axios'
import { useCallback } from 'react'
interface UseRequest<T> {
  data?: T | null
  isLoading: boolean
  invalidate: () => void
}
export const getErrorMessage = (message?: string): string => {
  switch (message) {
    case 'SEGMENTATION_NOT_FOUND':
      return 'Bitte Kunden Segmentieren und in Branchen einteilen!'
    default:
      return message || 'Ein Fehler ist aufgetreten'
  }
}
export const useRequestWithSignal = <T,>(
  request: (id: string, signal: AbortSignal) => Promise<AxiosResponse<GlobalResponse<T>>>,
  queryKey: string,
  id: string,
  signal: AbortSignal
): UseRequest<T> => {
  const { data, isLoading } = useQuery<T | null>({
    queryFn: async () => {
      const response = await request(id, signal)
      if (response.data.success) {
        return response.data.data
      }
      return null
    },
    queryKey: [queryKey, id],
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    staleTime: 1000 * 60 * 1
  })

  const qc = useQueryClient()

  const invalidate = useCallback((): void => {
    qc.invalidateQueries({
      queryKey: [queryKey]
    })
  }, [qc, queryKey])

  return { data, isLoading, invalidate }
}
