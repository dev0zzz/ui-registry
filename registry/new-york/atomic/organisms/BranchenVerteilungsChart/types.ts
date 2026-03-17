import type { BrancheStatisticDto } from '@/api/dtos/brancheStatisticDto'

export interface BranchenVerteilungsChartProps {
  /** Branche statistics data */
  data?: BrancheStatisticDto[] | null
  /** Loading state */
  loading?: boolean
  /** Additional class name */
  className?: string
}

/** Internal chart data with computed percentages */
export interface ChartDataItem {
  /** Display name for the branch */
  name: string
  /** Number of customers */
  customerCount: number
  /** Percentage of total customers */
  customerPercent: number
  /** Total quantity sold */
  totalQuantity: number
  /** Total income */
  totalIncome: number
  /** Whether this is the "nicht zugewiesen" category */
  isUnassigned: boolean
}
