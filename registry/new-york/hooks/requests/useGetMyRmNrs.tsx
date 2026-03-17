'use client'
import { QUERY_KEYS } from '@/models/queryKeyTypes'
import { gridService } from '@/api/services/grid.service'
import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { RmPerformanceMultiYearDto } from '@/api/data-contracts'

interface IOutput {
  mappedRmNrs: { key: string; value: string }[]
  isLoadingRmNrs: boolean
}

/**
 * Hook to get RMs from the RM Performance Grid
 * Returns only RMs that actually appear in the RM Performance data
 */
export const useGetMyRmNrs = (): IOutput => {
  const { data: rmGridData, isLoading: isLoadingRmNrs } = useQuery({
    queryKey: [QUERY_KEYS.PERFORMANCE_ANALYSIS.RM_FILTER],
    queryFn: async ({ signal }) => {
      const response = await gridService.rmPerformanceMultiYear.getAllPaged(
        {
          page: 1,
          pageSize: '9999',
          sortColumn: '',
          sortDirection: 'asc'
        },
        signal
      )
      return response.data.data
    },
    retry: 0,
    staleTime: 1000 * 60 * 5 // 5 minutes
  })

  const mappedRmNrs = useMemo(() => {
    if (!rmGridData) return []
    return (
      rmGridData
        .filter((rm: RmPerformanceMultiYearDto) => rm.rmId)
        .map((rm: RmPerformanceMultiYearDto) => ({
          key: rm.rmId!,
          value: rm.rmId!
        }))
        // Remove duplicates
        .filter((rm, index, self) => index === self.findIndex((r) => r.key === rm.key))
        .sort((a, b) => a.key.localeCompare(b.key))
    )
  }, [rmGridData])

  return { mappedRmNrs, isLoadingRmNrs }
}
