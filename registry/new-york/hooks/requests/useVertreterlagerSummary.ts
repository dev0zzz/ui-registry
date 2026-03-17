'use client'

import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { gridService } from '@/api/services/grid.service'
import type { VertreterlagerSummaryDto } from '@/api/dtos/gridDtos/vertreterlagerSummaryDto'
import { useShowAllData } from '@/hooks/useShowAllData'

export interface UseVertreterlagerSummaryOptions {
  filterValues: Record<string, unknown>
  enabled?: boolean
}

export interface UseVertreterlagerSummaryResult {
  data: VertreterlagerSummaryDto | undefined
  isLoading: boolean
}

export function useVertreterlagerSummary(
  options: UseVertreterlagerSummaryOptions
): UseVertreterlagerSummaryResult {
  const { filterValues, enabled = true } = options
  const isShowAllData = useShowAllData()

  const summaryParams = useMemo(() => {
    const fv = filterValues
    return {
      Id: fv.id ? String(fv.id) : undefined,
      Name: fv.name ? String(fv.name) : undefined,
      Location: fv.location ? String(fv.location) : undefined,
      Status: fv.status ? String(fv.status) : undefined,
      SearchText: fv.searchText ? String(fv.searchText) : undefined,
      ShowAll: isShowAllData || undefined,
    }
  }, [filterValues, isShowAllData])

  const queryKey = useMemo(() => ['VertreterlagerSummary', summaryParams], [summaryParams])

  const query = useQuery<VertreterlagerSummaryDto | undefined>({
    queryKey,
    queryFn: async ({ signal }) => {
      const response = await gridService.vertreterlager.getSummary(summaryParams, signal)
      if (!response.data.success) {
        return undefined
      }
      return response.data.data as VertreterlagerSummaryDto
    },
    enabled,
    staleTime: 1000 * 60,
    gcTime: 1000 * 60 * 60,
  })

  return {
    data: query.data,
    isLoading: query.isLoading,
  }
}
