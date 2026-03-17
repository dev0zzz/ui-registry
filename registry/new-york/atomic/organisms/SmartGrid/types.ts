/**
 * SmartGrid Types
 *
 * Provides type-safe props for each preset, ensuring correct context IDs are passed.
 */

import type * as React from 'react'
import type { ReactNode } from 'react'
import type { DataGridRowBase } from '../DataGrid/types'

// Note: We use a loose type for actions to support contravariance with specific row types.
// Consumers can define `actions: DataGridAction<MySpecificRow>[]` and pass it to SmartGrid.
// The `DataGridAction<any>` type here accepts any row type that extends DataGridRowBase.
 
type SmartGridActions = Array<{
  icon: import('lucide-react').LucideIcon
  label: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onClick: (row: any) => void
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  hidden?: (row: any) => boolean
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  disabled?: (row: any) => boolean
  variant?: 'default' | 'destructive'
}>

// ============================================
// Entity Header (for detail tabs - replaces Hero Section)
// ============================================

/**
 * Configuration for the entity header that appears above the grid.
 * Used in detail tabs (Verkäufe, Varianten, Sets, Nicht Verkauft) to show
 * entity info inline with the grid, allowing the Hero Section to be hidden.
 *
 * @example
 * ```tsx
 * <SmartGrid
 *   preset="productSales"
 *   productId={productId}
 *   entityHeader={{
 *     image: product.imgUrl,
 *     title: product.name,
 *     articleNumber: product.id,
 *     badges: <ProductStatusBadges {...statusProps} />,
 *     actions: <ArticleHistoryModal />,
 *   }}
 * />
 * ```
 */
export interface SmartGridEntityHeader {
  /** Entity image URL (product image, customer avatar, etc.) */
  image?: string
  /** Alt text for the image */
  imageAlt?: string
  /** Entity type for automatic icon resolution (uses EntityIcon) */
  entityType?: import('@/types/entities').SearchEntityType
  /** Primary title (product name, customer name, etc.) */
  title: string
  /** Secondary line (Zusatz-Bezeichnung, etc.) */
  subtitle?: string
  /** Article number or ID for display */
  articleNumber?: string
  /** Status badges (Active, Stock, etc.) */
  badges?: ReactNode
  /** Action buttons (History, Notes, Menu, etc.) */
  actions?: ReactNode
}

// ============================================
// Filter Options Loader (for dynamic filter options)
// ============================================

export interface SmartGridFilterOption {
  value: string
  label: string
  description?: string
}

/**
 * Grouped filter options (for multiselect with collapsible sections)
 */
export interface SmartGridFilterOptionGroup {
  /** Group label (e.g., "2026") */
  label: string
  /** Options in this group */
  options: SmartGridFilterOption[]
  /** Expanded by default? */
  defaultExpanded?: boolean
}

/**
 * Configuration for dynamically loaded filter options.
 * The consumer calls the hook and passes the results to SmartGrid.
 *
 * @example
 * // Flat options
 * const { departments, isLoading } = useDepartments()
 * <SmartGrid
 *   preset="employees"
 *   filterOptionsLoader={[
 *     { filterId: 'department', options: departments?.map(d => ({ value: d.value, label: d.value })), isLoading }
 *   ]}
 * />
 *
 * @example
 * // Grouped options (e.g., catalogs by year)
 * const { groups, isLoading } = usePrintMediaFilterOptions()
 * <SmartGrid
 *   preset="sales"
 *   filterOptionsLoader={[
 *     { filterId: 'printMediaIds', groups, isLoading }
 *   ]}
 * />
 */
export interface SmartGridFilterOptionsLoader {
  /** Filter ID to populate with options */
  filterId: string
  /** Loaded options - flat list (undefined while loading) */
  options?: SmartGridFilterOption[] | undefined
  /** Loaded options - grouped (alternative to flat options) */
  groups?: SmartGridFilterOptionGroup[] | undefined
  /** Whether options are still loading */
  isLoading?: boolean
}

// ============================================
// Imperative Handle (ref methods)
// ============================================

/**
 * Imperative handle for SmartGrid ref.
 * Allows parent components to trigger actions on the grid.
 */
export interface SmartGridRef {
  /** Trigger a data refetch (useful after mutations) */
  refetch: () => void
}

// ============================================
// Conditional Fetch Configuration
// ============================================

