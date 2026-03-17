'use client'
import { GlobalResponse } from '@/api/dtos/globalResponse'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { AxiosResponse } from 'axios'
import { useCallback } from 'react'
import { toast } from 'react-toastify'

interface UseRequest<T> {
  data?: T | null
  isLoading: boolean
  invalidate: () => void
  error: Error | null
}

/** Message patterns that should be silently ignored (no toast shown) */
const SILENT_PATTERNS = ['note not found', 'no note found']

export const getErrorMessage = (message?: string): string | null => {
  if (!message) return 'Ein Fehler ist aufgetreten'
  const lowerMessage = message.toLowerCase()
  if (SILENT_PATTERNS.some((pattern) => lowerMessage.includes(pattern))) return null

  switch (message) {
    case 'SEGMENTATION_NOT_FOUND':
      return 'Bitte Kunden Segmentieren und in Branchen einteilen!'
    default:
      return message
  }
}
export const useRequest = <T,>(
  request: (id: string) => Promise<AxiosResponse<GlobalResponse<T>>>,
  queryKey: string,
  id: string,
  onErrorWarning?: boolean
): UseRequest<T> => {
  const { data, isLoading, error } = useQuery<T | null>({
    queryFn: async () => {
      const response = await request(id)
      if (response.data.success) {
        return response.data.data
      }
      const errorMessage = getErrorMessage(response.data.message)
      if (errorMessage) {
        onErrorWarning ? toast.warning(errorMessage) : toast.error(errorMessage)
      }
      return null
    },
    queryKey: [queryKey, id],
    enabled: !!id,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    staleTime: 1000 * 60, // 1 minute fresh
    gcTime: 1000 * 60 * 60 // 1 hour in cache
  })

  const qc = useQueryClient()

  const invalidate = useCallback((): void => {
    qc.invalidateQueries({
      queryKey: [queryKey]
    })
  }, [qc, queryKey])

  return { data, isLoading, invalidate, error }
}
