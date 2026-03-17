/**
 * Customer Prices Domain Preset
 *
 * Preset for customer-specific prices tab in customer detail view.
 * Shows all special prices for a specific customer (inverse of product → customer price).
 */

import type { SmartGridPresetConfig } from '../types'

// Column factories
import { createCustomerPriceColumns, customerPriceFilters, type CustomerPriceGridRow } from '../../../DataGrid/config'
import type { DataGridAction } from '../../../DataGrid/types'

// Grid service
import { gridService } from '@/api/services/grid.service'

// ============================================
// Customer Prices Preset
// ============================================

export const customerPrices: SmartGridPresetConfig<CustomerPriceGridRow> = {
  description: 'Kundenpreise eines Kunden',
  adapterPreset: 'customerPrices',
  serviceFn: gridService.customerPrices,
  createColumns: (options) =>
    createCustomerPriceColumns({
      actions: options.actions as DataGridAction<CustomerPriceGridRow>[]
    }),
  filters: customerPriceFilters,
  contextIdMapping: { prop: 'customerId', backendKey: 'customerId' },
  ui: {
    searchPlaceholder: 'Artikel suchen...',
    filterTitle: 'Kundenpreise filtern',
    searchPreset: 'product'
  },
  initialSort: { column: 'productId', direction: 'asc' },
  _rowType: undefined as unknown as CustomerPriceGridRow
}
