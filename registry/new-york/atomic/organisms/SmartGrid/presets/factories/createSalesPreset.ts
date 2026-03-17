/**
 * Sales Preset Factory
 *
 * Creates sales presets for different contexts (customer, product, supplier, fullPage).
 * Reduces duplication across 4 nearly identical preset definitions.
 */

import type { SmartGridPresetConfig, SalesPresetOptions } from '../types'
import { createSalesColumns, salesFilters, type SaleGridRow } from '../../../DataGrid/config'
import type { DataGridAction } from '../../../DataGrid/types'
import { gridService } from '@/api/services/grid.service'

/**
 * Creates a sales preset configuration based on context.
 *
 * @example
 * // Customer context
 * createSalesPreset({
 *   context: 'customer',
 *   contextIdMapping: { prop: 'customerId', backendKey: 'id' },
 *   salesStatistics: { staticContextParam: 'Id', showCustomerCount: false },
 *   hideColumnType: 'customer',
 * })
 *
 * @example
 * // Full page context
 * createSalesPreset({
 *   context: 'fullPage',
 *   salesStatistics: { staticContextParam: '', showCustomerCount: true },
 *   hideColumnType: 'none',
 * })
 */
export function createSalesPreset(options: SalesPresetOptions): SmartGridPresetConfig<SaleGridRow> {
  const { context, contextIdMapping, salesStatistics, hideColumnType = 'none' } = options

  // Description based on context
  const descriptionMap: Record<SalesPresetOptions['context'], string> = {
    customer: 'Verkäufe eines Kunden',
    product: 'Verkäufe eines Produkts',
    supplier: 'Verkäufe eines Lieferanten',
    fullPage: 'Verkäufe (vollständige Liste)'
  }

  return {
    description: descriptionMap[context],
    adapterPreset: 'sales',
    serviceFn: gridService.sells,
    createColumns: (opts) =>
      createSalesColumns({
        hideCustomerColumns: hideColumnType === 'customer' ? (opts.hideContextColumns ?? true) : false,
        hideProductColumns: hideColumnType === 'product' ? (opts.hideContextColumns ?? true) : false,
        actions: opts.actions as DataGridAction<SaleGridRow>[],
        canSeeOriginPrice: opts.canSeeOriginPrice,
        isRestrictedMode: opts.isRestrictedMode
      }),
    filters: salesFilters,
    ...(contextIdMapping && { contextIdMapping }),
    ui: {
      searchPlaceholder: 'Suchen...',
      filterTitle: 'Verkäufe filtern',
      searchPreset: 'sales'
    },
    initialSort: { column: 'datum', direction: 'desc' },
    ...(salesStatistics && { salesStatistics }),
    _rowType: undefined as unknown as SaleGridRow
  }
}
