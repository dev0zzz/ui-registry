import type { DataGridColumn } from '../types'
import type { SearchEntityType } from '@/components/atomic/atoms/EntityIcon'
import { formatSpiralProductNumber } from '@/utilities/format'
import { renderProductName } from '../utils/cellRenderers'

// ============================================
// Column Width Constants
// ============================================

/**
 * Standardized column widths for consistent DataGrid layouts.
 * Use these instead of magic numbers in column definitions.
 *
 * @example
 * { field: 'id', width: COLUMN_WIDTHS.entityId, ... }
 * { field: 'adm', width: COLUMN_WIDTHS.employee, ... }
 */
export const COLUMN_WIDTHS = {
  // Entity IDs (Kunden-Nr., Artikel-Nr., Auftrags-Nr., etc.)
  entityId: 120,
  entityIdShort: 110,
  entityIdNarrow: 100,

  // Employee codes (ADM, IDM, PVA, Besteller)
  employee: 80,

  // Short codes (AGR, VKG, ART, Pos.)
  shortCode: 60,
  shortCodeWide: 70,

  // Dates
  date: 95,
  dateWide: 110,
  dateNarrow: 100,

  // Currency/Numbers
  currency: 110,
  currencyWide: 120,
  currencyNarrow: 100,
  number: 80,
  numberWide: 90,
  percent: 70,
  percentWide: 80,

  // Status badges
  status: 100,
  statusWide: 120,
  statusNarrow: 90,

  // Text fields
  textShort: 100,
  textMedium: 120,
  textWide: 150,

  // Images/Thumbnails
  thumbnail: 36,
  thumbnailLarge: 40,

  // Booleans
  boolean: 80,
  booleanNarrow: 70,

  // Actions column
  actions: 60,
  actionsWide: 80,

  // Special
  companyGroup: 100,
  region: 60,
  salesGroup: 60
} as const

export type ColumnWidth = (typeof COLUMN_WIDTHS)[keyof typeof COLUMN_WIDTHS]

// ============================================
// Customer Icon Helper
// ============================================

/**
 * Returns the appropriate entity icon for a customer number.
 * Customer numbers starting with "55" are company groups (Konzerne).
 */
export function getCustomerEntityIcon(value: unknown): SearchEntityType {
  const id = String(value ?? '')
  return id.startsWith('55') ? 'companyGroup' : 'customer'
}

// ============================================
// Shared Customer Columns
// ============================================

/**
 * Standard customer ID column with dynamic icon (55* = companyGroup)
 *
 * @param field - Field name (default: 'id')
 * @param header - Header text (default: 'Kunden-Nr.')
 */
