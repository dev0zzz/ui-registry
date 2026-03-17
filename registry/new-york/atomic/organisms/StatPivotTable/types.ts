/**
 * StatPivotTable Type Definitions
 *
 * Type definitions for the StatPivotTable organism.
 * Core types (MonthInfo, MonthlyStatBase, YearlyStatBase, KpiColumnDef) are defined
 * in @/types/stats and re-exported here for backward compatibility.
 *
 * Mock data for testing/stories is in ./mocks.ts
 */

// ============================================
// Re-export DTOs for convenience
// ============================================

export type { YearlyProductSellStatistic } from '@/api/dtos/yearyProductSellStatistic'
export type { MonthlyProductSellStatistic } from '@/api/dtos/monthlyProductSellStatistic'
export type { BrancheStatisticDto } from '@/api/dtos/brancheStatisticDto'

export type {
  YearlySupplierSellStatisticDto,
  MonthlySupplierSellStatisticDto
} from '@/api/dtos/YearlySupplierSellStati'

// ============================================
// Import & Re-export Core Types from shared location
// (Allows molecules to import without circular dependency)
// ============================================

import type { MonthInfo, MonthlyStatBase, YearlyStatBase, KpiColumnDef } from '@/types/stats'

import type { BrancheStatisticDto } from '@/api/dtos/brancheStatisticDto'

export type { MonthInfo, MonthlyStatBase, YearlyStatBase, KpiColumnDef }

/** Props for the StatPivotTable organism */
export interface StatPivotTableProps<T extends YearlyStatBase> {
  /** Yearly statistics data */
  data?: T[]
  /** KPI column configuration */
  kpiColumns: KpiColumnDef<T>[]
  /** Entity type for link generation (used by default getLinkHref) */
  entityType: 'product' | 'supplier' | 'customer'
  /** Entity ID for link generation (used by default getLinkHref) */
  entityId: string
  /** Creation date of the entity (hides data before this) */
  creationDate?: string
  /** Customer ID for product-customer specific links (used by default getLinkHref) */
  customerId?: string
  /** Show the family toggle switch */
  showFamilyToggle?: boolean
  /** Current family toggle state */
  useFamily?: boolean
  /** Callback when family toggle changes */
  onUseFamilyChange?: (value: boolean) => void
  /** Show the variant toggle switch (only for products with variations) */
  showVariantToggle?: boolean
  /** Current variant toggle state */
  useVariant?: boolean
  /** Callback when variant toggle changes */
  onUseVariantChange?: (value: boolean) => void
  /** Permission flags */
  permissions?: {
    canSeeConsumptions?: boolean
  }
  /** Whether restricted mode (Kundenmodus) is active - hides restricted KPI columns */
  isRestrictedMode?: boolean
  /**
   * Custom link generator function for month cell links.
   * If not provided, uses default implementation based on entityType/entityId/customerId.
   * This allows pages to control the link generation logic.
   */
  getLinkHref?: (month: string, year: number) => string
  // === Branche Statistics (Product only) ===
  /** Branche statistics data for products (shown in charts modal) */
  brancheStatistics?: BrancheStatisticDto[] | null
  /** Whether branche statistics are loading */
  isLoadingBrancheStatistics?: boolean
  /** Cost price for ROA calculation in Branche table (German format string, e.g., "12,50") */
  costPrice?: string | null
}
