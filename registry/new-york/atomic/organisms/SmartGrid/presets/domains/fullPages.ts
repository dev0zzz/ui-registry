/**
 * Full Page Presets
 *
 * Presets for full page grids (offers, contracts, sales, orders, departments, notSold).
 * These grids have no context ID - they show all data with filtering capability.
 */

import type { SmartGridPresetConfig } from '../types'
import { createSalesPreset } from '../factories/createSalesPreset'
import { createNotSoldPreset } from '../factories/createNotSoldPreset'

// Column factories
import {
  createSpiralOfferColumns,
  spiralOfferFilters,
  type SpiralOfferGridRow,
  createContractColumns,
  contractFilters,
  type ContractGridRow,
  createOrderColumns,
  orderFilters,
  type OrderGridRow,
  createDepartmentColumns,
  departmentFilters,
  type DepartmentGridRow,
  createBacklogColumns,
  backlogFilters,
  type BacklogGridRow,
  createBacklogPositionColumns,
  backlogPositionFilters,
  type BacklogPositionGridRow,
  createVertreterlagerColumns,
  vertreterlagerFilters,
  type VertreterlagerGridRow
} from '../../../DataGrid/config'
import type { DataGridAction } from '../../../DataGrid/types'

// Grid service
import { gridService } from '@/api/services/grid.service'

// ============================================
// Manually Defined (Unique Presets)
// ============================================

export const offers: SmartGridPresetConfig<SpiralOfferGridRow> = {
  description: 'Angebote (vollständige Liste)',
  adapterPreset: 'offers',
  serviceFn: gridService.spiralOffers,
  createColumns: (options) =>
    createSpiralOfferColumns({
      actions: options.actions as DataGridAction<SpiralOfferGridRow>[]
    }),
  filters: spiralOfferFilters,
  ui: {
    searchPlaceholder: 'Suchen...',
    filterTitle: 'Angebote filtern',
    searchPreset: 'offer'
  },
  initialSort: { column: 'aufkDtauftrag', direction: 'desc' },
  _rowType: undefined as unknown as SpiralOfferGridRow
}

export const contracts: SmartGridPresetConfig<ContractGridRow> = {
  description: 'Aufträge (vollständige Liste)',
  adapterPreset: 'contracts',
  serviceFn: gridService.contracts,
  createColumns: (options) =>
    createContractColumns({
      actions: options.actions as DataGridAction<ContractGridRow>[],
      canSeeOriginPrice: options.canSeeOriginPrice,
      isRestrictedMode: options.isRestrictedMode
    }),
  filters: contractFilters,
  ui: {
    searchPlaceholder: 'Suchen...',
    filterTitle: 'Aufträge filtern',
    searchPreset: 'contract'
  },
  initialSort: { column: 'auftragsDatum', direction: 'desc' },
  _rowType: undefined as unknown as ContractGridRow
}

export const orders: SmartGridPresetConfig<OrderGridRow> = {
  description: 'Bestellungen (vollständige Liste)',
  adapterPreset: 'orders',
  serviceFn: gridService.orders,
  createColumns: (options) =>
    createOrderColumns({
      actions: options.actions as DataGridAction<OrderGridRow>[]
    }),
  filters: orderFilters,
  ui: {
    searchPlaceholder: 'Suchen...',
    filterTitle: 'Bestellungen filtern',
    searchPreset: 'order'
  },
  initialSort: { column: 'createdDate', direction: 'desc' },
  _rowType: undefined as unknown as OrderGridRow
}

export const departments: SmartGridPresetConfig<DepartmentGridRow> = {
  description: 'Abteilungen (vollständige Liste)',
  adapterPreset: 'departments',
  serviceFn: gridService.departments,
  createColumns: (options) =>
    createDepartmentColumns({
      actions: options.actions as DataGridAction<DepartmentGridRow>[]
    }),
  filters: departmentFilters,
  ui: {
    searchPlaceholder: 'Suchen...',
    filterTitle: 'Abteilungen filtern',
    searchPreset: 'department'
  },
  initialSort: { column: 'name', direction: 'asc' },
  _rowType: undefined as unknown as DepartmentGridRow
}

// ============================================
// Factory-Generated (DRY)
// ============================================

export const sales = createSalesPreset({
  context: 'fullPage',
  salesStatistics: { staticContextParam: '', showCustomerCount: true },
  hideColumnType: 'none'
})

export const notSold = createNotSoldPreset({
  context: 'fullPage',
  hideColumnType: 'none'
})

export const backlogs: SmartGridPresetConfig<BacklogGridRow> = {
  description: 'Rückstände (Produkte mit Rückstand > 0)',
  adapterPreset: 'backlogs',
  serviceFn: gridService.backlogs,
  createColumns: (options) =>
    createBacklogColumns({
      actions: options.actions as DataGridAction<BacklogGridRow>[]
    }),
  filters: backlogFilters,
  ui: {
    searchPlaceholder: 'Artikel suchen...',
    filterTitle: 'Rückstände filtern',
    searchPreset: 'backlog'
  },
  initialSort: { column: 'neededStockDifference', direction: 'desc' },
  _rowType: undefined as unknown as BacklogGridRow
}

export const backlogPositions: SmartGridPresetConfig<BacklogPositionGridRow> = {
  description: 'Rückstands-Positionen (Offene Lieferzeilen)',
  adapterPreset: 'backlogPositions',
  serviceFn: gridService.backlogPositions,
  createColumns: (options) =>
    createBacklogPositionColumns({
      actions: options.actions as DataGridAction<BacklogPositionGridRow>[]
    }),
  filters: backlogPositionFilters,
  ui: {
    searchPlaceholder: 'Auftrag, Artikel oder Kunde suchen...',
    filterTitle: 'Positionen filtern',
    searchPreset: 'backlogPosition'
  },
  initialSort: { column: 'aufkDtauftrag', direction: 'desc' },
  _rowType: undefined as unknown as BacklogPositionGridRow
}

export const vertreterlager: SmartGridPresetConfig<VertreterlagerGridRow> = {
  description: 'Vertreterlager (Artikel in numerischen Lagern)',
  adapterPreset: 'vertreterlager',
  serviceFn: gridService.vertreterlager,
  createColumns: (options) =>
    createVertreterlagerColumns({
      actions: options.actions as DataGridAction<VertreterlagerGridRow>[]
    }),
  filters: vertreterlagerFilters,
  ui: {
    searchPlaceholder: 'Artikel suchen...',
    filterTitle: 'Vertreterlager filtern',
    searchPreset: 'vertreterlager'
  },
  initialSort: { column: 'location', direction: 'asc' },
  _rowType: undefined as unknown as VertreterlagerGridRow
}
