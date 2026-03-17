'use client'

import * as React from 'react'
import { useMemo, useState, useCallback, useImperativeHandle, useRef, useEffect } from 'react'
import { ArrowDown, ArrowUp, BarChart3, LayoutGrid, List } from 'lucide-react'
import { useSearchParams } from 'next/navigation'
import { cn } from '@/lib/utils'

import {
  DataGrid,
  useDataGridQueryFetch,
  useDataGridExport,
  DataGridExportDialog,
  useUnifiedSearchGrid,
  createGridAdapter,
  createGridAdapterConfig,
  getPresetDefaultFilters,
  getPresetEntityDetection,
  presetAllowsFreeTextSearch,
  GRID_ADAPTER_PRESETS
} from '@/components/atomic/organisms/DataGrid'
import type {
  DataGridRowBase,
  DataGridFilter,
  SearchEntityType,
  SearchFilter
} from '@/components/atomic/organisms/DataGrid'
import { entityLabels } from '@/types/entities'
import { SalesStatisticsBar } from '@/components/atomic/organisms/SalesStatisticsBar/SalesStatisticsBar'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/atomic/atoms/Sheet'
import { Button } from '@/components/atomic/atoms/Button'
import { Select } from '@/components/atomic/atoms/Select'
import { Tooltip } from '@/components/atomic/atoms/Tooltip'
import { ScrollArea } from '@/components/atomic/atoms/ScrollArea'

import { getSmartGridPreset, getPresetFilters } from './presets'
import { useShowAllData } from '@/hooks/useShowAllData'
import { useSalesStatistics } from '@/hooks/requests/useSalesStatistics'
import type { SmartGridProps, SmartGridPropsWithRef, SmartGridFilterOptionsLoader, SmartGridViewMode } from './types'
import { hasCustomerId, hasSupplierId, hasProductId, hasDepartmentName, hasEmployeeId } from './types'
import { SmartGridEntityHeader as SmartGridEntityHeaderComponent } from './components'

// ============================================
// Helper: Extract context ID from props
// ============================================

function getContextId(props: SmartGridProps): string | undefined {
  if (hasCustomerId(props)) return props.customerId
  if (hasSupplierId(props)) return props.supplierId
  if (hasProductId(props)) return props.productId
  if (hasDepartmentName(props)) return props.departmentName
  if (hasEmployeeId(props)) return props.employeeId
  return undefined
}

// ============================================
// Helper: Map context prop to SearchEntityType
// ============================================

const CONTEXT_PROP_TO_ENTITY: Record<string, SearchEntityType> = {
  customerId: 'customer',
  supplierId: 'supplier',
  productId: 'product',
  employeeId: 'employee',
  departmentName: 'department'
}

// ============================================
// Helper: Merge Dynamic Filter Options
// ============================================

/**
 * Merges dynamically loaded filter options into filter definitions.
 * Supports both flat options and grouped options for multiselect filters.
 */
function mergeDynamicFilterOptions(
  baseFilters: DataGridFilter[],
  loaders: SmartGridFilterOptionsLoader[] | undefined
): DataGridFilter[] {
  if (!loaders || loaders.length === 0) return baseFilters

  // Build a map of filterId -> loader for quick lookup
  const loaderMap = new Map(loaders.map((l) => [l.filterId, l]))

  return baseFilters.map((filter) => {
    const loader = loaderMap.get(filter.id)
    if (!loader) return filter

    // Check if we have groups or flat options
    const hasGroups = loader.groups && loader.groups.length > 0
    const hasOptions = loader.options && loader.options.length > 0

    if (!hasGroups && !hasOptions) return filter

    // For multiselect with groups: use groups directly
    if (filter.type === 'multiselect' && hasGroups) {
      return {
        ...filter,
        groups: loader.groups,
        isLoading: loader.isLoading
      }
    }

    // For multiselect with flat options: use options as-is (no "Alle" option needed)
    // For select: prepend "Alle" option
    if (hasOptions) {
      const options =
        filter.type === 'multiselect' ? loader.options : [{ value: '', label: 'Alle' }, ...loader.options!]

      return {
        ...filter,
        options,
        isLoading: loader.isLoading
      }
    }

    return filter
  })
}

