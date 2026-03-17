'use client'

import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/models/queryKeyTypes'
import { productService } from '@/api/services/product.service'
import type { BrancheStatisticDto } from '@/api/dtos/brancheStatisticDto'

/**
 * Fetches branche (industry) statistics for a product.
 * Shows distribution of sales across different customer industries.
 *
 * @param productId - The product ID to fetch statistics for
 * @param useFamily - Include family products in statistics
 * @param useVariant - Include variant products in statistics
 */
export function useProductBrancheStatistics(productId: string, useFamily: boolean, useVariant: boolean) {
  return useQuery<BrancheStatisticDto[]>({
    queryKey: [QUERY_KEYS.PRODUCT.BRANCHE_STATISTICS, productId, useFamily, useVariant],
    queryFn: async () => {
      const response = await productService.getBrancheStatistics(productId, useFamily, useVariant)
      return response.data.success ? response.data.data : []
    },
    enabled: !!productId,
    staleTime: 1000 * 60, // 1 minute
    gcTime: 1000 * 60 * 60 // 1 hour in cache
  })
}
