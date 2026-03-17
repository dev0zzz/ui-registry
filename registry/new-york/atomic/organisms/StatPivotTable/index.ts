// Main component
export { StatPivotTable } from './StatPivotTable'

// Chart components
export {
  StatChartsModal,
  KpiChart,
  type StatChartsModalProps,
  type KpiChartProps,
  type KpiChartDataPoint,
  type KpiChartSummary
} from './components'

// Types
export type {
  StatPivotTableProps,
  KpiColumnDef,
  YearlyStatBase,
  MonthlyStatBase,
  MonthInfo,
  YearlyProductSellStatistic,
  YearlySupplierSellStatisticDto
} from './types'

// Mock data for Storybook
export {
  mockProductStatistics,
  mockSupplierStatistics,
  mockCustomerStatistics,
  mockEmptyStatistics,
  mockPartialStatistics
} from './mocks'

// KPI configurations
export { productKpiColumns } from './config/productKpis'
export { supplierKpiColumns } from './config/supplierKpis'
export { customerKpiColumns } from './config/customerKpis'

// Hooks (for advanced usage)
export { useMonthOrdering, type UseMonthOrderingReturn } from './hooks/useMonthOrdering'
export { useStatData, type UseStatDataReturn } from './hooks/useStatData'
