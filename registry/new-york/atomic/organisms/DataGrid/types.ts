import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import type { SearchEntityType } from '@/components/atomic/atoms/EntityIcon'
import type { SearchFilter } from '@/components/atomic/organisms/UnifiedSearch/config/types'
import type { AxiosResponse } from 'axios'
import type { GlobalResponse } from '@/api/dtos/globalResponse'
import type { MeilisearchGridResponse, MeilisearchGridSearchParams } from '@/api/services/search.service'

// Re-export for convenience
export type { SearchFilter, SearchEntityType }

/**
 * Generic Meilisearch grid search function type.
 * Each entity can provide its own search function that hits a different endpoint.
 */
export type MeilisearchGridSearchFn = <T>(
  params: MeilisearchGridSearchParams,
  signal?: AbortSignal
) => Promise<AxiosResponse<GlobalResponse<MeilisearchGridResponse<T>>>>

// ============================================
// Column Types
// ============================================

/**
 * Column type determines automatic rendering behavior.
 *
 * **Automatic styling by type:**
 * - `currency`, `number`, `percent`, `countUnit`: Auto-applies `tabular-nums` and `align: 'right'`
 * - `date`: Auto-applies `width: 95`
 *
 * This means you don't need to manually specify these properties in column definitions.
 *
 * **Reserved types (planned for future use):**
 * - `sparkline`: Mini inline charts (requires SparklineChart component)
 * - `yoyChange`: Year-over-year change badges (requires YoyChangeBadge component)
 *
 * **Text wrapping:**
 * By default, text does not wrap. Use `wrap: true` on a column to enable text wrapping
 * for columns with long content like descriptions or names.
 */
export type DataGridColumnType =
  | 'text'
  | 'number'
  | 'currency'
  | 'date'
  | 'boolean'
  | 'badge'
  | 'status' // Badge with dot indicator
  | 'link'
  | 'copyable' // CopyableText
  | 'copyableLink' // CopyableLink
  | 'yoyChange' // YoyChangeBadge (reserved - not yet implemented)
  | 'sparkline' // SparklineChart (reserved - not yet implemented)
  | 'image' // ProductImage
  | 'employeePopover' // EmployeePopover with RS2 ID
  | 'actions'
  | 'percent' // Percentage display (e.g., "12.5%")
  | 'countUnit' // Number with unit suffix (e.g., "5 x", "100 ml")
  | 'multiLine' // Two-line layout with primary and secondary values

/**
 * Badge variant function for dynamic badge styling
 */
export type BadgeVariantFn<T> = (
  value: unknown,
  row: T
) =>
  | 'default'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'destructive'
  | 'info'
  | 'outline'
  | 'platinum'
  | 'gold'
  | 'silver'
  | 'bronze'

/**
 * Copyable column configuration
 */
export interface CopyableColumnConfig<T> {
  /** Custom value to copy (defaults to cell value) */
  copyValue?: (row: T) => string
  /** Show icon on hover only */
  showIconOnHover?: boolean
  /** Variant: default, muted, link */
  variant?: 'default' | 'muted' | 'link'
  /** Entity icon to show before the text (e.g., 'supplier' for supplier article numbers) */
  entityIcon?: SearchEntityType | ((value: unknown, row: T) => SearchEntityType | undefined)
}

/**
 * CopyableLink column configuration
 */
export interface CopyableLinkColumnConfig<T> {
  /** Link href function */
  href: (row: T) => string
  /** Custom value to copy (defaults to href) */
  copyValue?: (row: T) => string
  /** Format the display value (e.g., format product number) */
  valueFormatter?: (value: unknown, row: T) => string
  /** Open in new tab */
  external?: boolean
  /** Show external icon */
  showExternalIcon?: boolean
  /** Use Next.js Link */
  internal?: boolean
  /** Variant: default, muted, subtle */
  variant?: 'default' | 'muted' | 'subtle'
  /**
   * Entity icon to show before the link (e.g., 'product' for article numbers).
   * Can be a static type or a function that returns the type based on the row.
   * Example: (row) => row.id?.startsWith('55') ? 'companyGroup' : 'customer'
   */
  entityIcon?: SearchEntityType | ((value: unknown, row: T) => SearchEntityType | undefined)
}

