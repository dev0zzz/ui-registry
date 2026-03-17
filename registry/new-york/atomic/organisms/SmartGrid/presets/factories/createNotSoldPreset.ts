/**
 * Not Sold Preset Factory
 *
 * Creates not-sold presets for different contexts (customer, product, fullPage).
 * Reduces duplication across 3 nearly identical preset definitions.
 */

import type { SmartGridPresetConfig, NotSoldPresetOptions } from '../types'
import { createNotSoldColumns, createNotSoldFilters, type NotSoldGridRow } from '../../../DataGrid/config'
import type { DataGridAction } from '../../../DataGrid/types'
import { gridService } from '@/api/services/grid.service'

/**
 * Creates a not-sold preset configuration based on context.
 *
 * @example
 * // Customer context
 * createNotSoldPreset({
 *   context: 'customer',
 *   contextIdMapping: { prop: 'customerId', backendKey: 'customerId' },
 *   hideColumnType: 'customer',
 * })
 *
 * @example
 * // Full page context
 * createNotSoldPreset({
 *   context: 'fullPage',
 *   hideColumnType: 'none',
 * })
 */
export function createNotSoldPreset(options: NotSoldPresetOptions): SmartGridPresetConfig<NotSoldGridRow> {
  const { context, contextIdMapping, hideColumnType = 'none' } = options

  // Description based on context
  const descriptionMap: Record<NotSoldPresetOptions['context'], string> = {
    customer: 'Nicht verkaufte Artikel eines Kunden',
    product: 'Nicht verkauft (Kunden die dieses Produkt nicht gekauft haben)',
    fullPage: 'Nicht verkaufte Produkte (vollständige Liste)'
  }

  // UI config based on context
  const searchPlaceholderMap: Record<NotSoldPresetOptions['context'], string> = {
    customer: 'Suchen...',
    product: 'Suchen...',
    fullPage: 'Suchen...'
  }

  return {
    description: descriptionMap[context],
    adapterPreset: 'notSold',
    serviceFn: gridService.productNotSold,
    createColumns: (opts) =>
      createNotSoldColumns({
        hideCustomerColumns: hideColumnType === 'customer' ? (opts.hideContextColumns ?? true) : false,
        hideProductColumns: hideColumnType === 'product' ? (opts.hideContextColumns ?? true) : false,
        actions: opts.actions as DataGridAction<NotSoldGridRow>[]
      }),
    filters: (opts) => createNotSoldFilters({ canShowVKGroups: opts?.canShowVKGroups ?? false }),
    ...(contextIdMapping && { contextIdMapping }),
    ui: {
      searchPlaceholder: searchPlaceholderMap[context],
      filterTitle: 'Nicht Verkauft filtern',
      searchPreset: 'notSold'
    },
    initialSort: { column: 'id', direction: 'asc' },
    _rowType: undefined as unknown as NotSoldGridRow
  }
}
