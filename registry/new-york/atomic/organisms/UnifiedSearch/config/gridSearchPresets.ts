/**
 * Grid Search Presets
 *
 * Configuration for how UnifiedSearch integrates with DataGrid filtering.
 * Maps search entity types to grid column names.
 */

import type { SearchEntityType } from '@/components/atomic/atoms/EntityIcon'
import { ResourceType } from '@/models/permissionType'

// ============================================
// Types
// ============================================

/**
 * Preset configuration for a grid's unified search.
 */
export interface GridSearchPreset {
  /** Entity types to enable for searching */
  entities: readonly SearchEntityType[]
  /** Column name for free-text search */
  freeTextColumn: string
  /** Placeholder text for search input */
  placeholder: string
  /** Permission level for ADM/IDM data (optional) */
  admIdmPermission?: ResourceType
}

// ============================================
// Presets
// ============================================

/**
 * Pre-configured search presets for common grid types.
 *
 * @example
 * ```tsx
 * const { component } = useUnifiedSearchForGrid({
 *   gridFilterState,
 *   ...GRID_SEARCH_PRESETS.customer,
 *   admData: mappedAdmNrs,
 *   idmData: mappedIdmNrs,
 * })
 * ```
 */
export const GRID_SEARCH_PRESETS = {
  /**
   * Customer grid preset - Search by customer, ADM, IDM, or company group.
   */
  customer: {
    entities: ['customer', 'adm', 'idm', 'companyGroup'] as const,
    freeTextColumn: 'searchText',
    placeholder: 'Suche...',
    admIdmPermission: 'Customer' as const
  },

  /**
   * Product grid preset - Search by product or supplier.
   */
  product: {
    entities: ['product', 'family', 'supplier', 'supplierArticleNumber'] as const,
    freeTextColumn: 'name',
    placeholder: 'Suche...'
  },

  /**
   * Product grid preset (no supplier) - Only search by product.
   * Use when supplier is already locked/filtered.
   */
  productOnly: {
    entities: ['product'] as const,
    freeTextColumn: 'name',
    placeholder: 'Suche...'
  },

  /**
   * Contact grid preset - Search by customer, ADM, or contact.
   */
  contact: {
    entities: ['customer', 'adm', 'contact'] as const,
    freeTextColumn: 'searchText',
    placeholder: 'Suche...',
    admIdmPermission: 'CustomerContact' as const
  },

  /**
   * Supplier grid preset - Search by supplier only.
   */
  supplier: {
    entities: ['supplier'] as const,
    freeTextColumn: 'searchText',
    placeholder: 'Suche...'
  },

  /**
   * Offer grid preset - Search by offer, customer, or ADM.
   */
  offer: {
    entities: ['offer', 'customer', 'adm'] as const,
    freeTextColumn: 'searchText',
    placeholder: 'Suche...',
    admIdmPermission: 'Customer' as const
  },

  /**
   * Offer position grid preset - Search by offer, customer, product, or ADM.
   */
  offerPosition: {
    entities: ['offer', 'customer', 'product', 'adm'] as const,
    freeTextColumn: 'searchText',
    placeholder: 'Suche...',
    admIdmPermission: 'Customer' as const
  },

  /**
   * Contract grid preset - Search by contract, customer, or ADM.
   */
  contract: {
    entities: ['contract', 'customer', 'adm'] as const,
    freeTextColumn: 'searchText',
    placeholder: 'Suche...',
    admIdmPermission: 'Customer' as const
  },

  /**
   * Sales grid preset - Search by customer, product, ADM, IDM, company group, invoice, salesOrder, deliveryNote.
   */
  sales: {
    entities: [
      'customer',
      'product',
      'adm',
      'idm',
      'companyGroup',
      'invoice',
      'salesOrder',
      'deliveryNote',
      'family'
    ] as const,
    freeTextColumn: 'searchText',
    placeholder: 'Suche...',
    admIdmPermission: 'Sales' as const
  },

  /**
   * Order grid preset - Search by order or supplier.
   */
  order: {
    entities: ['order', 'supplier'] as const,
    freeTextColumn: 'searchText',
    placeholder: 'Suche...'
  },

  /**
   * Sidebar grid preset - General purpose search for grids in sidebars.
   */
  sidebar: {
    entities: ['product', 'customer', 'supplier'] as const,
    freeTextColumn: 'searchText',
    placeholder: 'Suche...'
  },

  /**
   * Not sold grid preset - Products not sold to customers.
   */
  notSold: {
    entities: ['customer', 'product', 'supplier', 'adm', 'idm', 'family'] as const,
    freeTextColumn: 'searchText',
    placeholder: 'Suche...',
    admIdmPermission: 'Sales' as const
  },

  /**
   * Department grid preset - Free text only.
   */
  department: {
    entities: [] as const,
    freeTextColumn: 'searchText',
    placeholder: 'Suche...'
  },

  /**
   * Employee grid preset - Free text only.
   */
  employee: {
    entities: [] as const,
    freeTextColumn: 'searchText',
    placeholder: 'Suche...'
  },

  /**
   * Vertreterlager grid preset - Search by product, customer (Kundennummer-Lager), or ADM (Vertreter).
   */
  vertreterlager: {
    entities: ['product', 'customer', 'adm'] as const,
    freeTextColumn: 'name',
    placeholder: 'Artikel, Lager oder ADM suchen...',
    admIdmPermission: 'Customer' as const
  }
} as const satisfies Record<string, GridSearchPreset>

/**
 * Type for preset names.
 */
export type GridSearchPresetName = keyof typeof GRID_SEARCH_PRESETS

/**
 * Gets a preset by name.
 */
export function getGridSearchPreset(name: GridSearchPresetName): GridSearchPreset {
  return GRID_SEARCH_PRESETS[name]
}