/**
 * YoY Change column configuration
 */
export interface YoyChangeColumnConfig<T> {
  /** Extract the numeric value from the row */
  getValue?: (row: T) => number
  /** Number of decimal places */
  decimals?: number
  /** Positive value is bad (for costs, errors, etc.) */
  positiveIsBad?: boolean
  /** Show +/- sign */
  showSign?: boolean
  /** Custom suffix (default: %) */
  suffix?: string
  /** Threshold for neutral zone */
  neutralThreshold?: number
  /** Hide arrow icon */
  hideIcon?: boolean
}

/**
 * Status column configuration (badge with dot)
 */
export interface StatusColumnConfig<T> {
  /** Badge variant function */
  variant?: BadgeVariantFn<T>
  /** Custom label function (transforms value to display text) */
  label?: (value: unknown, row: T) => string
}

/**
 * Sparkline column configuration
 */
export interface SparklineColumnConfig<T> {
  /** Extract sparkline data points from row */
  getData: (row: T) => Array<{ value: number }> | undefined
  /** Color variant */
  color?: 'primary' | 'success' | 'warning' | 'destructive'
  /** Show current value next to chart */
  showValue?: boolean
  /** Extract current value (defaults to last data point) */
  getCurrentValue?: (row: T) => number | null
  /** Custom value formatter */
  formatValue?: (value: number) => string
  /** Size variant */
  size?: 'xs' | 'sm' | 'default' | 'lg'
}

/**
 * Image column configuration
 */
export interface ImageColumnConfig<T> {
  /** Extract image URL from row */
  getSrc: (row: T) => string | undefined
  /** Extract alt text (defaults to field value) */
  getAlt?: (row: T) => string
  /** Image size (xs=24px for grid thumbnails, sm=64px, md=96px, lg=128px) */
  size?: 'xs' | 'sm' | 'md' | 'lg'
  /** Enable lightbox on click */
  showLightbox?: boolean
  /** Extract product ID for QR code */
  getProductId?: (row: T) => string | undefined
  /** Fallback when no image */
  fallback?: React.ReactNode
  /** Show image count badge (default: false for grid thumbnails) */
  showCount?: boolean
}

/**
 * Percent column configuration
 */
export interface PercentColumnConfig {
  /** Number of decimal places (default: 1) */
  decimals?: number
  /** Hide dash for zero values (default: true) */
  hideZero?: boolean
  /** Show +/- sign for positive/negative values (default: false) */
  showSign?: boolean
}

/**
 * Count with unit column configuration
 */
export interface CountUnitColumnConfig {
  /** Unit suffix (e.g., " x", " ml", " Stk.") - default: "" */
  unit?: string
  /** Hide dash for zero values (default: true) */
  hideZero?: boolean
}

/**
 * Multi-line column configuration - displays primary and secondary values stacked
 */
export interface MultiLineColumnConfig<T> {
  /** Extract secondary value from row */
  getSecondary: (row: T) => ReactNode
  /** Format the primary value (default: String(value)) */
  formatPrimary?: (value: unknown) => ReactNode
  /** CSS class for secondary line (default: "text-sm text-muted-foreground") */
  secondaryClassName?: string
}

/**
 * Employee popover column configuration
 */
export interface EmployeePopoverColumnConfig {
  /** Entity icon to show before the employee (e.g., 'adm' or 'idm') */
  entityIcon?: SearchEntityType
}

/**
 * Action definition for action columns
 */
export interface DataGridAction<T> {
  /** Icon component from lucide-react */
  icon: LucideIcon
  /** Tooltip/aria label */
  label: string
  /** Click handler */
  onClick: (row: T) => void
  /** Optional: hide action conditionally */
  hidden?: (row: T) => boolean
  /** Optional: disable action conditionally */
  disabled?: (row: T) => boolean
  /** Optional: variant for styling */
  variant?: 'default' | 'destructive'
}

/**
 * Simplified column definition for DataGrid
 */
