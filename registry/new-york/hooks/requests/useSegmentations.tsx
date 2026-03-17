import { SegmentationsDto } from '@/api/dtos/segmentationsDto'
import { QUERY_KEYS } from '@/models/queryKeyTypes'
import { customerService } from '@/api/services/customer.service'
import { useQuery } from '@tanstack/react-query'
import { toast } from 'react-toastify'

interface HookReturns {
  data?: SegmentationsDto
  isLoading: boolean
  isError: boolean
}

export const useSegmentations = (): HookReturns => {
  const { data, isError, isLoading } = useQuery<SegmentationsDto | undefined>({
    queryKey: [QUERY_KEYS.SEGMENTATION.ALL],
    queryFn: async () => {
      const response = await customerService.getAllSegmentations()
      if (!response.data.success) {
        toast.error(response.data.message)
        return undefined
      }
      return response.data.data
    },
    staleTime: 1000 * 60 * 60
  })

  return {
    data,
    isLoading,
    isError
  }
}
