/**
 * SmartGrid Preset Types
 *
 * Shared types for preset configurations and factory functions.
 */

import type { GridAdapterPreset } from '../../DataGrid/utils/gridAdapterPresets'
import type {
  DataGridColumn,
  DataGridFilter,
  DataGridRowBase,
  DataGridAction,
  GridSearchPresetName
} from '../../DataGrid/types'
import type { GridService } from '@/api/services/grid.service'

// ============================================
// Core Types
// ============================================

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyGridService = GridService<any>

/**
 * Context ID mapping configuration.
 * Maps component prop names to backend parameter names.
 */
export interface ContextIdMapping {
  /** Component prop name (e.g., 'customerId', 'departmentName') */
  prop: 'customerId' | 'supplierId' | 'productId' | 'campaignId' | 'employeeId' | 'departmentName'
  /** Backend parameter name (e.g., 'adrNr', 'id', 'department') */
  backendKey: string
}

/**
 * UI configuration for a preset.
 */
export interface PresetUIConfig {
  /** Search placeholder text */
  searchPlaceholder: string
  /** Filter drawer title */
  filterTitle: string
  /** UnifiedSearch preset (for entity detection) */
  searchPreset: GridSearchPresetName
}

/**
 * Sales statistics integration configuration.
 */
export interface SalesStatisticsConfig {
  /** Backend parameter name for static context (e.g., 'Id', 'ArtikelNummer', 'SupplierId') */
  staticContextParam: string
  /** Whether to show customer count (default: true, set false for Customer detail) */
  showCustomerCount?: boolean
}

/**
 * Full preset configuration for SmartGrid.
 */
export interface SmartGridPresetConfig<T extends DataGridRowBase = DataGridRowBase> {
  /** Description for documentation */
  description: string

  /** Grid adapter preset name (for data fetching config) */
  adapterPreset: GridAdapterPreset

  /** Grid service method to call */
  serviceFn: AnyGridService

  /** Factory function to create columns */
  createColumns: (options: {
    hideContextColumns?: boolean
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    actions?: DataGridAction<any>[]
    /** Permission-based column options */
    canSeeOriginPrice?: boolean
    /** Include income columns for suppliers (Jahresumsatz, Jahresvolumen) */
    canSeeIncomes?: boolean
    /** Whether restricted mode (Kundenmodus) is active - hides sensitive columns */
    isRestrictedMode?: boolean
    /** Callback when a revenue/quantity cell is clicked (articleId, year) */
    onRevenueCellClick?: (articleId: string, year: number) => void
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  }) => DataGridColumn<any>[]

  /** Filter definitions (or factory if dynamic, can accept custom options like canShowVKGroups) */
  filters?:
    | DataGridFilter[]
    | ((options: {
        hideContextFilters?: boolean
        canShowVKGroups?: boolean
        [key: string]: unknown
      }) => DataGridFilter[])

  /** Context ID mapping: prop name → backend param name */
  contextIdMapping?: ContextIdMapping

  /** UI Configuration */
  ui: PresetUIConfig

  /** Default initial sort */
  initialSort: {
    column: string
    direction: 'asc' | 'desc'
  }

  /** Initial page size */
  initialPageSize?: number

  /** Sales Statistics Integration */
  salesStatistics?: SalesStatisticsConfig

  /** Row type for type inference */
  _rowType?: T
}

// ============================================
// Factory Option Types
// ============================================

/**
 * Options for createSalesPreset factory.
 */
export interface SalesPresetOptions {
  /** Context type determining the preset behavior */
  context: 'customer' | 'product' | 'supplier' | 'fullPage'
  /** Context ID mapping (not needed for fullPage) */
  contextIdMapping?: ContextIdMapping
  /** Sales statistics configuration */
  salesStatistics?: SalesStatisticsConfig
  /** Which context columns to hide */
  hideColumnType?: 'customer' | 'product' | 'none'
}

/**
 * Options for createNotSoldPreset factory.
 */
export interface NotSoldPresetOptions {
  /** Context type determining the preset behavior */
  context: 'customer' | 'product' | 'fullPage'
  /** Context ID mapping (not needed for fullPage) */
  contextIdMapping?: ContextIdMapping
  /** Which context columns to hide */
  hideColumnType?: 'customer' | 'product' | 'none'
}

/**
 * Options for createTopProductsPreset factory.
 */
export interface TopProductsPresetOptions {
  /** Context type (customer or supplier) */
  context: 'customer' | 'supplier'
  /** Context ID mapping */
  contextIdMapping: ContextIdMapping
}
