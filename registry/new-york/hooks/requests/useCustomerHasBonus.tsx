import { QUERY_KEYS } from '@/models/queryKeyTypes'
import { customerService } from '@/api/services/customer.service'
import { useReadOnlyFactory, CRUD_MESSAGES } from '@/hooks/factories'

interface UseHook {
  enabled?: boolean
  isLoadingBonus: boolean
}

/**
 * Hook for fetching customer bonus status.
 * Refactored to use useReadOnlyFactory for reduced boilerplate.
 */
export const useCustomerHasBonus = (customerId: string): UseHook => {
  const { data: enabled, isLoading: isLoadingBonus } = useReadOnlyFactory<boolean>({
    queryKey: [QUERY_KEYS.CUSTOMER.BONUS, customerId],
    service: { get: customerService.getCustomerBonusInfo },
    id: customerId,
    messages: CRUD_MESSAGES.CUSTOMER.BONUS
  })

  return { enabled, isLoadingBonus }
}