export function customerColumn<T>(
  field: keyof T & string = 'id' as keyof T & string,
  header: string = 'Kunden-Nr.'
): DataGridColumn<T> {
  return {
    field,
    header,
    width: COLUMN_WIDTHS.entityIdShort,
    pinned: 'left',
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/info/customer/${(row as Record<string, unknown>)[field]}`,
      internal: true,
      entityIcon: (value) => getCustomerEntityIcon(value)
    }
  }
}

/**
 * Customer ID column with custom field name
 * Used for: customerId, adrNr, etc.
 */
export function customerColumnWithField<T>(field: keyof T & string, header: string = 'Kunden-Nr.'): DataGridColumn<T> {
  return customerColumn<T>(field, header)
}

// ============================================
// Shared Employee Columns (ADM, IDM)
// ============================================

/**
 * Standard ADM column (field='adm')
 *
 * Used in: Sales, Contract, SpiralOffer, Customer, CampaignCustomer, NewCustomer, NotSold
 */
export function admColumn<T>(): DataGridColumn<T> {
  return {
    field: 'adm' as keyof T & string,
    header: 'ADM',
    width: COLUMN_WIDTHS.employee,
    type: 'employeePopover',
    employeePopover: { entityIcon: 'adm' }
  }
}

/**
 * Standard IDM column (field='idm')
 *
 * Used in: Sales, Contract, SpiralOffer, Customer, CampaignCustomer, NewCustomer, NotSold
 */
export function idmColumn<T>(): DataGridColumn<T> {
  return {
    field: 'idm' as keyof T & string,
    header: 'IDM',
    width: COLUMN_WIDTHS.employee,
    type: 'employeePopover',
    employeePopover: { entityIcon: 'idm' }
  }
}

/**
 * ADM column with custom field name
 *
 * Used for: vtr (Contact), aufpVtr1Nr (SpiralOfferPosition)
 */
export function admColumnWithField<T>(field: keyof T & string): DataGridColumn<T> {
  return {
    field,
    header: 'ADM',
    width: COLUMN_WIDTHS.employee,
    type: 'employeePopover',
    employeePopover: { entityIcon: 'adm' }
  }
}

/**
 * IDM column with custom field name
 *
 * Used for: idmId (AdmPerformance)
 */
export function idmColumnWithField<T>(field: keyof T & string): DataGridColumn<T> {
  return {
    field,
    header: 'IDM',
    width: COLUMN_WIDTHS.employee,
    type: 'employeePopover',
    employeePopover: { entityIcon: 'idm' }
  }
}

/**
 * Standard PVA column (field='pva')
 *
 * Used in: BacklogPositions
 */
export function pvaColumn<T>(): DataGridColumn<T> {
  return {
    field: 'pva' as keyof T & string,
    header: 'PVA',
    width: COLUMN_WIDTHS.employee,
    type: 'employeePopover',
    employeePopover: { entityIcon: 'pva' }
  }
}

// ============================================
// Shared Company Group Columns
// ============================================

/**
 * Standard company group column with icon and link
 *
 * @param field - Field name (default: 'companyGroupId')
 * @param header - Header text (default: 'Konzern')
 */
export function companyGroupColumn<T>(
  field: keyof T & string = 'companyGroupId' as keyof T & string,
  header: string = 'Konzern'
): DataGridColumn<T> {
  return {
    field,
    header,
    width: COLUMN_WIDTHS.companyGroup,
    type: 'copyableLink',
    copyableLink: {
      href: (row) => {
        const value = (row as Record<string, unknown>)[field]
        return value ? `/info/customer/${value}` : ''
      },
      internal: true,
      entityIcon: 'companyGroup'
    }
  }
}

// ============================================
// Shared Product Columns
// ============================================
// Ready for use in new column definitions.
// Use these instead of manually defining product columns.

/**
 * Standard product ID column with icon and link
 *
 * @param field - Field name (default: 'artikelNummer')
 * @param header - Header text (default: 'Artikel-Nr.')
 */
export function productColumn<T>(
  field: keyof T & string = 'artikelNummer' as keyof T & string,
  header: string = 'Artikel-Nr.'
): DataGridColumn<T> {
  return {
    field,
    header,
    width: COLUMN_WIDTHS.entityIdShort,
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/info/product/${(row as Record<string, unknown>)[field]}`,
      internal: true,
      valueFormatter: (value) => formatSpiralProductNumber(String(value)),
      entityIcon: 'product'
    }
  }
}

/**
 * Standard product name column with truncation
 *
 * @param field - Field name (default: 'produktBezeichnung')
 * @param header - Header text (default: 'Artikelbezeichnung')
 */
export function productNameColumn<T>(
  field: keyof T & string = 'produktBezeichnung' as keyof T & string,
  header: string = 'Artikelbezeichnung'
): DataGridColumn<T> {
  return {
    field,
    header,
    minWidth: 180,
    flex: 1,
    render: (value) => renderProductName(value)
  }
}

// ============================================
// Shared Supplier Columns
// ============================================
// Ready for use in new column definitions.
// Use these instead of manually defining supplier columns.

/**
 * Standard supplier column with icon and link
 *
 * @param field - Field name (default: 'supplierId')
 * @param header - Header text (default: 'Lieferant')
 */
export function supplierColumn<T>(
  field: keyof T & string = 'supplierId' as keyof T & string,
  header: string = 'Lieferant'
): DataGridColumn<T> {
  return {
    field,
    header,
    width: COLUMN_WIDTHS.companyGroup,
    type: 'copyableLink',
    copyableLink: {
      href: (row) => `/info/supplier/${(row as Record<string, unknown>)[field]}`,
      internal: true,
      entityIcon: 'supplier'
    }
  }
}

// ============================================
// Shared Date Columns
// ============================================
// Ready for use in new column definitions.
// Provides consistent date column styling with auto width.

/**
 * Standard date column with default width
 *
 * @param field - Field name
 * @param header - Header text
 */
export function dateColumn<T>(field: keyof T & string, header: string): DataGridColumn<T> {
  return {
    field,
    header,
    width: COLUMN_WIDTHS.date,
    type: 'date'
  }
}

// ============================================
// Permission Helper
// ============================================
// Use this helper to conditionally add permission-gated columns
// (e.g., cost price, margin) instead of manual splice() calls.

/**
 * Conditionally inserts a column based on permission.
 * Use this instead of manual splice() calls for cleaner code.
 *
 * @param columns - Array of columns to modify
 * @param column - Column to insert
 * @param hasPermission - Whether the user has permission
 * @param afterField - Field name after which to insert the column
 */
export function insertPermissionColumn<T>(
  columns: DataGridColumn<T>[],
  column: DataGridColumn<T>,
  hasPermission: boolean,
  afterField: string
): void {
  if (!hasPermission) return
  const index = columns.findIndex((c) => c.field === afterField)
  if (index !== -1) {
    columns.splice(index + 1, 0, column)
  } else {
    columns.push(column)
  }
}