export interface DataGridColumn<T> {
  /** Field name from data object */
  field: keyof T | string
  /** Header text */
  header: string
  /** Fixed width in pixels */
  width?: number
  /** Flex grow factor */
  flex?: number
  /** Minimum width */
  minWidth?: number
  /** Maximum width (useful with autoWidth) */
  maxWidth?: number
  /** Auto-size column to fit content */
  autoWidth?: boolean
  /** Allow text wrapping in cells (default: false - no wrapping) */
  wrap?: boolean

  /** Column type for automatic rendering */
  type?: DataGridColumnType

  /** Badge variant function (for type='badge' or 'status') */
  badgeVariant?: BadgeVariantFn<T>

  /** Badge label function (for type='badge') - transforms value to display text */
  badgeLabel?: (value: unknown, row: T) => string

  /** Link href function (for type='link') */
  href?: (row: T) => string

  /** Actions array (for type='actions') */
  actions?: DataGridAction<T>[]

  /** Copyable config (for type='copyable') */
  copyable?: CopyableColumnConfig<T>

  /** CopyableLink config (for type='copyableLink') */
  copyableLink?: CopyableLinkColumnConfig<T>

  /** YoY Change config (for type='yoyChange') */
  yoyChange?: YoyChangeColumnConfig<T>

  /** Status config (for type='status') */
  status?: StatusColumnConfig<T>

  /** Sparkline config (for type='sparkline') */
  sparkline?: SparklineColumnConfig<T>

  /** Image config (for type='image') */
  image?: ImageColumnConfig<T>

  /** Percent config (for type='percent') */
  percent?: PercentColumnConfig

  /** Count with unit config (for type='countUnit') */
  countUnit?: CountUnitColumnConfig

  /** Multi-line config (for type='multiLine') */
  multiLine?: MultiLineColumnConfig<T>

  /** Employee popover config (for type='employeePopover') */
  employeePopover?: EmployeePopoverColumnConfig

  /** Custom cell renderer */
  render?: (value: unknown, row: T) => ReactNode

  /** Enable sorting for this column */
  sortable?: boolean

  /** Text alignment */
  align?: 'left' | 'center' | 'right'

  /** Hide column initially */
  hidden?: boolean

  /** Pin column */
  pinned?: 'left' | 'right'

  /** Cell class name - static string or function based on row data */
  cellClassName?: string | ((row: T) => string | undefined)

  /** Header class name */
  headerClassName?: string
}

// ============================================
// Filter Types
// ============================================

/**
 * Single filter option
 */
export interface DataGridFilterOption {
  value: string
  label: string
  /** Optional custom render for the option in dropdown (label is still used for chips/display) */
  renderLabel?: import('react').ReactNode
  description?: string
  image?: string
}

/**
 * Grouped filter options (for multiselect with collapsible sections)
 */
export interface DataGridFilterOptionGroup {
  /** Group label (e.g., "2026") */
  label: string
  /** Options in this group */
  options: DataGridFilterOption[]
  /** Expanded by default? */
  defaultExpanded?: boolean
}

/**
 * Filter configuration
 */
export interface DataGridFilter {
  /** Unique filter ID */
  id: string
  /** Display label */
  label: string
  /** Filter type */
  type: 'text' | 'select' | 'date' | 'daterange' | 'boolean' | 'checkbox' | 'multiselect' | 'autocomplete'
  /** Field to filter on */
  field: string
  /** Options for select/multiselect/autocomplete type (flat list) */
  options?: DataGridFilterOption[]
  /** Grouped options for multiselect type (alternative to flat options) */
  groups?: DataGridFilterOptionGroup[]
  /** Placeholder text */
  placeholder?: string
  /** Default value */
  defaultValue?: string | boolean
  /** Disabled state - can be static boolean or function that receives current filter values */
  disabled?: boolean | ((filterValues: DataGridFilterValues) => boolean)
  /** Min date for date/daterange type (ISO string) */
  minDate?: string
  /** Max date for date/daterange type (ISO string) */
  maxDate?: string
  /** Async search callback for autocomplete type */
  onSearch?: (query: string) => Promise<DataGridFilterOption[]>
  /** Loading state for autocomplete type */
  isLoading?: boolean
}

/**
 * Active filter values
 */
