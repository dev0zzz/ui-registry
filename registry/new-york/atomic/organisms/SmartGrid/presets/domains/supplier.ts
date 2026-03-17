/**
 * Supplier Domain Presets
 *
 * Presets for supplier detail tabs and supplier-related grids.
 */

import type { SmartGridPresetConfig } from '../types'
import { createSalesPreset } from '../factories/createSalesPreset'
import { createTopProductsPreset } from '../factories/createTopProductsPreset'

// Column factories
import {
  createOrderColumns,
  orderFilters,
  type OrderGridRow,
  createProductColumns,
  productFilters,
  type ProductGridRow,
  createSpiralOfferPositionColumns,
  spiralOfferPositionFilters,
  type SpiralOfferPositionGridRow
} from '../../../DataGrid/config'
import type { DataGridAction } from '../../../DataGrid/types'

// Grid service
import { gridService } from '@/api/services/grid.service'

// ============================================
// Manually Defined (Unique Presets)
// ============================================

export const supplierOrders: SmartGridPresetConfig<OrderGridRow> = {
  description: 'Bestellungen eines Lieferanten',
  adapterPreset: 'orders',
  serviceFn: gridService.orders,
  createColumns: (options) =>
    createOrderColumns({
      hideSupplierColumns: options.hideContextColumns ?? true,
      actions: options.actions as DataGridAction<OrderGridRow>[]
    }),
  filters: orderFilters,
  contextIdMapping: { prop: 'supplierId', backendKey: 'supplierId' },
  ui: {
    searchPlaceholder: 'Suchen...',
    filterTitle: 'Bestellungen filtern',
    searchPreset: 'order'
  },
  initialSort: { column: 'createdDate', direction: 'desc' },
  _rowType: undefined as unknown as OrderGridRow
}

export const supplierProducts: SmartGridPresetConfig<ProductGridRow> = {
  description: 'Artikel eines Lieferanten',
  adapterPreset: 'products',
  serviceFn: gridService.products,
  createColumns: (options) =>
    createProductColumns({
      actions: options.actions as DataGridAction<ProductGridRow>[],
      isRestrictedMode: options.isRestrictedMode
    }),
  filters: productFilters,
  contextIdMapping: { prop: 'supplierId', backendKey: 'supplier' },
  ui: {
    searchPlaceholder: 'Suchen...',
    filterTitle: 'Artikel filtern',
    searchPreset: 'product'
  },
  initialSort: { column: 'id', direction: 'asc' },
  _rowType: undefined as unknown as ProductGridRow
}

export const supplierOfferPositions: SmartGridPresetConfig<SpiralOfferPositionGridRow> = {
  description: 'Angebotspositionen eines Lieferanten',
  adapterPreset: 'offerPositions',
  serviceFn: gridService.spiralOfferPositions,
  createColumns: (options) =>
    createSpiralOfferPositionColumns({
      canSeeOriginPrice: options.canSeeOriginPrice,
      actions: options.actions as DataGridAction<SpiralOfferPositionGridRow>[],
      isRestrictedMode: options.isRestrictedMode
    }),
  filters: spiralOfferPositionFilters,
  contextIdMapping: { prop: 'supplierId', backendKey: 'supplierId' },
  ui: {
    searchPlaceholder: 'Suchen...',
    filterTitle: 'Angebotspositionen filtern',
    searchPreset: 'offerPosition'
  },
  initialSort: { column: 'aufpDtanlag', direction: 'desc' },
  _rowType: undefined as unknown as SpiralOfferPositionGridRow
}

// ============================================
// Factory-Generated (DRY)
// ============================================

export const supplierSales = createSalesPreset({
  context: 'supplier',
  contextIdMapping: { prop: 'supplierId', backendKey: 'supplierId' },
  salesStatistics: { staticContextParam: 'SupplierId', showCustomerCount: true },
  // Note: Sales columns don't have hideSupplierColumns option, so no hideColumnType
  hideColumnType: 'none'
})

export const supplierTopProducts = createTopProductsPreset({
  context: 'supplier',
  contextIdMapping: { prop: 'supplierId', backendKey: 'supplierId' }
})
