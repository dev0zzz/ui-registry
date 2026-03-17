import { useMemo } from 'react'
import { useGetMyRegions } from './useGetMyRegions'
import { useGetMySaleGroups } from './useGetMySaleGroups'
import type { SmartGridFilterOption } from '@/components/atomic/organisms/SmartGrid/types'

/**
 * Hook for getting AGR (Region) and VKG (SalesGroup) filter options
 * for SmartGrid's filterOptionsLoader.
 *
 * @example
 * ```tsx
 * const { regionOptions, salesGroupOptions, isLoadingRegions, isLoadingSaleGroups } =
 *   useRegionAndSalesGroupFilterOptions()
 *
 * <SmartGrid
 *   preset="sales"
 *   filterOptionsLoader={[
 *     { filterId: 'region', options: regionOptions, isLoading: isLoadingRegions },
 *     { filterId: 'salesGroup', options: salesGroupOptions, isLoading: isLoadingSaleGroups },
 *   ]}
 * />
 * ```
 */
export function useRegionAndSalesGroupFilterOptions(): {
  regionOptions: SmartGridFilterOption[] | undefined
  salesGroupOptions: SmartGridFilterOption[] | undefined
  isLoadingRegions: boolean
  isLoadingSaleGroups: boolean
} {
  const { regions, isLoadingRegions } = useGetMyRegions('SalesGroup')
  const { saleGroups, isLoadingSaleGroups } = useGetMySaleGroups('SalesGroup')

  const regionOptions = useMemo(() => {
    if (!regions || regions.length === 0) return undefined
    return regions.map(
      (r): SmartGridFilterOption => ({
        value: r.value,
        label: r.value
      })
    )
  }, [regions])

  const salesGroupOptions = useMemo(() => {
    if (!saleGroups || saleGroups.length === 0) return undefined
    return saleGroups.map(
      (sg): SmartGridFilterOption => ({
        value: sg.value,
        label: sg.value
      })
    )
  }, [saleGroups])

  return { regionOptions, salesGroupOptions, isLoadingRegions, isLoadingSaleGroups }
}
