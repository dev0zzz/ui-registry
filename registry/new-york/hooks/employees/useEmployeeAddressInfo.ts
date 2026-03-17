import { AddressDto } from '@/api/dtos'
import { personalInfoService } from '@/api/services/employee/personalInfo.service'
import { QUERY_KEYS } from '@/models/queryKeyTypes'
import { useCrudFactory, CRUD_MESSAGES } from '@/hooks/factories'
import { UseMutateFunction } from '@tanstack/react-query'

/**
 * Hook for fetching and updating employee address information.
 * Uses useCrudFactory for reduced boilerplate.
 */
export const useEmployeeAddressInfo = (
  id: string
): {
  info: AddressDto | undefined
  isLoading: boolean
  error: Error | null
  updateInfo: UseMutateFunction<void, Error, AddressDto, unknown>
  isUpdating: boolean
  reset: () => void
  isSuccess: boolean
} => {
  const { data, isLoading, error, update, isUpdating, reset, isSuccess } = useCrudFactory<AddressDto, AddressDto>({
    queryKey: [QUERY_KEYS.USERS.PERSONAL_ADDRESS_DATA, id],
    service: personalInfoService.address,
    id,
    messages: CRUD_MESSAGES.EMPLOYEE.ADDRESS
  })

  return {
    info: data,
    isLoading,
    error,
    updateInfo: update,
    isUpdating,
    reset,
    isSuccess
  }
}
