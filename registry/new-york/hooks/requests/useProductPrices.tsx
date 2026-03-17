import { ProductPricesDto } from '@/api/dtos'
import { productService } from '@/api/services/product.service'
import { useQuery } from '@tanstack/react-query'

export const useProductPrices = (
  id: string
): {
  prices: ProductPricesDto[] | undefined
  isLoading: boolean
  error: unknown
} => {
  const { data, error, isLoading } = useQuery({
    queryKey: ['productPrices', id],
    queryFn: async () => {
      const resp = await productService.getPrices(id)
      if (!resp.data.success) {
        throw new Error(resp.data.message)
      }
      return resp.data.data
    },
    enabled: !!id
  })
  return {
    prices: data,
    isLoading,
    error
  }
}