export type DataGridFilterValues = Record<string, string | boolean | undefined>

// ============================================
// Sort Types
// ============================================

/**
 * Sort direction
 */
export type SortDirection = 'asc' | 'desc'

/**
 * Sort state
 */
export interface DataGridSortState {
  column: string | null
  direction: SortDirection
}

// ============================================
// Pagination Types
// ============================================

/**
 * Pagination state
 */
export interface DataGridPaginationState {
  page: number
  pageSize: number
  totalItems: number
}

// ============================================
// Selection Types
// ============================================

/**
 * Selection mode
 */
export type SelectionMode = 'none' | 'single' | 'multiple'

// ============================================
// Server-Side Fetching Types
// ============================================

/**
 * Parameters passed to fetchData function
 */
export interface GridFetchParams {
  /** Current page (1-based) */
  page: number
  /** Items per page */
  pageSize: number
  /** Current sort state */
  sort?: DataGridSortState
  /** Current filter values */
  filters?: DataGridFilterValues
  /** Free-text search query */
  search?: string
  /** AbortSignal for cancellation */
  signal?: AbortSignal
  /** Internal: enrichment mode for progressive loading. 'preview' = Meilisearch only, 'full' = SQL enrichment */
  _mode?: 'preview' | 'full'
}

/**
 * Result from fetchData function
 */
export interface GridFetchResult<T> {
  /** Data rows */
  data: T[]
  /** Total number of items (for pagination) */
  totalItems: number
  /** Optional metadata from search (e.g., Meilisearch highlights, progressive enrichment) */
  meta?: {
    highlights?: Record<string, Record<string, string>>
    /** When true, this result contains preview data from Meilisearch only (Phase 1). Full SQL data will follow. */
    isPreview?: boolean
  }
}

/**
 * Function type for server-side data fetching
 */
export type GridFetchFn<T> = (params: GridFetchParams) => Promise<GridFetchResult<T>>

// ============================================
// Main Props Types
// ============================================

/**
 * Base row type - must have an id
 */
export interface DataGridRowBase {
  id: string | number
}

/**
 * DataGrid component props
 */
export interface DataGridProps<T extends DataGridRowBase = DataGridRowBase> {
  // === Data (Client-Side Mode) ===
  /** Direct data array (for standalone/storybook mode) */
  data?: T[]

  // === Data (Server-Side Mode) ===
  /** Server-side data fetching function */
  fetchData?: GridFetchFn<T>
  /** Debounce delay for search/filter changes in ms (default: 300) */
  fetchDebounceMs?: number

  // === State ===
  /** Loading state */
  isLoading?: boolean
  /** Whether a debounced fetch is pending (waiting to fire) */
  isPending?: boolean
  /** Whether the first fetch has completed (prevents showing empty state during initial load) */
  hasFetchedOnce?: boolean
  /** Whether full data is being loaded in the background (progressive enrichment Phase 2) */
  isEnriching?: boolean
  /** Error state */
  error?: Error | null

  // === Columns ===
  /** Column definitions */
  columns: DataGridColumn<T>[]

  // === Search ===
  /** Enable search bar */
  searchable?: boolean
  /** Search placeholder text */
  searchPlaceholder?: string
  /** Controlled search value */
  searchValue?: string
  /** Search change handler */
  onSearchChange?: (value: string) => void

  // === Filtering ===
  /** Filter definitions */
  filters?: DataGridFilter[]
  /** Controlled filter values */
  filterValues?: DataGridFilterValues
  /** Filter change handler */
  onFilterChange?: (values: DataGridFilterValues) => void

  // === Sorting ===
  /** Enable sorting */
  sortable?: boolean
  /** Controlled sort state */
  sortState?: DataGridSortState
  /** Sort change handler */
  onSortChange?: (state: DataGridSortState) => void
  /**
   * Enable client-side sorting mode.
   * When true, all data is loaded at once and sorting/pagination is performed client-side.
   * This is useful when the backend doesn't support sorting for certain columns.
   * Analogous to AG Grid's `rowModelType: 'clientSide'`.
   */
  clientSideSort?: boolean

