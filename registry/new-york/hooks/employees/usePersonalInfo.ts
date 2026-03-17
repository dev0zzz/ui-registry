import { PersonalDataDto } from '@/api/dtos'
import { EditEmployeeDto } from '@/api/request/editEmployeePersonalData'
import { personalInfoService } from '@/api/services/employee/personalInfo.service'
import { QUERY_KEYS } from '@/models/queryKeyTypes'
import { useCrudFactory, CRUD_MESSAGES } from '@/hooks/factories'
import { UseMutateFunction } from '@tanstack/react-query'

/**
 * Hook for fetching and updating employee personal information.
 * Uses useCrudFactory for reduced boilerplate.
 */
export const usePersonalInfo = (
  id: string
): {
  info: PersonalDataDto | undefined
  isLoading: boolean
  error: Error | null
  updateInfo: UseMutateFunction<void, Error, EditEmployeeDto, unknown>
  isUpdating: boolean
  reset: () => void
  isSuccess: boolean
} => {
  const { data, isLoading, error, update, isUpdating, reset, isSuccess } = useCrudFactory<
    PersonalDataDto,
    EditEmployeeDto
  >({
    queryKey: [QUERY_KEYS.USERS.PERSONAL_DATA, id],
    service: personalInfoService.base,
    id,
    messages: CRUD_MESSAGES.EMPLOYEE.PERSONAL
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
