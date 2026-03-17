/**
 * Shared Statistics Types
 *
 * These types are used by both molecules (StatKpiCells, StatMonthCells)
 * and organisms (StatPivotTable). Placed here to avoid circular dependencies
 * where molecules would need to import from organisms.
 */

// ============================================
// Month Types
// ============================================

/** Month information for display */
export interface MonthInfo {
  key: string // '01' - '12'
  value: string // 'Jan' - 'Dez'
}

// ============================================
// Base Statistics Types
// ============================================

/** Base interface for yearly statistics */
export interface YearlyStatBase {
  year: string
  monthlyStatistics: MonthlyStatBase[]
}

/** Base interface for monthly statistics */
export interface MonthlyStatBase {
  year: string
  month: string
  quantity: number
  consumption?: number
}

// ============================================
// KPI Column Types
// ============================================

/** KPI Column Definition for configuring table columns */
export interface KpiColumnDef<T> {
  /** Unique identifier */
  id: string
  /** Column header text (short) */
  header: string
  /** Tooltip for header */
  headerTitle?: string
  /** Field from data to display */
  field: keyof T
  /** Number format type */
  format?: 'number' | 'currency' | 'percent' | 'integer'
  /** Background color for the column */
  color?: 'default' | 'success' | 'warning' | 'secondary' | 'primary'
  /** Permission required to see this column */
  permission?: string
  /** Whether this column contains restricted data (hidden in Kundenmodus) */
  restricted?: boolean
  /** Description for info popover */
  description: string
  /** Whether to show this KPI as a chart (default: true). Set to false for derived/average values. */
  chartable?: boolean
}
