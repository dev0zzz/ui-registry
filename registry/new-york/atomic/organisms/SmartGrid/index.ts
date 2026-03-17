// Main component
export { SmartGrid } from './SmartGrid'

// Components (for custom layouts)
// Note: Using alias to avoid conflict with type of same name
export { SmartGridEntityHeader as SmartGridEntityHeaderComponent } from './components'

// Types
export type {
  SmartGridProps,
  SmartGridPresetName,
  SmartGridBaseProps,
  SmartGridColumnOptions,
  // Ref type for imperative handle
  SmartGridRef,
  // Entity header for detail tabs
  SmartGridEntityHeader,
  // Filter options loader
  SmartGridFilterOption,
  SmartGridFilterOptionsLoader,
  // Conditional fetch configuration
  SmartGridConditionalFetch,
  // Client data mode
  SmartGridClientData,
  // Gallery view mode
  SmartGridViewMode,
  // Context props
  CustomerContextProps,
  SupplierContextProps,
  ProductContextProps,
  DepartmentContextProps,
  // Preset-specific props
  CustomerOffersPresetProps,
  CustomerContractsPresetProps,
  CustomerSalesPresetProps,
  CustomerNotSoldPresetProps,
  CustomerTopProductsPresetProps,
  ProductVariantsPresetProps,
  ProductSetsPresetProps,
  ProductSalesPresetProps,
  ProductNotSoldPresetProps,
  SupplierSalesPresetProps,
  SupplierTopProductsPresetProps,
  ProductsPresetProps,
  CustomersPresetProps,
  SuppliersPresetProps,
  ContactsPresetProps,
  OffersPresetProps,
  ContractsPresetProps,
  SalesPresetProps,
  OrdersPresetProps,
  DepartmentsPresetProps,
  NotSoldPresetProps,
  SupplierOrdersPresetProps,
  SupplierProductsPresetProps,
  // Position presets
  OrderPositionsPresetProps,
  // Employee presets
  EmployeesPresetProps,
  EmployeePresencesPresetProps
} from './types'

// Type guards
export { hasCustomerId, hasSupplierId, hasProductId, hasDepartmentName } from './types'

// Preset configuration (for advanced usage)
export { SMART_GRID_PRESETS, getSmartGridPreset, getPresetFilters } from './presets'
export type { SmartGridPresetConfig, ContextIdMapping, PresetUIConfig, SalesStatisticsConfig } from './presets/types'
