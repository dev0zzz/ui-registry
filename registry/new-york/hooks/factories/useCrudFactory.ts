import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import {
  CrudFactoryConfig,
  CrudFactoryReturn,
  ReadOnlyFactoryConfig,
  ReadOnlyFactoryReturn,
  DEFAULT_MESSAGES
} from './types/crudFactory.types'

/**
 * Universal CRUD hook factory for entity data fetching and updating.
 * Eliminates boilerplate for useQuery + useMutation patterns.
 *
 * @example Full CRUD (get + update)
 * ```tsx
 * const { data: info, update, isUpdating, isSuccess } = useCrudFactory({
 *   queryKey: [QUERY_KEYS.USERS.PERSONAL_DATA, id],
 *   service: personalInfoService.base,
 *   id,
 *   messages: CRUD_MESSAGES.EMPLOYEE.PERSONAL
 * })
 * ```
 *
 * @example With custom options
 * ```tsx
 * const { data, update } = useCrudFactory({
 *   queryKey: [QUERY_KEYS.CUSTOMER.BONUS, customerId],
 *   service: customerService.bonus,
 *   id: customerId,
 *   messages: CRUD_MESSAGES.CUSTOMER.BONUS,
 *   queryOptions: { staleTime: 1000 * 60 * 5 }, // 5 min
 *   mutationOptions: {
 *     onSuccess: () => router.refresh()
 *   }
 * })
 * ```
 */
export function useCrudFactory<TData, TUpdateDto>({
  queryKey,
  service,
  id,
  messages = {},
  queryOptions = {},
  mutationOptions = {}
}: CrudFactoryConfig<TData, TUpdateDto>): CrudFactoryReturn<TData, TUpdateDto> {
  const qc = useQueryClient()

  // Merge default messages with custom messages
  const msgs = { ...DEFAULT_MESSAGES, ...messages }

  // Query for fetching data
  const { data, isLoading, error, refetch } = useQuery({
    queryKey,
    queryFn: async () => {
      if (!id) return undefined

      const resp = await service.get(id)

      if (!resp.data.success) {
        toast.error(msgs.loadError)
        return undefined
      }

      return resp.data.data
    },
    enabled: queryOptions.enabled ?? !!id,
    staleTime: queryOptions.staleTime,
    gcTime: queryOptions.gcTime
  })

  // Mutation for updating data
  const {
    mutate: update,
    isPending: isUpdating,
    reset,
    isSuccess
  } = useMutation({
    mutationFn: async (updatedData: TUpdateDto) => {
      if (!id) {
        throw new Error('ID is required for update operation')
      }

      const resp = await service.update(id, updatedData)

      if (!resp.data.success) {
        toast.error(msgs.updateError)
        throw new Error(msgs.updateError)
      }
    },
    onSuccess: () => {
      toast.success(msgs.updateSuccess)
      refetch()
      qc.invalidateQueries({ queryKey })
      mutationOptions.onSuccess?.()
    },
    onError: (err: Error) => {
      toast.error(err.message || msgs.updateError)
      mutationOptions.onError?.(err)
    }
  })

  return {
    data,
    isLoading,
    error,
    refetch,
    update,
    isUpdating,
    reset,
    isSuccess
  }
}

/**
 * Read-only factory for data fetching without mutations.
 * Use for hooks that only need to fetch data (e.g., useCustomerHasFlyer).
 *
 * @example
 * ```tsx
 * const { data: enabled, isLoading } = useReadOnlyFactory({
 *   queryKey: [QUERY_KEYS.CUSTOMER.FLYER_INFO, customerId],
 *   service: { get: customerService.getCustomerFlyerInfo },
 *   id: customerId,
 *   messages: { loadError: 'Fehler beim Laden der Aussenderdaten' }
 * })
 * ```
 */
export function useReadOnlyFactory<TData>({
  queryKey,
  service,
  id,
  messages = {},
  queryOptions = {}
}: ReadOnlyFactoryConfig<TData>): ReadOnlyFactoryReturn<TData> {
  const loadError = messages.loadError ?? DEFAULT_MESSAGES.loadError

  const { data, isLoading, error, refetch } = useQuery({
    queryKey,
    queryFn: async () => {
      if (!id) return undefined

      const resp = await service.get(id)

      if (!resp.data.success) {
        toast.error(loadError)
        return undefined
      }

      return resp.data.data
    },
    enabled: queryOptions.enabled ?? !!id,
    staleTime: queryOptions.staleTime,
    gcTime: queryOptions.gcTime
  })

  return {
    data,
    isLoading,
    error,
    refetch
  }
}
