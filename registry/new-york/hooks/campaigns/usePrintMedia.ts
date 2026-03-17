import { useQuery } from '@tanstack/react-query'
import { printMediaService, PrintMediaDto } from '@/api/services/printMedia.service'

/**
 * Hook for fetching available print media options.
 */
export const usePrintMedia = (): {
  printMedia: PrintMediaDto[] | undefined
  isLoadingPrintMedia: boolean
} => {
  const { data: printMedia, isLoading } = useQuery<PrintMediaDto[]>({
    queryKey: ['printMedia'],
    queryFn: async () => {
      const res = await printMediaService.getAll()
      return res.data.data
    },
    staleTime: 1000 * 60 * 5 // 5 minutes
  })

  return { printMedia, isLoadingPrintMedia: isLoading }
}
