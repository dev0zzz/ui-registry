import { QueryKey, UseMutateFunction } from '@tanstack/react-query'
import { AxiosResponse } from 'axios'
import { GlobalResponse, SimpleResponse } from '@/api/dtos'

/**
 * Service interface that any CRUD service must implement.
 * Compatible with both flat and nested service structures.
 */
export interface CrudService<TData, TUpdateDto> {
  get: (id: string) => Promise<AxiosResponse<GlobalResponse<TData>, unknown>>
  update: (id: string, data: TUpdateDto) => Promise<AxiosResponse<SimpleResponse, unknown>>
}

/**
 * Read-only service interface (no update method).
 * Use for hooks that only fetch data without mutations.
 */
export interface ReadOnlyService<TData> {
  get: (id: string) => Promise<AxiosResponse<GlobalResponse<TData>, unknown>>
}

/**
 * Error/success messages for CRUD operations
 */
export interface CrudMessages {
  loadError?: string
  updateError?: string
  updateSuccess?: string
}

/**
 * Configuration for the CRUD factory hook
 */
export interface CrudFactoryConfig<TData, TUpdateDto> {
  /** Query key for React Query caching */
  queryKey: QueryKey

  /** Service object with get/update methods */
  service: CrudService<TData, TUpdateDto>

  /** Entity ID (can be undefined for conditional fetching) */
  id?: string

  /** Custom error/success messages (German) */
  messages?: CrudMessages

  /** Query options */
  queryOptions?: {
    enabled?: boolean
    staleTime?: number
    gcTime?: number
  }

  /** Mutation options */
  mutationOptions?: {
    onSuccess?: () => void
    onError?: (error: Error) => void
  }
}

/**
 * Configuration for read-only factory (no mutations)
 */
export interface ReadOnlyFactoryConfig<TData> {
  queryKey: QueryKey
  service: ReadOnlyService<TData>
  id?: string
  messages?: Pick<CrudMessages, 'loadError'>
  queryOptions?: {
    enabled?: boolean
    staleTime?: number
    gcTime?: number
  }
}

/**
 * Return type from the CRUD factory
 */
export interface CrudFactoryReturn<TData, TUpdateDto> {
  // Query state
  data: TData | undefined
  isLoading: boolean
  error: Error | null
  refetch: () => void

  // Mutation state
  update: UseMutateFunction<void, Error, TUpdateDto, unknown>
  isUpdating: boolean
  isSuccess: boolean
  reset: () => void
}

/**
 * Return type for read-only factory
 */
export interface ReadOnlyFactoryReturn<TData> {
  data: TData | undefined
  isLoading: boolean
  error: Error | null
  refetch: () => void
}

/**
 * Default error messages (German)
 */
export const DEFAULT_MESSAGES: Required<CrudMessages> = {
  loadError: 'Fehler beim Laden der Daten',
  updateError: 'Fehler beim Aktualisieren der Daten',
  updateSuccess: 'Daten erfolgreich aktualisiert'
} as const
