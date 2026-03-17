import { SupplierShortDto } from '@/api/dtos/supplierShortDto'
import { IFilterState } from '@/types/grid.types'
import { QUERY_KEYS } from '@/models/queryKeyTypes'
import { SupplierProductAutocompleteRequest } from '@/api/request/supplierProductAutocompleteRequest'
import { supplierService } from '@/api/services/supplier.service'
import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

interface IOutput {
  suppliers: SupplierShortDto[]
  isLoadingSuppliers: boolean
}

export const useProductSuppliers = (filtersState: IFilterState[], hideSupplierFilter?: boolean): IOutput => {
  const params: SupplierProductAutocompleteRequest = useMemo(
    () => ({
      searchText: filtersState.find((filter) => filter.column === 'supplierAutocomplete')?.value as string,
      productStatus: filtersState.find((filter) => filter.column === 'status')?.value as string,
      productIdSupplier: filtersState.find((filter) => filter.column === 'productIdSupplier')?.value as string,
      productSearch: filtersState.find((filter) => filter.column === 'id' || filter.column == 'name')?.value as string
    }),
    [filtersState]
  )
  const { data: suppliers, isLoading: isLoadingSuppliers } = useQuery<SupplierShortDto[]>({
    queryKey: [
      QUERY_KEYS.SUPPLIERS.ALL_AUTOCOMPLETE,
      params.productStatus,
      params.productSearch,
      params.productIdSupplier
    ],
    queryFn: async () => {
      const response = await supplierService.getAllAutocomplete()
      return response.data.data
    },
    retry: 0,
    staleTime: 1000 * 60 * 60,
    enabled: !hideSupplierFilter
  })
  const sortedByNumber = useMemo(
    () =>
      suppliers?.sort((a, b) => {
        const numberA = a.key ? parseInt(a.key, 10) : Infinity
        const numberB = b.key ? parseInt(b.key, 10) : Infinity
        return numberA - numberB
      }),
    [suppliers]
  )
  return {
    suppliers: sortedByNumber ?? [],
    isLoadingSuppliers
  }
}
