import { customerService } from '@/api/services/customer.service'
import { useQuery } from '@tanstack/react-query'

/**
 * Hook for checking if user can open customer details.
 * Used for permission-based UI rendering.
 */
export const useCanOpenDetails = (
  id: string
): {
  canOpenDetails?: boolean
  isLoading: boolean
} => {
  const { data: canOpenDetails, isLoading } = useQuery({
    queryKey: ['canOpenDetails', id],
    queryFn: async () => {
      const resp = await customerService.canOpenDetails(id)
      return resp.data.success
    },
    refetchOnWindowFocus: true,
    enabled: !!id,
    retry: 2
  })

  return {
    canOpenDetails,
    isLoading
  }
}