/**
 * Configuration for conditional data display.
 * When `canFetch` returns false, SmartGrid shows empty data with a custom message.
 *
 * @example
 * conditionalFetch={{
 *   canFetch: (filters) => !!(filters.customerId || filters.productId || filters.fetchAllData),
 *   emptyMessage: 'Bitte wählen Sie eine ADM/IDM oder geben Sie eine Artikel-Nr. ein.'
 * }}
 */
export interface SmartGridConditionalFetch {
  /**
   * Function that determines if data should be displayed.
   * Receives current filter values, returns boolean.
   * @example
   * canFetch: (filters) => !!(filters.customerId || filters.productId || filters.fetchAllData)
   */
  canFetch: (filterValues: Record<string, unknown>) => boolean
  /**
   * Message to show when canFetch returns false.
   * @example
   * emptyMessage: 'Bitte wählen Sie eine ADM/IDM oder geben Sie eine Artikel-Nr. ein.'
   */
  emptyMessage: string
}

// ============================================
// Column Options (permission-based columns)
// ============================================

export interface SmartGridColumnOptions {
  /** Include cost price columns (requires OriginPrice permission) */
  canSeeOriginPrice?: boolean
  /** Include income columns for suppliers (Jahresumsatz, Jahresvolumen) */
  canSeeIncomes?: boolean
  /** Whether restricted mode (Kundenmodus) is active - hides sensitive financial columns */
  isRestrictedMode?: boolean
  /** Callback when a revenue/quantity cell is clicked (articleId, year) */
  onRevenueCellClick?: (articleId: string, year: number) => void
}

// ============================================
// Client Data Mode (for pre-loaded data)
// ============================================

/**
 * Client data mode configuration.
 * When provided, SmartGrid uses this data instead of fetching from the API.
 * Useful for grids that receive data from a parent component.
 */
export interface SmartGridClientData<T = DataGridRowBase> {
  /** Data array to display */
  data: T[]
  /** Loading state (default: false) */
  isLoading?: boolean
}

// ============================================
// Base Props (shared across all presets)
// ============================================

export type SmartGridViewMode = 'table' | 'gallery'