  // === Pagination ===
  /** Enable pagination */
  paginated?: boolean
  /** Page size */
  pageSize?: number
  /** Page size options */
  pageSizeOptions?: number[]
  /** Current page (1-based) */
  page?: number
  /** Total items (for server-side pagination) */
  totalItems?: number
  /** Page change handler */
  onPageChange?: (page: number) => void
  /** Page size change handler */
  onPageSizeChange?: (pageSize: number) => void

  // === Selection ===
  /** Selection mode */
  selectionMode?: SelectionMode
  /** Selected row IDs */
  selectedIds?: (string | number)[]
  /** Selection change handler */
  onSelectionChange?: (ids: (string | number)[]) => void

  // === Row Identity ===
  /** Custom function to generate unique row keys (defaults to row.id) */
  getRowId?: (row: T, index: number) => string | number

  // === Row Events ===
  /** Row click handler */
  onRowClick?: (row: T) => void
  /** Row double-click handler */
  onRowDoubleClick?: (row: T) => void
  /** Row hover handler (e.g., for prefetching detail data) */
  onRowHover?: (row: T) => void

  // === Export ===
  /** Enable export button */
  exportable?: boolean
  /** Export handler */
  onExport?: () => void

  // === Column Management ===
  /** Enable column visibility toggle */
  columnToggle?: boolean
  /** Enable column reordering via drag & drop */
  columnReorder?: boolean
  /** Controlled column order (array of field names) */
  columnOrder?: string[]
  /** Column order change handler */
  onColumnOrderChange?: (order: string[]) => void
  /** Controlled column pinning state */
  columnPinning?: ColumnPinningState
  /** Column pinning change handler */
  onColumnPinningChange?: (pinning: ColumnPinningState) => void
  /** Grid identifier for state persistence (localStorage key) */
  gridId?: string
  /** Enable column state persistence to localStorage */
  persistColumnState?: boolean

  // === Empty State ===
  /** Custom empty message */
  emptyMessage?: string
  /** Empty state icon */
  emptyIcon?: LucideIcon

  // === Content Override ===
  /** Replace the table body with custom content (e.g., gallery view). Toolbar, pagination, and loading overlay are preserved. */
  contentOverride?: ReactNode

  // === Toolbar ===
  /** Custom toolbar start content */
  toolbarStartContent?: ReactNode
  /** Custom toolbar end content */
  toolbarEndContent?: ReactNode
  /** Hide toolbar completely */
  hideToolbar?: boolean

  // === Summary ===
  /** Summary content rendered between toolbar and table (e.g., KPI cards) */
  summaryContent?: ReactNode

  // === Header Content ===
  /** Content rendered above the toolbar (e.g., entity header for detail tabs) */
  headerContent?: ReactNode

  // === Footer Content ===
  /** Content rendered between the table and pagination (e.g., totals, summaries) */
  footerContent?: ReactNode

  // === UnifiedSearch Integration ===
  /** UnifiedSearch configuration (replaces simple search when set) */
  unifiedSearch?: DataGridUnifiedSearchConfig
  /** Filter sidebar configuration (filters shown in side panel) */
  filterSidebar?: DataGridFilterSidebarConfig

  // === URL Sync ===
  /** Enable URL synchronization for grid state (page, search, filters, sort) */
  urlSync?:
    | boolean
    | {
        /** Enable URL sync (default: true when object provided) */
        enabled?: boolean
        /** URL parameter prefix to avoid collisions with other grids */
        prefix?: string
        /** Debounce delay for URL updates in ms (default: 150) */
        debounceMs?: number
      }

  // === Session Sync ===
  /**
   * Enable SessionStorage synchronization for grid state.
   * Use this for persisting state across page refreshes without URL parameters.
   * Requires gridId to be set for unique storage keys.
   */
  sessionSync?:
    | boolean
    | {
        /** Enable session sync (default: true when object provided) */
        enabled?: boolean
      }

  // === Highlights ===
  /** Meilisearch highlights — Outer key: row ID, inner key: field name, value: HTML with <mark> */
  highlights?: Record<string, Record<string, string>>

