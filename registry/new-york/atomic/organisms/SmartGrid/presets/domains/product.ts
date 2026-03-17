/**
 * Product Domain Presets
 *
 * Presets for product detail tabs and product-related grids.
 */

import type { SmartGridPresetConfig } from '../types'
import { createSalesPreset } from '../factories/createSalesPreset'
import { createNotSoldPreset } from '../factories/createNotSoldPreset'

// Column factories
import {
  createVariantColumns,
  variantFilters,
  type VariantGridRow,
  createSetColumns,
  setFilters,
  type SetGridRow
} from '../../../DataGrid/config'
import type { DataGridAction } from '../../../DataGrid/types'

// Grid service
import { gridService } from '@/api/services/grid.service'

// ============================================
// Manually Defined (Unique Presets)
// ============================================

export const productVariants: SmartGridPresetConfig<VariantGridRow> = {
  description: 'Varianten eines Produkts',
  adapterPreset: 'variants',
  serviceFn: gridService.productVariations,
  createColumns: (options) =>
    createVariantColumns({
      actions: options.actions as DataGridAction<VariantGridRow>[]
    }),
  filters: variantFilters,
  contextIdMapping: { prop: 'productId', backendKey: 'productId' },
  ui: {
    searchPlaceholder: 'Suchen...',
    filterTitle: 'Varianten filtern',
    searchPreset: 'productOnly'
  },
  initialSort: { column: 'id', direction: 'asc' },
  _rowType: undefined as unknown as VariantGridRow
}

export const productSets: SmartGridPresetConfig<SetGridRow> = {
  description: 'Satzbestandteile eines Produkts',
  adapterPreset: 'sets',
  serviceFn: gridService.productSets,
  createColumns: (options) =>
    createSetColumns({
      actions: options.actions as DataGridAction<SetGridRow>[]
    }),
  filters: setFilters,
  contextIdMapping: { prop: 'productId', backendKey: 'productId' },
  ui: {
    searchPlaceholder: 'Suchen...',
    filterTitle: 'Satzbestandteile filtern',
    searchPreset: 'productOnly'
  },
  initialSort: { column: 'id', direction: 'asc' },
  _rowType: undefined as unknown as SetGridRow
}

// ============================================
// Factory-Generated (DRY)
// ============================================

export const productSales = createSalesPreset({
  context: 'product',
  contextIdMapping: { prop: 'productId', backendKey: 'artikelNummer' },
  salesStatistics: { staticContextParam: 'ArtikelNummer', showCustomerCount: true },
  hideColumnType: 'product'
})

export const productNotSold = createNotSoldPreset({
  context: 'product',
  contextIdMapping: { prop: 'productId', backendKey: 'productId' },
  hideColumnType: 'product'
})