export interface SmartGridBaseProps {
  /** Optional className for the container */
  className?: string
  /**
   * Entity header to display above the grid toolbar.
   * Shows compact entity info (image, name, badges, actions) inline with the grid.
   * Used in detail tabs to replace the Hero Section and gain vertical space.
   */
  entityHeader?: SmartGridEntityHeader
  /** Row click handler */
  onRowClick?: (row: DataGridRowBase) => void
  /** Initial filter values (merged with preset defaults) */
  initialFilters?: Record<string, unknown>
  /** Initial sort state (overrides preset default) */
  initialSort?: { column: string; direction: 'asc' | 'desc' }
  /** Enable URL sync for filters/pagination/sorting */
  urlSync?: boolean
  /**
   * Enable SessionStorage sync for filters/pagination/sorting.
   * State persists across page refreshes within the browser session.
   * Requires gridId to be set (or uses auto-generated ID based on preset).
   * Default: true (enabled for all grids)
   */
  sessionSync?: boolean
  /** Unique grid ID for column state persistence and session sync */
  gridId?: string
  /** Persist column visibility/order to localStorage */
  persistColumnState?: boolean
  /** Custom row ID function for composite keys (default: row.id) */
  getRowId?: (row: DataGridRowBase, index: number) => string | number
  /** Custom empty message when no data */
  emptyMessage?: string
  /** Additional toolbar content at the start (left side) */
  toolbarStartContent?: React.ReactNode
  /** Additional toolbar content (appended to toolbar) */
  toolbarEndContent?: React.ReactNode
  /** Enable/disable column sorting (default: true) */
  sortable?: boolean
  /** Enable/disable column reordering via drag & drop (default: true) */
  columnReorder?: boolean
  /** Row height in pixels (default: 20) */
  rowHeight?: number
  /** Column options (permission-based columns, etc.) */
  columnOptions?: SmartGridColumnOptions
  /**
   * Dynamic filter options loaders.
   * Use when filter dropdown options need to be fetched at runtime.
   * @example
   * filterOptionsLoader={[
   *   { filterId: 'department', useOptions: () => useDepartments() }
   * ]}
   */
  filterOptionsLoader?: SmartGridFilterOptionsLoader[]
  /**
   * Filter IDs to hide from the filter sidebar.
   * Use when a filter is controlled by context (e.g., department filter on department detail page).
   * @example
   * hiddenFilters={departmentName ? ['department'] : []}
   */
  hiddenFilters?: string[]
  /**
   * Custom content rendered at the top of the filter sidebar.
   * Use for toggles or settings that affect filter behavior but aren't filters themselves.
   * @example
   * filterSidebarHeaderContent={<Checkbox ... />}
   */
  filterSidebarHeaderContent?: React.ReactNode
  /**
   * Conditional fetch configuration.
   * When set, data is only displayed if canFetch(filterValues) returns true.
   * Otherwise, shows emptyMessage and empty data.
   * @example
   * conditionalFetch={{
   *   canFetch: (f) => !!(f.customerId || f.productId || f.fetchAllData),
   *   emptyMessage: 'Bitte wählen Sie einen Filter.'
   * }}
   */
  conditionalFetch?: SmartGridConditionalFetch
  /**
   * Custom options passed to the preset's filter factory function.
   * Use for permission-based filter options like VK groups toggle.
   * @example
   * filterOptions={{ canShowVKGroups: haveAccess('SalesGroup', ...) }}
   */
  filterOptions?: Record<string, unknown>
  /**
   * Enable/disable pagination (default: true).
   * Set to false for grids that should show all rows without pagination.
   * @example
   * paginated={false}
   */
  paginated?: boolean
  /**
   * Footer content rendered below the grid.
   * Useful for displaying totals or summaries.
   * @example
   * footerContent={<div className="p-4">Total: {total}</div>}
   */
  footerContent?: React.ReactNode
  /**
   * Custom summary content rendered between toolbar and table (same position as SalesStatisticsBar).
   * When provided, takes precedence over auto-generated salesStatistics bar.
   * Use InfoCards with size="inline" for consistent styling.
   * @example
   * summaryContent={<div className="hidden lg:flex items-stretch border-b bg-muted/30">...</div>}
   */
  summaryContent?: React.ReactNode
  /**
   * Client data mode: Pass data directly instead of fetching.
   * When set, SmartGrid skips API fetching and uses this data.
   * @example
   * clientData={{ data: positions, isLoading: false }}
   */
  clientData?: SmartGridClientData
  /**
   * Custom columns to prepend before the preset columns.
   * Useful for adding selection checkboxes or other context-specific columns.
   * @example
   * prependColumns={editMode ? [checkboxColumn] : []}
   */
  prependColumns?: import('../DataGrid/types').DataGridColumn<DataGridRowBase>[]
  /**
   * Enable client-side sorting mode.
   * When true, all data is loaded at once and sorting/pagination is performed client-side.
   * This is useful when the backend doesn't support sorting for certain columns.
   * Analogous to AG Grid's `rowModelType: 'clientSide'`.
   * @default false
   */
  clientSideSort?: boolean
  /**
   * Function to compute CSS classes for each row based on row data.
   * Use for conditional row styling (e.g., highlighting flagged items).
   * @example
   * getRowClassName={(row) => row.flagReason === 1 ? 'bg-success/20' : ''}
   */
  getRowClassName?: (row: DataGridRowBase, index: number) => string
  /**
   * Function to post-process data after fetching.
   * Use for client-side sorting, filtering, or transformation.
   * The function receives the fetched data and should return the processed data.
   * @example
   * postProcessData={(data) => sortByFlagReason(data)}
   */
  postProcessData?: <T extends DataGridRowBase>(data: T[]) => T[]
  /**
   * Callback when active filter values or search text change.
   * Use to sync external summary/stats components with the grid's current filter state.
   * @example
   * onActiveFiltersChange={({ filters, searchValue }) => setSummaryFilters(filters)}
   */
  onActiveFiltersChange?: (state: { filters: Record<string, unknown>; searchValue: string }) => void

  // === Gallery View ===
  /**
   * Enable gallery view toggle (shows Table/Gallery toggle buttons in toolbar).
   * When enabled, galleryCardRenderer must also be provided.
   * @default false
   */
  galleryEnabled?: boolean
  /**
   * Card renderer for gallery view.
   * Receives each row and should return a card component (e.g., ArticleGalleryCard).
   * @example
   * galleryCardRenderer={(row) => <ArticleGalleryCard productId={row.id} ... />}
   */
  galleryCardRenderer?: (row: DataGridRowBase) => React.ReactNode
  /**
   * Initial view mode when gallery is enabled.
   * @default 'table'
   */
  initialViewMode?: SmartGridViewMode
}

