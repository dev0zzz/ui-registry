/**
 * Customer Domain Presets
 *
 * Presets for customer detail tabs and customer-related grids.
 */

import type { SmartGridPresetConfig } from '../types'
import { createSalesPreset } from '../factories/createSalesPreset'
import { createNotSoldPreset } from '../factories/createNotSoldPreset'
import { createTopProductsPreset } from '../factories/createTopProductsPreset'

// Column factories
import {
  createSpiralOfferColumns,
  spiralOfferFilters,
  type SpiralOfferGridRow,
  createContractColumns,
  contractFilters,
  type ContractGridRow,
  createPurchasedProductColumns,
  type PurchasedProductGridRow,
  createArticleRevenueColumns,
  type CustomerArticleRevenueGridRow
} from '../../../DataGrid/config'
import type { DataGridAction } from '../../../DataGrid/types'

// Grid service
import { gridService } from '@/api/services/grid.service'

// ============================================
// Manually Defined (Unique Presets)
// ============================================

export const customerOffers: SmartGridPresetConfig<SpiralOfferGridRow> = {
  description: 'Angebote eines Kunden',
  adapterPreset: 'offers',
  serviceFn: gridService.spiralOffers,
  createColumns: (options) =>
    createSpiralOfferColumns({
      hideCustomerColumns: options.hideContextColumns ?? true,
      actions: options.actions as DataGridAction<SpiralOfferGridRow>[]
    }),
  filters: spiralOfferFilters,
  contextIdMapping: { prop: 'customerId', backendKey: 'adrNr' },
  ui: {
    searchPlaceholder: 'Suchen...',
    filterTitle: 'Angebote filtern',
    searchPreset: 'offer'
  },
  initialSort: { column: 'aufkDtauftrag', direction: 'desc' },
  _rowType: undefined as unknown as SpiralOfferGridRow
}

export const customerContracts: SmartGridPresetConfig<ContractGridRow> = {
  description: 'Aufträge eines Kunden',
  adapterPreset: 'contracts',
  serviceFn: gridService.contracts,
  createColumns: (options) =>
    createContractColumns({
      hideCustomerColumns: options.hideContextColumns ?? true,
      actions: options.actions as DataGridAction<ContractGridRow>[],
      canSeeOriginPrice: options.canSeeOriginPrice,
      isRestrictedMode: options.isRestrictedMode
    }),
  filters: contractFilters,
  contextIdMapping: { prop: 'customerId', backendKey: 'adrNr' },
  ui: {
    searchPlaceholder: 'Suchen...',
    filterTitle: 'Aufträge filtern',
    searchPreset: 'contract'
  },
  initialSort: { column: 'auftragsDatum', direction: 'desc' },
  _rowType: undefined as unknown as ContractGridRow
}

export const customerPurchasedProducts: SmartGridPresetConfig<PurchasedProductGridRow> = {
  description: 'Gekaufte Produkte eines Kunden',
  adapterPreset: 'purchasedProducts',
  serviceFn: gridService.purchasedProducts,
  createColumns: (options) =>
    createPurchasedProductColumns({
      actions: options.actions as DataGridAction<PurchasedProductGridRow>[]
    }),
  // No filters - simple product list
  contextIdMapping: { prop: 'customerId', backendKey: 'customerId' },
  ui: {
    searchPlaceholder: 'Suchen...',
    filterTitle: 'Gekaufte Produkte filtern',
    searchPreset: 'product'
  },
  initialSort: { column: 'date', direction: 'desc' },
  _rowType: undefined as unknown as PurchasedProductGridRow
}

export const customerArticleRevenue: SmartGridPresetConfig<CustomerArticleRevenueGridRow> = {
  description: 'Artikelumsätze eines Kunden (4-Jahres-Vergleich)',
  adapterPreset: 'customerArticleRevenue',
  serviceFn: gridService.customerArticleRevenue,
  createColumns: (options) =>
    createArticleRevenueColumns({
      actions: options.actions as DataGridAction<CustomerArticleRevenueGridRow>[],
      onRevenueCellClick: options.onRevenueCellClick
    }),
  contextIdMapping: { prop: 'customerId', backendKey: 'customerId' },
  ui: {
    searchPlaceholder: 'Artikelnummer oder Bezeichnung...',
    filterTitle: 'Artikelumsätze filtern',
    searchPreset: 'product'
  },
  initialSort: { column: 'revenue0', direction: 'desc' },
  _rowType: undefined as unknown as CustomerArticleRevenueGridRow
}

// ============================================
// Factory-Generated (DRY)
// ============================================

export const customerSales = createSalesPreset({
  context: 'customer',
  contextIdMapping: { prop: 'customerId', backendKey: 'id' },
  salesStatistics: { staticContextParam: 'Id', showCustomerCount: false },
  hideColumnType: 'customer'
})

export const customerNotSold = createNotSoldPreset({
  context: 'customer',
  contextIdMapping: { prop: 'customerId', backendKey: 'customerId' },
  hideColumnType: 'customer'
})

export const customerTopProducts = createTopProductsPreset({
  context: 'customer',
  contextIdMapping: { prop: 'customerId', backendKey: 'customerId' }
})
