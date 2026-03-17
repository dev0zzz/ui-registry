'use client'

import * as React from 'react'
import { DataGrid, useDataGridQueryFetch, createGridAdapterConfig } from '@/components/atomic/organisms/DataGrid'
import type { GridFetchFn, GridFetchParams, GridFetchResult } from '@/components/atomic/organisms/DataGrid/types'
import {
  createRegionPerformanceColumns,
  type RegionPerformanceGridRow
} from '@/components/atomic/organisms/DataGrid/config'
import { gridService } from '@/api/services/grid.service'
import { useRestrictedMode } from '@/hooks/useRestrictedMode'
import type { DepartmentPerformanceMultiYearDto } from '@/api/data-contracts'
import { PerformanceExplanation } from '@/components/atomic/molecules/PerformanceExplanation'

// ============================================
// Types
// ============================================

export interface RegionPerformanceGridProps {
  /** Show explanation text in toolbar */
  showExplanation?: boolean
}

// ============================================
// Fetcher
// ============================================

const config = createGridAdapterConfig('regionPerformance')

/**
 * Custom fetcher that adds id field to rows (required by DataGridRowBase)
 */
function createRegionPerformanceFetcher(): GridFetchFn<RegionPerformanceGridRow> {
  return async (params: GridFetchParams): Promise<GridFetchResult<RegionPerformanceGridRow>> => {
    const service = gridService.regionPerformanceMultiYear
    const signal = params.signal ?? new AbortController().signal

    // Build request
    const request = {
      page: params.page,
      pageSize: String(params.pageSize),
      sortColumn: params.sort?.column ?? config.defaultSortColumn ?? 'department',
      sortDirection: params.sort?.direction ?? config.defaultSortDirection ?? 'asc',
      ...(params.search ? { searchText: params.search } : {})
    }

    const countRequest = { ...request, page: 0, sortColumn: '', sortDirection: '' }

    const [dataResponse, countResponse] = await Promise.all([
      service.getAllPaged(request, signal),
      service.getCount(countRequest, signal)
    ])

    const rawData = dataResponse.data?.data ?? []
    const totalItems = countResponse.data?.data ?? rawData.length

    // Transform rows: add id field based on department
    const data: RegionPerformanceGridRow[] = rawData.map((row: DepartmentPerformanceMultiYearDto) => ({
      ...row,
      id: row.department ?? '',
      rmId: row.rmId ?? undefined // Convert null to undefined for type compatibility
    }))

    return { data, totalItems }
  }
}

// ============================================
// Component
// ============================================

/**
 * RegionPerformanceGrid - Multi-year performance analysis for Regions
 *
 * Displays region performance metrics across multiple years with
 * revenue, customers, BGW, margin, orders, and new customer data.
 *
 * @example
 * ```tsx
 * <RegionPerformanceGrid />
 * <RegionPerformanceGrid showExplanation />
 * ```
 */
function RegionPerformanceGrid({ showExplanation = false }: RegionPerformanceGridProps): React.JSX.Element {
  const isRestrictedMode = useRestrictedMode()
  const fetcher = React.useMemo(() => createRegionPerformanceFetcher(), [])

  const gridData = useDataGridQueryFetch<RegionPerformanceGridRow>({
    fetchData: fetcher,
    initialPageSize: 100,
    gridId: 'region-performance'
  })

  const columns = React.useMemo(() => createRegionPerformanceColumns({ isRestrictedMode }), [isRestrictedMode])

  return (
    <DataGrid<RegionPerformanceGridRow>
      columns={columns}
      data={gridData.data}
      isLoading={gridData.isLoading}
      error={gridData.error}
      paginated
      page={gridData.page}
      pageSize={gridData.pageSize}
      pageSizeOptions={[100, 0]}
      totalItems={gridData.totalItems}
      onPageChange={gridData.setPage}
      onPageSizeChange={gridData.setPageSize}
      sortable
      sortState={gridData.sortState}
      onSortChange={gridData.setSortState}
      searchValue={gridData.searchValue}
      onSearchChange={gridData.setSearchValue}
      searchPlaceholder='Region suchen...'
      exportable
      toolbarStartContent={showExplanation ? <PerformanceExplanation className='!mb-0' /> : undefined}
    />
  )
}

RegionPerformanceGrid.displayName = 'RegionPerformanceGrid'

export { RegionPerformanceGrid }
