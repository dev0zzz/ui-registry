'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/models/queryKeyTypes'
import { supplierService } from '@/api/services/supplier.service'
import type { SupplierMetaDto } from '@/api/dtos/supplierMetaDto'

/**
 * Hook for fetching and updating Supplier Meta data (procurement days).
 */
export function useSupplierMeta(supplierId: string) {
  const queryClient = useQueryClient()

  const {
    data: meta,
    isLoading,
    error
  } = useQuery<SupplierMetaDto | null>({
    queryKey: [QUERY_KEYS.SUPPLIERS.META, supplierId],
    queryFn: async () => {
      const response = await supplierService.getMeta(supplierId)
      return response.data.success ? response.data.data : null
    },
    enabled: !!supplierId,
    gcTime: 1000 * 60 * 60 // 1 hour in cache
  })

  const mutation = useMutation({
    mutationFn: async (procurementDays: number) => {
      const response = await supplierService.insertOrUpdateMeta(supplierId, {
        supplierId,
        procurementDays
      })
      if (!response.data.success) {
        throw new Error(response.data.message || 'Failed to update supplier meta')
      }
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.SUPPLIERS.META, supplierId] })
    }
  })

  return {
    meta,
    isLoading,
    error,
    updateProcurementDays: mutation.mutateAsync,
    isUpdating: mutation.isPending
  }
}

export type SupplierMetaData = ReturnType<typeof useSupplierMeta>
