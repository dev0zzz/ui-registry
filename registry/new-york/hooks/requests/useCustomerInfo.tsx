import { CustomerDto } from '@/api/dtos/customerDto'
import { QUERY_KEYS } from '@/models/queryKeyTypes'
import { customerService } from '@/api/services/customer.service'
import { useQuery } from '@tanstack/react-query'
import { toast } from 'react-toastify'
interface UseCustomerInfo {
  customer: CustomerDto | undefined
  isCustomerLoading: boolean
  error: Error | null
}

export const useCustomerInfo = (id: string): UseCustomerInfo => {
  const {
    data: customer,
    isLoading: isCustomerLoading,
    error
  } = useQuery<CustomerDto>({
    queryKey: [QUERY_KEYS.CUSTOMER.DETAIL, id],
    queryFn: async () => {
      const response = await customerService.get(id)
      if (!response.data.success) {
        toast.error(response.data.message)
      }
      return response.data.data
    },
    staleTime: 1000 * 60
  })
  return { customer, isCustomerLoading, error }
}