// ============================================
// Context ID Props (for detail tabs)
// ============================================

export interface CustomerContextProps {
  /** Customer ID (mapped to adrNr or id depending on preset) */
  customerId: string
}

export interface SupplierContextProps {
  /** Supplier ID */
  supplierId: string
}

export interface ProductContextProps {
  /** Product ID (Artikelnummer) */
  productId: string
}

export interface CampaignContextProps {
  /** Campaign ID */
  campaignId: string
  /** Date range from campaign */
  dateFrom?: string
  dateTo?: string
}

export interface EmployeeContextProps {
  /** Employee ID */
  employeeId: string
}

export interface DepartmentContextProps {
  /** Department name for filtering (Backend expects NAME, not ID) */
  departmentName?: string
}

// ============================================
// Preset-Specific Props
// ============================================

// Customer Detail Tabs
export interface CustomerOffersPresetProps extends SmartGridBaseProps, CustomerContextProps {
  preset: 'customerOffers'
  /** Custom actions for each row */
  actions?: SmartGridActions
}

export interface CustomerContractsPresetProps extends SmartGridBaseProps, CustomerContextProps {
  preset: 'customerContracts'
  actions?: SmartGridActions
}

export interface CustomerSalesPresetProps extends SmartGridBaseProps, CustomerContextProps {
  preset: 'customerSales'
  actions?: SmartGridActions
}

export interface CustomerNotSoldPresetProps extends SmartGridBaseProps, CustomerContextProps {
  preset: 'customerNotSold'
  actions?: SmartGridActions
}

export interface CustomerTopProductsPresetProps extends SmartGridBaseProps, CustomerContextProps {
  preset: 'customerTopProducts'
  actions?: SmartGridActions
}

// Product Detail Tabs
export interface ProductVariantsPresetProps extends SmartGridBaseProps, ProductContextProps {
  preset: 'productVariants'
  actions?: SmartGridActions
}

export interface ProductSetsPresetProps extends SmartGridBaseProps, ProductContextProps {
  preset: 'productSets'
  actions?: SmartGridActions
}

export interface ProductSalesPresetProps extends SmartGridBaseProps, ProductContextProps {
  preset: 'productSales'
  actions?: SmartGridActions
}

export interface ProductNotSoldPresetProps extends SmartGridBaseProps, ProductContextProps {
  preset: 'productNotSold'
  actions?: SmartGridActions
}

// Supplier Detail Tabs
export interface SupplierSalesPresetProps extends SmartGridBaseProps, SupplierContextProps {
  preset: 'supplierSales'
  actions?: SmartGridActions
}

export interface SupplierTopProductsPresetProps extends SmartGridBaseProps, SupplierContextProps {
  preset: 'supplierTopProducts'
  actions?: SmartGridActions
}

// Info Page Grids (no context ID required)
export interface ProductsPresetProps extends SmartGridBaseProps {
  preset: 'products'
  actions?: SmartGridActions
}

export interface CustomersPresetProps extends SmartGridBaseProps {
  preset: 'customers'
  actions?: SmartGridActions
}

export interface SuppliersPresetProps extends SmartGridBaseProps {
  preset: 'suppliers'
  actions?: SmartGridActions
}

export interface ContactsPresetProps extends SmartGridBaseProps {
  preset: 'contacts'
  actions?: SmartGridActions
}

// Sales/Offers/Contracts (full page grids)
export interface OffersPresetProps extends SmartGridBaseProps {
  preset: 'offers'
  actions?: SmartGridActions
}

export interface ContractsPresetProps extends SmartGridBaseProps {
  preset: 'contracts'
  actions?: SmartGridActions
}

export interface SalesPresetProps extends SmartGridBaseProps {
  preset: 'sales'
  actions?: SmartGridActions
}

export interface OrdersPresetProps extends SmartGridBaseProps {
  preset: 'orders'
  actions?: SmartGridActions
}

export interface DepartmentsPresetProps extends SmartGridBaseProps {
  preset: 'departments'
  actions?: SmartGridActions
}