  // === Styling ===
  /** Additional class name */
  className?: string
  /** Row height */
  rowHeight?: number
  /** Striped rows */
  striped?: boolean
  /** Bordered cells */
  bordered?: boolean
  /** Function to compute CSS classes for each row based on row data */
  getRowClassName?: (row: T, index: number) => string

  // === Ref ===
  ref?: React.Ref<DataGridRef>
}

/**
 * DataGrid ref methods
 */
export interface DataGridRef {
  /** Reset to first page */
  resetPage: () => void
  /** Clear search */
  clearSearch: () => void
  /** Clear filters */
  clearFilters: () => void
  /** Clear selection */
  clearSelection: () => void
  /** Get current data (after filtering/sorting) */
  getData: () => unknown[]
  /** Reset column state (order, visibility, pinning) to defaults */
  resetColumns: () => void
  /** Get current column state */
  getColumnState: () => PersistedColumnState | null
}

// ============================================
// Column Pinning Types
// ============================================

/**
 * Column pinning state
 */
export interface ColumnPinningState {
  /** Columns pinned to the left */
  left: string[]
  /** Columns pinned to the right */
  right: string[]
}

/**
 * Complete column state for persistence
 */
export interface PersistedColumnState {
  /** Column order */
  order: string[]
  /** Hidden columns */
  hidden: string[]
  /** Column pinning */
  pinning: ColumnPinningState
  /** Column widths */
  widths?: Record<string, number>
}

// ============================================
// Internal State Types
// ============================================

/**
 * Internal grid state (for uncontrolled mode)
 */
export interface DataGridInternalState {
  search: string
  filters: DataGridFilterValues
  sort: DataGridSortState
  page: number
  pageSize: number
  selectedIds: Set<string | number>
}

/**
 * Grid state actions
 */
export type DataGridStateAction =
  | { type: 'SET_SEARCH'; payload: string }
  | { type: 'SET_FILTER'; payload: { id: string; value: string | boolean | undefined } }
  | { type: 'CLEAR_FILTERS' }
  | { type: 'SET_SORT'; payload: DataGridSortState }
  | { type: 'SET_PAGE'; payload: number }
  | { type: 'SET_PAGE_SIZE'; payload: number }
  | { type: 'TOGGLE_SELECTION'; payload: string | number }
  | { type: 'SET_SELECTION'; payload: (string | number)[] }
  | { type: 'CLEAR_SELECTION' }
  | { type: 'SELECT_ALL'; payload: (string | number)[] }

// ============================================
// UnifiedSearch Integration Types
// ============================================

/**
 * Grid search preset names
 */
export type GridSearchPresetName =
  | 'customer'
  | 'product'
  | 'productOnly'
  | 'contact'
  | 'supplier'
  | 'offer'
  | 'offerPosition'
  | 'contract'
  | 'sales'
  | 'notSold'
  | 'order'
  | 'sidebar'
  | 'campaignCustomers'
  | 'newCustomers'
  | 'department'
  | 'employee'
  | 'backlog'
  | 'backlogPosition'
  | 'vertreterlager'
  | 'workhour'

/**
 * Entity-to-column mapping configuration
 */
export interface EntityColumnMapping {
  /** Primary column to filter */
  primary: string
  /** Secondary column (e.g., for autocomplete display) */
  secondary?: string
}

/**
 * Result of entity detection on search submit
 */
export interface SearchSubmitResult {
  /** Type of action taken */
  type: 'entity-filter' | 'free-text' | 'no-action'
  /** Detected entity type (if type is 'entity-filter') */
  entityType?: SearchEntityType
  /** The ID that was detected (if type is 'entity-filter') */
  entityId?: string
  /** Confidence level (exact=no ambiguity, preferred=grid chose between matches, fallback=lower priority) */
  confidence?: 'exact' | 'preferred' | 'fallback'
  /** The input that was processed */
  input: string
}

/**
 * UnifiedSearch configuration for DataGrid
 */
