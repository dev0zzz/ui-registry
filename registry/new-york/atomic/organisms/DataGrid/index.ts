// Main component
export { DataGrid, dataGridVariants } from './DataGrid'
export type { DataGridProps, DataGridRef } from './DataGrid'

// Types
export type {
  DataGridColumn,
  DataGridColumnType,
  DataGridAction,
  DataGridFilter,
  DataGridFilterValues,
  DataGridSortState,
  DataGridPaginationState,
  DataGridRowBase,
  SortDirection,
  SelectionMode,
  BadgeVariantFn,
  // New column config types
  CopyableColumnConfig,
  CopyableLinkColumnConfig,
  YoyChangeColumnConfig,
  StatusColumnConfig,
  // UnifiedSearch integration types
  GridSearchPresetName,
  EntityColumnMapping,
  DataGridUnifiedSearchConfig,
  DataGridFilterSidebarConfig,
  SearchFilter,
  SearchEntityType,
  // Server-side fetching types
  GridFetchParams,
  GridFetchResult,
  GridFetchFn,
  // Multi-field search types
  DataGridSearchField,
  DataGridMultiFieldSearchConfig
} from './types'

// Sub-components (for advanced usage)
export { DataGridToolbar } from './components/DataGridToolbar'
export type { DataGridToolbarProps } from './components/DataGridToolbar'

export { DataGridPagination } from './components/DataGridPagination'
export type { DataGridPaginationProps } from './components/DataGridPagination'

export { DataGridEmpty, dataGridEmptyVariants } from './components/DataGridEmpty'
export type { DataGridEmptyProps } from './components/DataGridEmpty'

export { DataGridFilterDrawer } from './components/DataGridFilterDrawer'
export type { DataGridFilterDrawerProps } from './components/DataGridFilterDrawer'

export { DataGridSearch } from './components/DataGridSearch'
export type { DataGridSearchProps } from './components/DataGridSearch'

export { DataGridMultiFieldSearch } from './components/DataGridMultiFieldSearch'
export type { DataGridMultiFieldSearchProps } from './components/DataGridMultiFieldSearch'

export { DataGridExportDialog } from './components/DataGridExportDialog'
export type { DataGridExportDialogProps } from './components/DataGridExportDialog'

// Hooks
export { useDataGridState } from './hooks/useDataGridState'
export type { UseDataGridStateOptions, UseDataGridStateReturn } from './hooks/useDataGridState'

export { useDataGridUrlSync } from './hooks/useDataGridUrlSync'
export type { UseDataGridUrlSyncOptions, UseDataGridUrlSyncReturn, DataGridUrlState } from './hooks/useDataGridUrlSync'

export { useDataGridQueryFetch } from './hooks/useDataGridQueryFetch'
export type {
  UseDataGridFetchOptions,
  UseDataGridFetchReturn,
  UseDataGridQueryFetchOptions
} from './hooks/useDataGridQueryFetch'

export { useDataGridExport } from './hooks/useDataGridExport'
export type { UseDataGridExportOptions, UseDataGridExportReturn, ExportProgress } from './hooks/useDataGridExport'

export { useUnifiedSearchGrid, ENTITY_FILTER_DEFAULTS } from './hooks/useUnifiedSearchGrid'
export type {
  UseUnifiedSearchGridOptions,
  UseUnifiedSearchGridReturn,
  EntityFilterMapping,
  SearchSubmitResult
} from './hooks/useUnifiedSearchGrid'

export { useContextualSearchResults } from './hooks/useContextualSearchResults'
export type { UseContextualSearchResultsOptions } from './hooks/useContextualSearchResults'

// Utils
export { createGridAdapter, createClientFilter } from './utils/createGridAdapter'
export type { GridAdapterConfig } from './utils/createGridAdapter'

export {
  createGridAdapterConfig,
  getPresetDefaultFilters,
  getPresetEntityDetection,
  presetSupportsEntityDetection,
  presetAllowsFreeTextSearch,
  GRID_ADAPTER_PRESETS
} from './utils/gridAdapterPresets'
export type { GridAdapterPreset } from './utils/gridAdapterPresets'

// Product Grid Configuration
export {
  // Types
  type ProductGridRow,
  type CreateProductColumnsOptions,
  // Columns
  baseProductColumns,
  createProductColumns,
  createProductActions,
  // Filters
  productFilters,
  PRODUCT_STATUS_OPTIONS,
  INVENTORY_STATUS_OPTIONS
} from './config'
