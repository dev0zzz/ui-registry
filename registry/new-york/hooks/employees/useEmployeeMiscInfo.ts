import { MiscDto } from '@/api/dtos'
import { personalInfoService } from '@/api/services/employee/personalInfo.service'
import { QUERY_KEYS } from '@/models/queryKeyTypes'
import { useCrudFactory, CRUD_MESSAGES } from '@/hooks/factories'
import { UseMutateFunction } from '@tanstack/react-query'

/**
 * Hook for fetching and updating employee misc information.
 * Uses useCrudFactory for reduced boilerplate.
 */
export const useEmployeeMiscInfo = (
  id: string
): {
  info: MiscDto | undefined
  isLoading: boolean
  error: Error | null
  updateInfo: UseMutateFunction<void, Error, MiscDto, unknown>
  isUpdating: boolean
  reset: () => void
  isSuccess: boolean
} => {
  const { data, isLoading, error, update, isUpdating, reset, isSuccess } = useCrudFactory<MiscDto, MiscDto>({
    queryKey: [QUERY_KEYS.USERS.PERSONAL_MISC_DATA, id],
    service: personalInfoService.misc,
    id,
    messages: CRUD_MESSAGES.EMPLOYEE.MISC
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