export interface DataGridUnifiedSearchConfig {
  /** Preset defines which entities to search */
  preset: GridSearchPresetName
  /** Locked filters that cannot be removed */
  lockedFilters?: SearchFilter[]
  /** Custom entity-to-column mappings (override defaults) */
  customMappings?: Partial<Record<SearchEntityType, EntityColumnMapping>>
  /** Controlled filters from parent */
  filters?: SearchFilter[]
  /** Filter change callback */
  onFiltersChange?: (filters: SearchFilter[]) => void
  /** Callback when a result is selected (e.g., to scroll to row or filter grid) */
  onResultSelect?: (result: { id: string; entityType: SearchEntityType }) => void
  /**
   * Callback when search input is submitted (Enter key).
   * Used for intelligent entity detection → filter fallback.
   * If provided, the toolbar will call this instead of onSearchChange on Enter.
   */
  onSearchSubmit?: (input: string) => SearchSubmitResult
  /**
   * Last detection result (for UI feedback).
   * Shows what action was taken on the last search submit.
   */
  lastDetectionResult?: SearchSubmitResult | null
  /**
   * Whether entity detection is enabled.
   * When true, shows additional UI hints about detected entities.
   */
  entityDetectionEnabled?: boolean
  /** Placeholder text */
  placeholder?: string
  /** Show entity type indicators in search bar */
  showEntityIndicators?: boolean
  /** Use mock data (for Storybook) */
  useMockData?: boolean

  // === Contextual Search Configuration ===
  /**
   * Enable contextual search - search results are limited to values
   * that exist in the current filtered grid data.
   * Requires gridService with getDistinct method.
   */
  contextualSearch?: boolean
  /**
   * Grid service with getDistinct method for contextual search.
   * Required when contextualSearch is enabled.
   */
  gridService?: import('@/api/services/grid.service').GridService<unknown>
  /**
   * Context filters to pass to getDistinct endpoint.
   * These are the same filters that define the grid's data context
   * (e.g., { artikelNummer: productId } for product sales grid).
   */
  contextFilters?: Record<string, string | number | boolean | undefined>

  // === Direct Navigation ===
  /**
   * Enable direct navigation to product detail page when exact product ID is entered.
   * When true: Entering "2570238" (exact 7-char product ID) navigates to /info/product/2570238
   * When false (default): Filters the grid instead
   */
  enableDirectProductNavigation?: boolean

  // === Multi-Field Search ===
  /**
   * Multi-field search configuration.
   * When set, replaces the single search input with multiple labeled fields
   * (e.g., Artikelnr., Familie, Lieferant, PVA, Besteller).
   */
  multiFieldSearch?: DataGridMultiFieldSearchConfig
}

// ============================================
// Multi-Field Search Types
// ============================================

/**
 * Field configuration for DataGridMultiFieldSearch.
 * Each field represents one searchable dimension (e.g., Artikelnummer, Lieferant, PVA).
 */
export interface DataGridSearchField {
  /** Unique field identifier */
  id: string
  /** Short display label (e.g., "Art.-Nr.", "Lief.") */
  label: string
  /** Placeholder text for the input */
  placeholder: string
  /** Visual width hint */
  width?: 'narrow' | 'medium' | 'wide'
  /** Entity type for icon coloring and autocomplete */
  entityType?: SearchEntityType
  /** Entity types to search in autocomplete dropdown */
  searchEntities?: SearchEntityType[]
  /** Backend filter key (e.g., 'id', 'supplier', 'productResponsible') */
  filterKey?: string
  /** Whether this is the free-text (Meilisearch) field */
  isFreeText?: boolean
}

/**
 * Multi-field search configuration for DataGridUnifiedSearchConfig.
 */
export interface DataGridMultiFieldSearchConfig {
  /** Field definitions */
  fields: DataGridSearchField[]
}

/**
 * Filter sidebar configuration for DataGrid
 */
export interface DataGridFilterSidebarConfig {
  /** Filter definitions */
  filters: DataGridFilter[]
  /** Current filter values */
  values?: DataGridFilterValues
  /** Default filter values to restore on reset (instead of clearing all) */
  defaultValues?: DataGridFilterValues
  /** Filter change callback */
  onChange?: (values: DataGridFilterValues) => void
  /** Sidebar title */
  title?: string
  /** Custom content rendered at the top of the filter sidebar (before filters) */
  headerContent?: import('react').ReactNode
}
