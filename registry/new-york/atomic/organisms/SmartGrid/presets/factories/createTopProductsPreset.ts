/**
 * Top Products Preset Factory
 *
 * Creates top products presets for different contexts (customer, supplier).
 * Reduces duplication across 2 nearly identical preset definitions.
 */

import type { SmartGridPresetConfig, TopProductsPresetOptions } from '../types'
import { createTopProductColumns, topProductFilters, type TopProductGridRow } from '../../../DataGrid/config'
import type { DataGridAction } from '../../../DataGrid/types'
import { gridService } from '@/api/services/grid.service'

/**
 * Creates a top products preset configuration based on context.
 *
 * @example
 * // Customer context
 * createTopProductsPreset({
 *   context: 'customer',
 *   contextIdMapping: { prop: 'customerId', backendKey: 'customerId' },
 * })
 *
 * @example
 * // Supplier context
 * createTopProductsPreset({
 *   context: 'supplier',
 *   contextIdMapping: { prop: 'supplierId', backendKey: 'supplierId' },
 * })
 */
export function createTopProductsPreset(options: TopProductsPresetOptions): SmartGridPresetConfig<TopProductGridRow> {
  const { context, contextIdMapping } = options

  // Description based on context
  const descriptionMap: Record<TopProductsPresetOptions['context'], string> = {
    customer: 'Top-Produkte eines Kunden',
    supplier: 'Top-Produkte eines Lieferanten'
  }

  return {
    description: descriptionMap[context],
    adapterPreset: 'topProducts',
    serviceFn: gridService.topProducts,
    createColumns: (opts) =>
      createTopProductColumns({
        // Hide customer columns when on customer context, hide supplier columns when on supplier context
        hideCustomerColumns: context === 'customer',
        hideSupplierColumns: context === 'supplier',
        actions: opts.actions as DataGridAction<TopProductGridRow>[]
      }),
    filters: topProductFilters,
    contextIdMapping,
    ui: {
      searchPlaceholder: 'Suchen...',
      filterTitle: 'Top-Produkte filtern',
      searchPreset: 'product'
    },
    initialSort: { column: 'totalIncome', direction: 'desc' },
    _rowType: undefined as unknown as TopProductGridRow
  }
}
