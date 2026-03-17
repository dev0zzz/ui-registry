/**
 * Position Grids Presets
 *
 * Presets for position-level grids (offerPositions, contractPositions, orderPositions).
 */

import type { SmartGridPresetConfig } from '../types'

// Column factories
import {
  createSpiralOfferPositionColumns,
  spiralOfferPositionFilters,
  type SpiralOfferPositionGridRow,
  createContractPositionColumns,
  contractPositionFilters,
  type ContractPositionGridRow,
  createOrderPositionColumns,
  type OrderPositionGridRow,
  createOfferDetailPositionColumns
} from '../../../DataGrid/config'
import type { DataGridAction } from '../../../DataGrid/types'

// Grid service
import { gridService } from '@/api/services/grid.service'

// ============================================
// Position Presets (Full Page)
// ============================================

export const offerPositions: SmartGridPresetConfig<SpiralOfferPositionGridRow> = {
  description: 'Angebotspositionen (vollständige Liste)',
  adapterPreset: 'offerPositions',
  serviceFn: gridService.spiralOfferPositions,
  createColumns: (options) =>
    createSpiralOfferPositionColumns({
      canSeeOriginPrice: options.canSeeOriginPrice,
      actions: options.actions as DataGridAction<SpiralOfferPositionGridRow>[],
      isRestrictedMode: options.isRestrictedMode
    }),
  filters: spiralOfferPositionFilters,
  ui: {
    searchPlaceholder: 'Suchen...',
    filterTitle: 'Positionen filtern',
    searchPreset: 'offerPosition'
  },
  initialSort: { column: 'aufkNr', direction: 'desc' },
  _rowType: undefined as unknown as SpiralOfferPositionGridRow
}

export const contractPositions: SmartGridPresetConfig<ContractPositionGridRow> = {
  description: 'Auftragspositionen (vollständige Liste)',
  adapterPreset: 'contractPositions',
  serviceFn: gridService.contractPositions,
  createColumns: (options) =>
    createContractPositionColumns({
      canSeeOriginPrice: options.canSeeOriginPrice,
      actions: options.actions as DataGridAction<ContractPositionGridRow>[],
      isRestrictedMode: options.isRestrictedMode
    }),
  filters: contractPositionFilters,
  ui: {
    searchPlaceholder: 'Suchen...',
    filterTitle: 'Positionen filtern',
    searchPreset: 'contract'
  },
  initialSort: { column: 'contractId', direction: 'desc' },
  _rowType: undefined as unknown as ContractPositionGridRow
}

// ============================================
// Order Positions (Client-Data Mode)
// ============================================

/**
 * Order Positions preset - uses client-data mode.
 * Note: serviceFn and adapterPreset are required but ignored in client-data mode.
 */
export const orderPositions: SmartGridPresetConfig<OrderPositionGridRow> = {
  description: 'Bestellungspositionen (Client-Daten Modus)',
  adapterPreset: 'orders', // Not used in client-data mode
  serviceFn: gridService.orders, // Not used in client-data mode
  createColumns: (options) =>
    createOrderPositionColumns({
      actions: options.actions as DataGridAction<OrderPositionGridRow>[]
    }),
  // No filters - data is passed from parent
  ui: {
    searchPlaceholder: 'Suchen...',
    filterTitle: 'Positionen filtern',
    searchPreset: 'order'
  },
  initialSort: { column: 'position', direction: 'asc' },
  _rowType: undefined as unknown as OrderPositionGridRow
}

// ============================================
// Offer/Contract Detail Positions (Client-Data Mode)
// ============================================

/**
 * Offer Detail Positions preset - uses client-data mode.
 * Used in SpiralOfferPositionsTab and ContractPositionsTab for detail views.
 * Note: serviceFn and adapterPreset are required but ignored in client-data mode.
 */
export const offerDetailPositions: SmartGridPresetConfig<SpiralOfferPositionGridRow> = {
  description: 'Angebots-/Auftragspositionen Detailansicht (Client-Daten Modus)',
  adapterPreset: 'offerPositions', // Not used in client-data mode
  serviceFn: gridService.spiralOfferPositions, // Not used in client-data mode
  createColumns: (options) =>
    createOfferDetailPositionColumns({
      canSeeOriginPrice: options.canSeeOriginPrice,
      isRestrictedMode: options.isRestrictedMode
    }),
  // No filters - data is passed from parent
  ui: {
    searchPlaceholder: 'Suchen...',
    filterTitle: 'Positionen filtern',
    searchPreset: 'offer'
  },
  initialSort: { column: 'id', direction: 'asc' },
  _rowType: undefined as unknown as SpiralOfferPositionGridRow
}