export interface NotSoldPresetProps extends SmartGridBaseProps {
  preset: 'notSold'
  actions?: SmartGridActions
}

export interface BacklogsPresetProps extends SmartGridBaseProps {
  preset: 'backlogs'
  actions?: SmartGridActions
}

export interface BacklogPositionsPresetProps extends SmartGridBaseProps {
  preset: 'backlogPositions'
  actions?: SmartGridActions
}

export interface VertreterlagerPresetProps extends SmartGridBaseProps {
  preset: 'vertreterlager'
  actions?: SmartGridActions
}

// Employees (supports optional department context)
export interface EmployeesPresetProps extends SmartGridBaseProps, Partial<DepartmentContextProps> {
  preset: 'employees'
  actions?: SmartGridActions
  /** Initial search text from URL params */
  initialSearchText?: string | null
}

export interface EmployeePresencesPresetProps extends SmartGridBaseProps, Partial<DepartmentContextProps> {
  preset: 'employeePresences'
  actions?: SmartGridActions
}

// Employee Documents (Detail Tab)
export interface EmployeeDocumentsPresetProps extends SmartGridBaseProps, EmployeeContextProps {
  preset: 'employeeDocuments'
  actions?: SmartGridActions
}

// Employee History (Detail Tab)
export interface EmployeeHistoryPresetProps extends SmartGridBaseProps, EmployeeContextProps {
  preset: 'employeeHistory'
  actions?: SmartGridActions
}

// Employee Change History (Full Page)
export interface EmployeeChangeHistoryPresetProps extends SmartGridBaseProps {
  preset: 'employeeChangeHistory'
  actions?: SmartGridActions
  /** Initial search text from URL params */
  initialSearchText?: string | null
  /** Optional filter by specific employee ID */
  employeeId?: string
}

// Supplier Detail Tabs (additional)
export interface SupplierOrdersPresetProps extends SmartGridBaseProps, SupplierContextProps {
  preset: 'supplierOrders'
  actions?: SmartGridActions
}

export interface SupplierProductsPresetProps extends SmartGridBaseProps, SupplierContextProps {
  preset: 'supplierProducts'
  actions?: SmartGridActions
}

export interface SupplierOfferPositionsPresetProps extends SmartGridBaseProps, SupplierContextProps {
  preset: 'supplierOfferPositions'
  actions?: SmartGridActions
}

// Customer Detail Tabs (additional)
export interface CustomerPurchasedProductsPresetProps extends SmartGridBaseProps, CustomerContextProps {
  preset: 'customerPurchasedProducts'
  actions?: SmartGridActions
}

export interface CustomerArticleRevenuePresetProps extends SmartGridBaseProps, CustomerContextProps {
  preset: 'customerArticleRevenue'
  actions?: SmartGridActions
}

export interface CustomerPricesPresetProps extends SmartGridBaseProps, CustomerContextProps {
  preset: 'customerPrices'
  actions?: SmartGridActions
}

export interface CustomerDiscountsPresetProps extends SmartGridBaseProps, CustomerContextProps {
  preset: 'customerDiscounts'
  actions?: SmartGridActions
}

// Position Grids (full page)
export interface OfferPositionsPresetProps extends SmartGridBaseProps {
  preset: 'offerPositions'
  actions?: SmartGridActions
  /** Initial search text from URL params */
  initialSearchText?: string | null
}

export interface ContractPositionsPresetProps extends SmartGridBaseProps {
  preset: 'contractPositions'
  actions?: SmartGridActions
  /** Initial search text from URL params */
  initialSearchText?: string | null
}

// Order Positions (client-data mode, used in order detail)
export interface OrderPositionsPresetProps extends SmartGridBaseProps {
  preset: 'orderPositions'
  actions?: SmartGridActions
}

// Offer Detail Positions (client-data mode, used in offer/contract detail tabs)
export interface OfferDetailPositionsPresetProps extends SmartGridBaseProps {
  preset: 'offerDetailPositions'
  actions?: SmartGridActions
}

// Workhour Grids
export interface WorkhourTrackingPresetProps extends SmartGridBaseProps {
  preset: 'workhourTracking'
  actions?: SmartGridActions
}

export interface AbsencesPresetProps extends SmartGridBaseProps {
  preset: 'absences'
  actions?: SmartGridActions
}

