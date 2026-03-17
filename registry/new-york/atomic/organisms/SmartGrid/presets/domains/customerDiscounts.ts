/**
 * Customer Discounts Domain Preset
 *
 * Preset for customer-specific discounts tab in customer detail view.
 * Shows all family/group discounts for a specific customer from VRabps.
 */

import type { SmartGridPresetConfig } from '../types'

// Column factories
import {
  createCustomerDiscountColumns,
  customerDiscountFilters,
  type CustomerDiscountGridRow
} from '../../../DataGrid/config'
import type { DataGridAction } from '../../../DataGrid/types'

// Grid service
import { gridService } from '@/api/services/grid.service'

// ============================================
// Customer Discounts Preset
// ============================================

export const customerDiscounts: SmartGridPresetConfig<CustomerDiscountGridRow> = {
  description: 'Kundenrabatte eines Kunden',
  adapterPreset: 'customerDiscounts',
  serviceFn: gridService.customerDiscounts,
  createColumns: (options) =>
    createCustomerDiscountColumns({
      actions: options.actions as DataGridAction<CustomerDiscountGridRow>[]
    }),
  filters: customerDiscountFilters,
  contextIdMapping: { prop: 'customerId', backendKey: 'customerId' },
  ui: {
    searchPlaceholder: 'Gruppen suchen...',
    filterTitle: 'Kundenrabatte filtern',
    searchPreset: 'customer' // No entity detection - just free text search
  },
  initialSort: { column: 'groupCode', direction: 'asc' },
  _rowType: undefined as unknown as CustomerDiscountGridRow
}
