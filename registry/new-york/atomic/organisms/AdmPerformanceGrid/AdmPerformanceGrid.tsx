'use client'

import * as React from 'react'
import { DataGrid, useDataGridQueryFetch, createGridAdapterConfig } from '@/components/atomic/organisms/DataGrid'
import type { GridFetchFn, GridFetchParams, GridFetchResult } from '@/components/atomic/organisms/DataGrid/types'
import { createAdmPerformanceColumns, type AdmPerformanceGridRow } from '@/components/atomic/organisms/DataGrid/config'
import { gridService } from '@/api/services/grid.service'
import { useRestrictedMode } from '@/hooks/useRestrictedMode'
import type { AdmPerformanceMultiYearDto } from '@/api/data-contracts'
import { PerformanceExplanation } from '@/components/atomic/molecules/PerformanceExplanation'

// ============================================
// Types
// ============================================

export interface AdmPerformanceGridProps {
  /** Show explanation text in toolbar */
  showExplanation?: boolean
}

// ============================================
// Fetcher
// ============================================

const config = createGridAdapterConfig('admPerformance')

/**
 * Custom fetcher that adds id field to rows (required by DataGridRowBase)
 */
function createAdmPerformanceFetcher(): GridFetchFn<AdmPerformanceGridRow> {
  return async (params: GridFetchParams): Promise<GridFetchResult<AdmPerformanceGridRow>> => {
    const service = gridService.admPerformanceMultiYear
    const signal = params.signal ?? new AbortController().signal

    // Build request
    const request = {
      page: params.page,
      pageSize: String(params.pageSize),
      sortColumn: params.sort?.column ?? config.defaultSortColumn ?? 'admNummer',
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

    // Transform rows: add id field based on admNummer
    const data: AdmPerformanceGridRow[] = rawData.map((row: AdmPerformanceMultiYearDto) => ({
      ...row,
      id: row.admNummer ?? ''
    }))

    return { data, totalItems }
  }
}

// ============================================
// Component
// ============================================

/**
 * AdmPerformanceGrid - Multi-year performance analysis for ADMs
 *
 * Displays ADM performance metrics across multiple years with
 * revenue, customers, BGW, margin, orders, and new customer data.
 *
 * @example
 * ```tsx
 * <AdmPerformanceGrid />
 * <AdmPerformanceGrid showExplanation />
 * ```
 */
function AdmPerformanceGrid({ showExplanation = false }: AdmPerformanceGridProps): React.JSX.Element {
  const isRestrictedMode = useRestrictedMode()
  const fetcher = React.useMemo(() => createAdmPerformanceFetcher(), [])

  const gridData = useDataGridQueryFetch<AdmPerformanceGridRow>({
    fetchData: fetcher,
    initialPageSize: 100,
    gridId: 'adm-performance'
  })

  const columns = React.useMemo(() => createAdmPerformanceColumns({ isRestrictedMode }), [isRestrictedMode])

  return (
    <DataGrid<AdmPerformanceGridRow>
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
      searchPlaceholder='ADM suchen...'
      exportable
      toolbarStartContent={showExplanation ? <PerformanceExplanation className='!mb-0' /> : undefined}
    />
  )
}

AdmPerformanceGrid.displayName = 'AdmPerformanceGrid'

export { AdmPerformanceGrid }