export interface TimeTypesPresetProps extends SmartGridBaseProps {
  preset: 'timeTypes'
  actions?: SmartGridActions
}

export interface NonWorkingDaysPresetProps extends SmartGridBaseProps {
  preset: 'nonWorkingDays'
  actions?: SmartGridActions
}

export interface DailyWorkSummaryPresetProps extends SmartGridBaseProps {
  preset: 'dailyWorkSummary'
  actions?: SmartGridActions
}

export interface EmployeeContractsPresetProps extends SmartGridBaseProps {
  preset: 'employeeContracts'
  actions?: SmartGridActions
}

export interface MonthlyWorkSummaryPresetProps extends SmartGridBaseProps {
  preset: 'monthlyWorkSummary'
  actions?: SmartGridActions
}

export interface DailyWorkSummaryMatrixPresetProps extends SmartGridBaseProps {
  preset: 'dailyWorkSummaryMatrix'
  actions?: SmartGridActions
}

// ============================================
// Union Type for All Presets
// ============================================

export type SmartGridProps =
  // Customer Detail Tabs
  | CustomerOffersPresetProps
  | CustomerContractsPresetProps
  | CustomerSalesPresetProps
  | CustomerNotSoldPresetProps
  | CustomerTopProductsPresetProps
  | CustomerPurchasedProductsPresetProps
  | CustomerArticleRevenuePresetProps
  | CustomerPricesPresetProps
  | CustomerDiscountsPresetProps
  // Product Detail Tabs
  | ProductVariantsPresetProps
  | ProductSetsPresetProps
  | ProductSalesPresetProps
  | ProductNotSoldPresetProps
  // Supplier Detail Tabs
  | SupplierSalesPresetProps
  | SupplierTopProductsPresetProps
  | SupplierOrdersPresetProps
  | SupplierProductsPresetProps
  | SupplierOfferPositionsPresetProps
  // Info Page Grids
  | ProductsPresetProps
  | CustomersPresetProps
  | SuppliersPresetProps
  | ContactsPresetProps
  // Full Page Grids
  | OffersPresetProps
  | ContractsPresetProps
  | SalesPresetProps
  | OrdersPresetProps
  | DepartmentsPresetProps
  | NotSoldPresetProps
  | BacklogsPresetProps
  | BacklogPositionsPresetProps
  | VertreterlagerPresetProps
  // Position Grids
  | OfferPositionsPresetProps
  | ContractPositionsPresetProps
  | OrderPositionsPresetProps
  | OfferDetailPositionsPresetProps
  // Employee Grids
  | EmployeesPresetProps
  | EmployeePresencesPresetProps
  | EmployeeDocumentsPresetProps
  | EmployeeHistoryPresetProps
  | EmployeeChangeHistoryPresetProps
  // Workhour Grids
  | WorkhourTrackingPresetProps
  | AbsencesPresetProps
  | TimeTypesPresetProps
  | NonWorkingDaysPresetProps
  | DailyWorkSummaryPresetProps
  | EmployeeContractsPresetProps
  | MonthlyWorkSummaryPresetProps
  | DailyWorkSummaryMatrixPresetProps

// ============================================
// Preset Names
// ============================================

export type SmartGridPresetName = SmartGridProps['preset']

/**
 * SmartGrid props with optional ref (React 19 pattern).
 * Use this type when defining the component signature.
 */
export type SmartGridPropsWithRef = SmartGridProps & {
  /** Ref for imperative handle (refetch, etc.) */
  ref?: React.Ref<SmartGridRef>
}

// ============================================
// Helper Type Guards
// ============================================

export function hasCustomerId(props: SmartGridProps): props is SmartGridProps & CustomerContextProps {
  return 'customerId' in props
}

export function hasSupplierId(props: SmartGridProps): props is SmartGridProps & SupplierContextProps {
  return 'supplierId' in props
}

export function hasProductId(props: SmartGridProps): props is SmartGridProps & ProductContextProps {
  return 'productId' in props
}

export function hasDepartmentName(props: SmartGridProps): props is SmartGridProps & DepartmentContextProps {
  return 'departmentName' in props && props.departmentName !== undefined
}

export function hasEmployeeId(props: SmartGridProps): props is SmartGridProps & EmployeeContextProps {
  return 'employeeId' in props
}