// ============================================
// Main Component
// ============================================

/**
 * SmartGrid - A preset-based wrapper around DataGrid
 *
 * Simplifies grid usage by encapsulating:
 * - Data fetching configuration
 * - Column definitions
 * - Filter configurations
 * - Context ID mapping (customerId → adrNr, etc.)
 * - Entity detection settings
 *
 * @example
 * ```tsx
 * // Before: ~50 lines of boilerplate
 * const fetcher = useMemo(() => createGridAdapter(...), [customerId])
 * const gridData = useDataGridFetch({ ... })
 * const { searchFilters, ... } = useUnifiedSearchGrid({ ... })
 * return <DataGrid columns={...} data={...} ... />
 *
 * // After: 1 line
 * <SmartGrid preset="customerOffers" customerId={customerId} />
 *
 * // With dynamic filter options and ref
 * const gridRef = useRef<SmartGridRef>(null)
 * <SmartGrid
 *   ref={gridRef}
 *   preset="employees"
 *   filterOptionsLoader={[
 *     { filterId: 'department', useOptions: () => useDepartments() }
 *   ]}
 *   hiddenFilters={departmentName ? ['department'] : []}
 * />
 * // After modal success: gridRef.current?.refetch()
 * ```
 */
export function SmartGrid(props: SmartGridPropsWithRef): React.JSX.Element {
  const {
    ref,
    preset,
    className,
    entityHeader,
    onRowClick,
    initialFilters,
    initialSort: initialSortProp,
    urlSync,
    sessionSync = true, // Enabled by default for all grids
    gridId,
    persistColumnState = true,
    actions,
    getRowId,
    emptyMessage,
    toolbarStartContent,
    toolbarEndContent: customToolbarEndContent,
    sortable = true,
    columnReorder = true,
    rowHeight = 20,
    columnOptions,
    filterOptionsLoader,
    hiddenFilters,
    filterSidebarHeaderContent,
    conditionalFetch,
    filterOptions,
    paginated = true,
    footerContent,
    summaryContent: customSummaryContent,
    clientData,
    prependColumns,
    clientSideSort = false,
    getRowClassName,
    postProcessData,
    onActiveFiltersChange,
    galleryEnabled = false,
    galleryCardRenderer,
    initialViewMode = 'table'
  } = props

  // Get preset configuration
  const presetConfig = getSmartGridPreset(preset)
  const contextId = getContextId(props)

  // Determine if we have a context (detail tab) or full page grid
  const hasContext = presetConfig.contextIdMapping !== undefined && contextId !== undefined

  // Build static filters with correct backend key mapping
  const isShowAllData = useShowAllData()
  const staticFilters = useMemo(() => {
    const filters: Record<string, string | number | boolean> = {}
    if (hasContext && presetConfig.contextIdMapping) {
      filters[presetConfig.contextIdMapping.backendKey] = contextId!
    }
    if (isShowAllData) {
      filters.IgnoreAccessFilter = true
      filters.ShowAll = true
    }
    return filters
  }, [hasContext, presetConfig.contextIdMapping, contextId, isShowAllData])

  // Build locked search filters for context (prevents user from removing entity chip)
  const lockedSearchFilters = useMemo((): SearchFilter[] => {
    if (!hasContext || !contextId || !presetConfig.contextIdMapping) return []
    const entityType = CONTEXT_PROP_TO_ENTITY[presetConfig.contextIdMapping.prop]
    if (!entityType) return []
    return [
      {
        id: contextId,
        entityType,
        label: contextId,
        sublabel: entityLabels[entityType]
      }
    ]
  }, [hasContext, contextId, presetConfig.contextIdMapping])

  // Create fetcher with preset configuration
  const fetcher = useMemo(
    () =>
      createGridAdapter(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        presetConfig.serviceFn as any,
        createGridAdapterConfig(presetConfig.adapterPreset, {
          staticFilters,
          // When "show all data" is active, force SQL path to ensure IgnoreAccessFilter/ShowAll
          // are properly handled (Meilisearch endpoints may not support access filter bypass)
          ...(isShowAllData ? { useMeilisearchForFreeText: false, progressiveEnrichment: false } : {})
        })
      ),
    [presetConfig.serviceFn, presetConfig.adapterPreset, staticFilters, isShowAllData]
  )

  // When urlSync is enabled, parse URL filter params (f_* convention from useDataGridUrlSync)
  const searchParams = useSearchParams()

  const urlFilters = useMemo(() => {
    if (!urlSync) return {}
    const filters: Record<string, string | boolean> = {}
    searchParams.forEach((value, key) => {
      if (key.startsWith('f_')) {
        const filterId = key.slice(2)
        if (value === 'true') filters[filterId] = true
        else if (value === 'false') filters[filterId] = false
        else filters[filterId] = value
      }
    })
    return filters
  }, [urlSync, searchParams])

  const hasUrlFilters = Object.keys(urlFilters).length > 0

  const urlSearch = useMemo(() => {
    return searchParams.get('q') ?? ''
  }, [searchParams])

  // Get preset default filters and merge with initialFilters + URL filters (highest precedence)
  const mergedInitialFilters = useMemo(
    () =>
      ({
        ...getPresetDefaultFilters(presetConfig.adapterPreset),
        ...initialFilters,
        ...urlFilters
      }) as Record<string, string | boolean | undefined>,
    [presetConfig.adapterPreset, initialFilters, urlFilters]
  )

  // Merge initialSort prop with preset default (prop takes precedence)
  const mergedInitialSort = useMemo(
    () => initialSortProp ?? presetConfig.initialSort,
    [initialSortProp, presetConfig.initialSort]
  )

  // Create columns with context columns hidden, actions, and permission-based options
  const presetColumns = useMemo(
    () =>
      presetConfig.createColumns({
        hideContextColumns: hasContext,
        actions: actions,
        canSeeOriginPrice: columnOptions?.canSeeOriginPrice,
        canSeeIncomes: columnOptions?.canSeeIncomes,
        isRestrictedMode: columnOptions?.isRestrictedMode,
        onRevenueCellClick: columnOptions?.onRevenueCellClick
      }),
    [presetConfig, hasContext, actions, columnOptions?.canSeeOriginPrice, columnOptions?.canSeeIncomes, columnOptions?.isRestrictedMode, columnOptions?.onRevenueCellClick]
  )

  // Merge prepend columns with preset columns
  const columns = useMemo(
    () => (prependColumns?.length ? [...prependColumns, ...presetColumns] : presetColumns),
    [prependColumns, presetColumns]
  )

  // Get filter definitions from preset (pass custom filterOptions for dynamic filters like VK groups)
  const baseFilters = useMemo(
    () => getPresetFilters(preset, { hideContextFilters: hasContext, ...filterOptions }),
    [preset, hasContext, filterOptions]
  )

  // Merge dynamic filter options (from filterOptionsLoader prop)
  const filtersWithOptions = useMemo(
    () => mergeDynamicFilterOptions(baseFilters, filterOptionsLoader),
    [baseFilters, filterOptionsLoader]
  )

  // Apply hiddenFilters to remove filters controlled by context
  const filters = useMemo(
    () =>
      hiddenFilters?.length ? filtersWithOptions.filter((f) => !hiddenFilters.includes(f.id)) : filtersWithOptions,
    [filtersWithOptions, hiddenFilters]
  )

  // Generate unique grid ID if not provided
  const effectiveGridId = gridId ?? `smart-grid-${preset}${contextId ? `-${contextId}` : ''}`

  // Common fetch hook options
  const autoFetch = clientData ? false : hasContext ? !!contextId : true
  // When URL filter params are present, skip session sync to avoid stale state overriding navigation intent
  const sessionSyncConfig = sessionSync && !hasUrlFilters ? { enabled: true, gridId: effectiveGridId } : undefined

  // Fetch hook with preset configuration (only when not using clientData mode)
  // TanStack Query provides browser-side caching for instant page switches
  // Multi-field search uses explicit Enter-submit (no live typing), so debounce is unnecessary
  const hasMultiFieldSearch = !!GRID_ADAPTER_PRESETS[presetConfig.adapterPreset].multiFieldSearchFields
  const fetchedGridData = useDataGridQueryFetch<DataGridRowBase>({
    fetchData: fetcher,
    initialPageSize: presetConfig.initialPageSize ?? 100,
    initialSort: mergedInitialSort,
    initialFilters: mergedInitialFilters,
    initialSearch: urlSearch || undefined,
    debounceMs: hasMultiFieldSearch ? 0 : 300,
    autoFetch,
    clientSideSort,
    sessionSync: sessionSyncConfig,
    gridId: effectiveGridId,
    extraQueryKey: [isShowAllData]
  })

  // Sync URL filters into fetch hook state imperatively.
  // useState(initialFilters) only uses the value at mount time.
  // If useSearchParams() delivers params after the first render (soft navigation),
  // we need to push them into the fetch hook's filter state explicitly.
  const hasAppliedUrlFiltersRef = useRef(false)

  useEffect(() => {
    if (!urlSync || (!hasUrlFilters && !urlSearch) || hasAppliedUrlFiltersRef.current) return
    hasAppliedUrlFiltersRef.current = true

    if (hasUrlFilters) {
      fetchedGridData.setFilterValues((prev) => ({
        ...prev,
        ...urlFilters
      }))
    }

    if (urlSearch) {
      fetchedGridData.setSearchValue(urlSearch)
    }
  }, [urlSync, hasUrlFilters, urlFilters, urlSearch, fetchedGridData])

  // When urlSync is active, wrap setFilterValues to also update URL params
  const wrappedSetFilterValues = useCallback(
    (
      valuesOrUpdater:
        | Record<string, string | boolean | undefined>
        | ((prev: Record<string, string | boolean | undefined>) => Record<string, string | boolean | undefined>)
    ) => {
      fetchedGridData.setFilterValues((prev) => {
        const newValues = typeof valuesOrUpdater === 'function' ? valuesOrUpdater(prev) : valuesOrUpdater

        if (urlSync && typeof window !== 'undefined') {
          const params = new URLSearchParams(window.location.search)
          ;[...params.keys()].filter((k) => k.startsWith('f_')).forEach((k) => params.delete(k))
          Object.entries(newValues).forEach(([key, value]) => {
            if (value !== undefined && value !== '') {
              params.set(`f_${key}`, String(value))
            }
          })
          window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`)
        }

        return newValues
      })
    },
    [fetchedGridData, urlSync]
  )

  // Client data mode: create mock grid data object when clientData is provided
  const gridDataRaw = useMemo(() => {
    if (clientData) {
      const isClientDataLoading = clientData.isLoading ?? false
      return {
        data: clientData.data,
        isLoading: isClientDataLoading,
        isPending: false, // Client data doesn't have debounced fetches
        // Only set hasFetchedOnce to true when NOT loading
        // This ensures the spinner is shown during loading instead of the empty state
        hasFetchedOnce: !isClientDataLoading,
        isEnriching: false,
        meta: undefined,
        error: null,
        totalItems: clientData.data.length,
        page: 1,
        pageSize: clientData.data.length,
        setPage: () => {},
        setPageSize: () => {},
        filterValues: mergedInitialFilters as Record<string, string | boolean | undefined>,
        setFilterValues: () => {},
        sortState: mergedInitialSort,
        setSortState: () => {},
        searchValue: '',
        setSearchValue: () => {},
        refetch: () => {}
      }
    }
    return fetchedGridData
  }, [clientData, fetchedGridData, mergedInitialFilters, mergedInitialSort])

  // Apply postProcessData transformation if provided
  const gridData = useMemo(() => {
    if (!postProcessData) return gridDataRaw
    return {
      ...gridDataRaw,
      data: postProcessData(gridDataRaw.data)
    }
  }, [gridDataRaw, postProcessData])

  // Expose refetch method via ref (for modal success callbacks, etc.)
  useImperativeHandle(
    ref,
    () => ({
      refetch: () => {
        if (!clientData) {
          fetchedGridData.refetch()
        }
      }
    }),
    [clientData, fetchedGridData]
  )

  // Conditional fetch: determines if data should be displayed based on filter values
  const canFetch = useMemo(() => {
    if (!conditionalFetch) return true
    return conditionalFetch.canFetch(gridData.filterValues)
  }, [conditionalFetch, gridData.filterValues])

  // Entity detection settings from adapter preset
  const entityDetection = getPresetEntityDetection(presetConfig.adapterPreset)
  const allowFreeText = presetAllowsFreeTextSearch(presetConfig.adapterPreset)

  // Derive mappings from entityFilterMapping to ensure consistency between
  // handleSearchSubmit (uses entityFilterMapping) and handleFiltersChange (uses mappings).
  // This fixes the bug where chip interactions used different filter keys than entity detection.
  const derivedMappings = useMemo(() => {
    const mapping = entityDetection.entityFilterMapping
    if (!mapping || Object.keys(mapping).length === 0) return undefined

    return Object.entries(mapping).map(([entityType, filterKey]) => ({
      entityType: entityType as SearchEntityType,
      filterKey
    }))
  }, [entityDetection.entityFilterMapping])

  // Compute protected filter keys for context (detail tab) grids
  // These keys must not be deleted when chips change or filters are cleared
  const protectedFilterKeys = useMemo(() => {
    if (!hasContext || !presetConfig.contextIdMapping) return []
    const contextEntityType = CONTEXT_PROP_TO_ENTITY[presetConfig.contextIdMapping.prop]
    if (!contextEntityType) return []

    // Protect the entityFilterMapping key for the context entity type
    const mapping = entityDetection.entityFilterMapping
    const filterKey = mapping?.[contextEntityType]
    // Also protect the static filter backend key
    const backendKey = presetConfig.contextIdMapping.backendKey
    const keys = new Set<string>()
    if (filterKey) keys.add(filterKey)
    if (backendKey) keys.add(backendKey)
    return [...keys]
  }, [hasContext, presetConfig.contextIdMapping, entityDetection.entityFilterMapping])

  // UnifiedSearch integration
  const { searchFilters, handleFiltersChange, handleSearchSubmit, entityDetectionEnabled, lastDetectionResult } =
    useUnifiedSearchGrid({
      filterValues: gridData.filterValues,
      setFilterValues: wrappedSetFilterValues,
      searchValue: gridData.searchValue,
      setSearchValue: gridData.setSearchValue,
      filterableEntities: entityDetection.filterableEntities,
      preferredEntity: entityDetection.preferredEntity,
      entityFilterMapping: entityDetection.entityFilterMapping,
      mappings: derivedMappings, // Ensure chip handling uses same filter keys as entity detection
      allowFreeTextFallback: allowFreeText,
      protectedFilterKeys // Protect context entity filter keys from being deleted
    })

  // ============================================
  // Excel Export Integration
  // ============================================

  const [exportDialogOpen, setExportDialogOpen] = useState(false)

  // Fetch all data for export using getAllExcel endpoint
  const fetchAllData = useCallback(
    async (signal: AbortSignal) => {
      // Get search parameter name from preset config (false = no free-text search supported)
      const searchParamName = GRID_ADAPTER_PRESETS[presetConfig.adapterPreset].searchParamName

      // Build search params only if search is active and preset supports it
      const searchParams = gridData.searchValue && searchParamName ? { [searchParamName]: gridData.searchValue } : {}

      // Build params from current filter values, static filters, and required grid params
      // getAllExcel typically ignores pagination but still requires the base GridRequest fields
      const params = {
        // Required base params
        page: 1,
        pageSize: '100000', // Large page size to get all data
        sortColumn: gridData.sortState?.column ?? presetConfig.initialSort.column,
        sortDirection: gridData.sortState?.direction ?? presetConfig.initialSort.direction,
        // Static context filters (e.g., customerId -> adrNr)
        ...staticFilters,
        // Current filter values
        ...gridData.filterValues,
        // Search query if active - use correct param name from preset
        ...searchParams,
        // Tell backend to skip count for performance
        ignoreCount: true
      }
      const response = await presetConfig.serviceFn.getAllExcel(params, signal)
      return (response.data.data ?? []) as DataGridRowBase[]
    },
    [
      presetConfig.serviceFn,
      presetConfig.adapterPreset,
      presetConfig.initialSort,
      staticFilters,
      gridData.filterValues,
      gridData.searchValue,
      gridData.sortState
    ]
  )

  // Export hook
  const { startExport, cancelExport, progress, totalCount } = useDataGridExport({
    columns, // Preset columns (action columns are automatically filtered in the hook)
    fileName: preset, // Preset name as filename (e.g., "customerOffers_2026-02-02.xlsx")
    fetchAllData
  })

  // Export handler
  const handleExport = useCallback(() => {
    setExportDialogOpen(true)
    startExport()
  }, [startExport])

  // ============================================
  // Sales Statistics Integration
  // ============================================

  // Mobile stats drawer state
  const [statsDrawerOpen, setStatsDrawerOpen] = useState(false)

  // Gallery view mode state
  const [viewMode, setViewMode] = useState<SmartGridViewMode>(initialViewMode)

  // Sortable columns for gallery sort dropdown
  const sortableColumns = useMemo(
    () =>
      columns
        .filter((c) => c.sortable && c.type !== 'actions')
        .map((c) => ({ value: String(c.field), label: c.header })),
    [columns]
  )

  // Gallery sort handlers
  const handleGallerySortColumn = useCallback(
    (column: string) => {
      gridData.setSortState({
        column,
        direction: gridData.sortState?.direction ?? 'asc'
      })
    },
    [gridData]
  )

  const toggleSortDirection = useCallback(() => {
    const current = gridData.sortState?.direction ?? 'asc'
    gridData.setSortState({
      column: gridData.sortState?.column ?? null,
      direction: current === 'asc' ? 'desc' : 'asc'
    })
  }, [gridData])

  // Check if this preset has sales statistics configured
  const hasSalesStats = !!presetConfig.salesStatistics

  // Combine filterValues with searchValue for sales statistics
  // useSalesStatistics expects searchText in filterValues, but useDataGridFetch stores searchValue separately
  const salesStatsFilterValues = useMemo(
    () => ({
      ...gridData.filterValues,
      ...(gridData.searchValue ? { searchText: gridData.searchValue } : {})
    }),
    [gridData.filterValues, gridData.searchValue]
  )

  // Fetch sales statistics (only when preset has salesStatistics config)
  const { data: salesSummary, isFetching: isSummaryLoading } = useSalesStatistics({
    contextId,
    staticContextParam: presetConfig.salesStatistics?.staticContextParam ?? '',
    filterValues: salesStatsFilterValues,
    showAll: staticFilters.ShowAll === true,
    enabled: hasSalesStats
  })

  // Notify parent of filter/search changes (for external summary components)
  useEffect(() => {
    onActiveFiltersChange?.({ filters: gridData.filterValues, searchValue: gridData.searchValue })
  }, [onActiveFiltersChange, gridData.filterValues, gridData.searchValue])

  // View-mode toggle (Table/Gallery)
  const viewModeToggle = galleryEnabled ? (
    <Tooltip content='Ansicht wechseln'>
      <div className='flex items-center border rounded-md overflow-hidden'>
        <Button
          size='icon'
          variant={viewMode === 'table' ? 'default' : 'ghost'}
          onClick={() => setViewMode('table')}
          className={cn('rounded-none h-8 w-8', viewMode !== 'table' && 'text-muted-foreground')}
          aria-label='Tabellen-Ansicht'
        >
          <List className='h-4 w-4' />
        </Button>
        <Button
          size='icon'
          variant={viewMode === 'gallery' ? 'default' : 'ghost'}
          onClick={() => setViewMode('gallery')}
          className={cn('rounded-none h-8 w-8', viewMode !== 'gallery' && 'text-muted-foreground')}
          aria-label='Galerie-Ansicht'
        >
          <LayoutGrid className='h-4 w-4' />
        </Button>
      </div>
    </Tooltip>
  ) : null

  // Gallery sort controls (Select + direction toggle)
  const gallerySortControls =
    viewMode === 'gallery' && sortableColumns.length > 0 ? (
      <div className='flex items-center gap-2'>
        <Select
          size='sm'
          placeholder='Sortieren nach...'
          options={sortableColumns}
          value={gridData.sortState?.column ?? undefined}
          onValueChange={handleGallerySortColumn}
          className='w-[180px]'
        />
        {gridData.sortState?.column && (
          <Tooltip content={gridData.sortState.direction === 'asc' ? 'Aufsteigend' : 'Absteigend'}>
            <Button
              variant='outline'
              size='icon'
              className='h-8 w-8'
              onClick={toggleSortDirection}
              aria-label={gridData.sortState.direction === 'asc' ? 'Aufsteigend' : 'Absteigend'}
            >
              {gridData.sortState.direction === 'asc' ? (
                <ArrowUp className='h-4 w-4' />
              ) : (
                <ArrowDown className='h-4 w-4' />
              )}
            </Button>
          </Tooltip>
        )}
      </div>
    ) : null

  // Gallery content override (replaces table body when in gallery mode)
  const galleryContentOverride =
    viewMode === 'gallery' && galleryCardRenderer ? (
      <ScrollArea size='full' className='flex-1 min-h-0'>
        {gridData.data.length > 0 ? (
          <div className='p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4'>
            {gridData.data.map((row, index) => (
              <div key={getRowId ? getRowId(row, index) : row.id}>{galleryCardRenderer(row)}</div>
            ))}
          </div>
        ) : !gridData.isLoading && gridData.hasFetchedOnce ? (
          <div className='flex items-center justify-center h-64 text-muted-foreground'>Keine Artikel gefunden</div>
        ) : null}
      </ScrollArea>
    ) : undefined

  return (
    <>
      <DataGrid
        key={`${preset}-${contextId}`}
        // Entity Header (for detail tabs - replaces Hero Section)
        headerContent={entityHeader && <SmartGridEntityHeaderComponent {...entityHeader} />}
        gridId={effectiveGridId}
        persistColumnState={persistColumnState}
        columns={columns}
        data={canFetch ? gridData.data : []}
        // When canFetch=false, we want to show empty state immediately (not loading spinner)
        // So we set isLoading=false and hasFetchedOnce=true to trigger empty state display
        isLoading={canFetch ? gridData.isLoading : false}
        isPending={canFetch ? gridData.isPending : false}
        hasFetchedOnce={canFetch ? gridData.hasFetchedOnce : true}
        isEnriching={canFetch ? gridData.isEnriching : false}
        highlights={gridData.meta?.highlights}
        error={canFetch ? gridData.error : null}
        getRowId={getRowId ?? ((row, _index) => row.id)}
        emptyMessage={!canFetch ? conditionalFetch?.emptyMessage : emptyMessage}
        className={className}
        onRowClick={onRowClick}
        // Row display
        rowHeight={rowHeight}
        // Pagination
        paginated={paginated}
        page={gridData.page}
        pageSize={gridData.pageSize}
        totalItems={canFetch ? gridData.totalItems : 0}
        onPageChange={gridData.setPage}
        onPageSizeChange={gridData.setPageSize}
        // Sorting
        sortable={sortable}
        sortState={gridData.sortState}
        onSortChange={gridData.setSortState}
        clientSideSort={clientSideSort}
        // FilterSidebar (if filters defined)
        filterSidebar={
          filters.length > 0
            ? {
                filters,
                values: gridData.filterValues,
                defaultValues: mergedInitialFilters,
                onChange: wrappedSetFilterValues,
                title: presetConfig.ui.filterTitle,
                headerContent: filterSidebarHeaderContent
              }
            : undefined
        }
        // UnifiedSearch with contextual search support
        unifiedSearch={{
          preset: presetConfig.ui.searchPreset,
          placeholder: presetConfig.ui.searchPlaceholder,
          filters: searchFilters,
          onFiltersChange: handleFiltersChange,
          onSearchSubmit: handleSearchSubmit,
          entityDetectionEnabled,
          lastDetectionResult,
          // Locked filters: context entity chips cannot be removed by user
          lockedFilters: lockedSearchFilters,
          // Contextual search: enabled when in a context (detail tab)
          // and grid service supports getDistinct
          contextualSearch: hasContext && !!presetConfig.serviceFn.getDistinct,
          gridService: presetConfig.serviceFn,
          contextFilters: staticFilters,
          // Enable direct product navigation for products grid
          enableDirectProductNavigation: preset === 'products',
          // Multi-field search: separate inputs per entity type
          multiFieldSearch: GRID_ADAPTER_PRESETS[presetConfig.adapterPreset].multiFieldSearchFields
            ? { fields: GRID_ADAPTER_PRESETS[presetConfig.adapterPreset].multiFieldSearchFields! }
            : undefined
        }}
        searchValue={gridData.searchValue}
        onSearchChange={gridData.setSearchValue}
        // Filter state: controlled by SmartGrid so multi-field search filters trigger refetch
        filterValues={gridData.filterValues}
        onFilterChange={wrappedSetFilterValues}
        // URL Sync - SmartGrid handles URL sync directly, don't let DataGrid double-sync
        urlSync={false}
        // Row styling
        getRowClassName={getRowClassName}
        // Features
        columnToggle
        columnReorder={columnReorder}
        exportable
        onExport={handleExport}
        // Summary content: custom override or auto-generated SalesStatisticsBar
        summaryContent={
          customSummaryContent ?? (hasSalesStats ? (
            <SalesStatisticsBar
              data={salesSummary}
              isLoading={isSummaryLoading}
              layout='inline'
              showCustomerCount={presetConfig.salesStatistics?.showCustomerCount ?? true}
              isRestrictedMode={columnOptions?.isRestrictedMode}
            />
          ) : undefined)
        }
        toolbarStartContent={toolbarStartContent}
        // Gallery content override
        contentOverride={galleryContentOverride}
        toolbarEndContent={
          hasSalesStats || customToolbarEndContent || viewModeToggle || gallerySortControls ? (
            <>
              {gallerySortControls}
              {viewModeToggle}
              {customToolbarEndContent}
              {hasSalesStats && (
                <Button
                  variant='outline'
                  size='icon'
                  onClick={() => setStatsDrawerOpen(true)}
                  className='lg:hidden'
                  title='Statistik anzeigen'
                >
                  <BarChart3 className='h-4 w-4' />
                </Button>
              )}
            </>
          ) : undefined
        }
      />

      {/* Footer content (for totals, summaries, etc.) */}
      {footerContent}

      {/* Mobile: Stats drawer (only for sales presets) */}
      {hasSalesStats && (
        <Sheet open={statsDrawerOpen} onOpenChange={setStatsDrawerOpen}>
          <SheetContent side='right' className='w-80'>
            <SheetHeader>
              <SheetTitle>Verkaufs-Kennzahlen</SheetTitle>
            </SheetHeader>
            <div className='mt-4'>
              <SalesStatisticsBar
                data={salesSummary}
                isLoading={isSummaryLoading}
                layout='vertical'
                showCustomerCount={presetConfig.salesStatistics?.showCustomerCount ?? true}
                isRestrictedMode={columnOptions?.isRestrictedMode}
              />
            </div>
          </SheetContent>
        </Sheet>
      )}

      {/* Excel Export Dialog */}
      <DataGridExportDialog
        open={exportDialogOpen}
        onOpenChange={setExportDialogOpen}
        progress={progress}
        totalCount={totalCount}
        onCancel={cancelExport}
      />
    </>
  )
}
