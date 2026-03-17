import { CustomerPriceDto } from '@/api/dtos/customerPriceDto'
import { productService } from '@/api/services/product.service'
import { QUERY_KEYS } from '@/models/queryKeyTypes'
import { useQuery } from '@tanstack/react-query'

interface Output {
  customerPrice?: CustomerPriceDto
  isLoadingPrice: boolean
}

export const useCustomerPrice = (productId: string, customerId?: string): Output => {
  const { data: customerPrice, isLoading: isLoadingPrice } = useQuery({
    queryKey: [QUERY_KEYS.PRODUCT.CUSTOMER_PRICE, productId, customerId],
    queryFn: async () => {
      const response = await productService.getCustomerPrice(customerId ?? '', productId)
      if (response.data.success) {
        return response.data.data
      }
    },
    enabled: !!productId && !!customerId,
    staleTime: 1000 * 60 * 60
  })

  return { customerPrice, isLoadingPrice }
}
