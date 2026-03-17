import { QUERY_KEYS } from '@/models/queryKeyTypes'
import { customerService } from '@/api/services/customer.service'
import { useReadOnlyFactory, CRUD_MESSAGES } from '@/hooks/factories'

interface UseCustomerHasFlyer {
  enabled?: boolean
  isLoadingFlyer: boolean
}

/**
 * Hook for fetching customer flyer status.
 * Refactored to use useReadOnlyFactory for reduced boilerplate.
 */
export const useCustomerHasFlyer = (customerId: string): UseCustomerHasFlyer => {
  const { data: enabled, isLoading: isLoadingFlyer } = useReadOnlyFactory<boolean>({
    queryKey: [QUERY_KEYS.CUSTOMER.FLYER_INFO, customerId],
    service: { get: customerService.getCustomerFlyerInfo },
    id: customerId,
    messages: CRUD_MESSAGES.CUSTOMER.FLYER
  })

  return { enabled, isLoadingFlyer }
}
