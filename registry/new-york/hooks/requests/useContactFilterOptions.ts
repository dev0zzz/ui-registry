import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { gridService } from '@/api/services/grid.service'
import type { SmartGridFilterOption } from '@/components/atomic/organisms/SmartGrid/types'

/**
 * Hook for getting contact filter options (Funktion & Abteilung).
 * Fetches distinct values from the backend for multiselect filters.
 *
 * @example
 * ```tsx
 * const { funktionOptions, abteilungOptions, isLoading } = useContactFilterOptions()
 *
 * <SmartGrid
 *   preset="contacts"
 *   filterOptionsLoader={[
 *     { filterId: 'funktion', options: funktionOptions, isLoading },
 *     { filterId: 'abteilung', options: abteilungOptions, isLoading },
 *   ]}
 * />
 * ```
 */
export function useContactFilterOptions() {
  const { data: funktionData, isLoading: isLoadingFunktion } = useQuery({
    queryKey: ['contactDistinctValues', 'AnspFunktion'],
    queryFn: async () => {
      const res = await gridService.customerContacts.getDistinctValues('AnspFunktion')
      return res.data?.data ?? []
    },
    staleTime: 10 * 60 * 1000
  })

  const { data: abteilungData, isLoading: isLoadingAbteilung } = useQuery({
    queryKey: ['contactDistinctValues', 'AnspAbteilung'],
    queryFn: async () => {
      const res = await gridService.customerContacts.getDistinctValues('AnspAbteilung')
      return res.data?.data ?? []
    },
    staleTime: 10 * 60 * 1000
  })

  const funktionOptions: SmartGridFilterOption[] = useMemo(
    () => (funktionData ?? []).map((v) => ({ value: v, label: v })),
    [funktionData]
  )

  const abteilungOptions: SmartGridFilterOption[] = useMemo(
    () => (abteilungData ?? []).map((v) => ({ value: v, label: v })),
    [abteilungData]
  )

  return {
    funktionOptions,
    abteilungOptions,
    isLoading: isLoadingFunktion || isLoadingAbteilung
  }
}
