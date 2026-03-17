import { BankAccountDto, personalInfoService } from '@/api/services/employee/personalInfo.service'
import { QUERY_KEYS } from '@/models/queryKeyTypes'
import { useCrudFactory, CRUD_MESSAGES } from '@/hooks/factories'
import { UseMutateFunction } from '@tanstack/react-query'

/**
 * Hook for fetching and updating employee bank information.
 * Uses useCrudFactory for reduced boilerplate.
 */
export const useEmployeeBankInfo = (
  id: string
): {
  info: BankAccountDto | undefined
  isLoading: boolean
  error: Error | null
  updateInfo: UseMutateFunction<void, Error, BankAccountDto, unknown>
  isUpdating: boolean
  reset: () => void
  isSuccess: boolean
} => {
  const { data, isLoading, error, update, isUpdating, reset, isSuccess } = useCrudFactory<
    BankAccountDto,
    BankAccountDto
  >({
    queryKey: [QUERY_KEYS.USERS.PERSONAL_BANK_DATA, id],
    service: personalInfoService.bank,
    id,
    messages: CRUD_MESSAGES.EMPLOYEE.BANK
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
