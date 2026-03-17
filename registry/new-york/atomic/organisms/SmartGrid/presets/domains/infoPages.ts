/**
 * Info Pages Presets
 *
 * Presets for info/master data pages (products, customers, suppliers, contacts).
 * These grids have no context ID (full page grids).
 */

import type { SmartGridPresetConfig } from '../types'

// Column factories
import {
  createProductColumns,
  productFilters,
  type ProductGridRow,
  createCustomerColumns,
  customerFilters,
  type CustomerGridRow,
  createSupplierColumns,
  supplierFilters,
  type SupplierGridRow,
  createContactColumns,
  contactFilters,
  type ContactGridRow
} from '../../../DataGrid/config'
import type { DataGridAction } from '../../../DataGrid/types'

// Grid service
import { gridService } from '@/api/services/grid.service'

// ============================================
// Info Page Presets
// ============================================

export const products: SmartGridPresetConfig<ProductGridRow> = {
  description: 'Artikel-Stammdaten',
  adapterPreset: 'products',
  serviceFn: gridService.products,
  createColumns: (options) =>
    createProductColumns({
      actions: options.actions as DataGridAction<ProductGridRow>[],
      canSeeOriginPrice: options.canSeeOriginPrice,
      isRestrictedMode: options.isRestrictedMode
    }),
  filters: productFilters,
  ui: {
    searchPlaceholder: 'Suchen...',
    filterTitle: 'Artikel filtern',
    searchPreset: 'product'
  },
  initialSort: { column: 'id', direction: 'asc' },
  _rowType: undefined as unknown as ProductGridRow
}

export const customers: SmartGridPresetConfig<CustomerGridRow> = {
  description: 'Kunden-Stammdaten',
  adapterPreset: 'customers',
  serviceFn: gridService.customers,
  createColumns: (options) =>
    createCustomerColumns({
      actions: options.actions as DataGridAction<CustomerGridRow>[]
    }),
  filters: customerFilters,
  ui: {
    searchPlaceholder: 'Suchen...',
    filterTitle: 'Kunden filtern',
    searchPreset: 'customer'
  },
  initialSort: { column: 'id', direction: 'asc' },
  _rowType: undefined as unknown as CustomerGridRow
}

export const suppliers: SmartGridPresetConfig<SupplierGridRow> = {
  description: 'Lieferanten-Stammdaten',
  adapterPreset: 'suppliers',
  serviceFn: gridService.suppliers,
  createColumns: (options) =>
    createSupplierColumns({
      actions: options.actions as DataGridAction<SupplierGridRow>[],
      canSeeIncomes: options.canSeeIncomes
    }),
  filters: supplierFilters,
  ui: {
    searchPlaceholder: 'Suchen...',
    filterTitle: 'Lieferanten filtern',
    searchPreset: 'supplier'
  },
  initialSort: { column: 'id', direction: 'asc' },
  _rowType: undefined as unknown as SupplierGridRow
}

export const contacts: SmartGridPresetConfig<ContactGridRow> = {
  description: 'Kontaktpersonen',
  adapterPreset: 'contacts',
  serviceFn: gridService.customerContacts,
  createColumns: (options) =>
    createContactColumns({
      actions: options.actions as DataGridAction<ContactGridRow>[]
    }),
  filters: contactFilters,
  ui: {
    searchPlaceholder: 'Suchen...',
    filterTitle: 'Kontakte filtern',
    searchPreset: 'contact'
  },
  initialSort: { column: 'id', direction: 'asc' },
  _rowType: undefined as unknown as ContactGridRow
}
