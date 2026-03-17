import { FamilyDto } from '@/api/dtos'
import { personalInfoService } from '@/api/services/employee/personalInfo.service'
import { QUERY_KEYS } from '@/models/queryKeyTypes'
import { useCrudFactory, CRUD_MESSAGES } from '@/hooks/factories'
import { UseMutateFunction } from '@tanstack/react-query'

/**
 * Hook for fetching and updating employee family information.
 * Uses useCrudFactory for reduced boilerplate.
 */
export const useEmployeeFamilyInfo = (
  id: string
): {
  info: FamilyDto | undefined
  isLoading: boolean
  error: Error | null
  updateInfo: UseMutateFunction<void, Error, FamilyDto, unknown>
  isUpdating: boolean
  reset: () => void
  isSuccess: boolean
} => {
  const { data, isLoading, error, update, isUpdating, reset, isSuccess } = useCrudFactory<FamilyDto, FamilyDto>({
    queryKey: [QUERY_KEYS.USERS.PERSONAL_FAMILY_DATA, id],
    service: personalInfoService.family,
    id,
    messages: CRUD_MESSAGES.EMPLOYEE.FAMILY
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
