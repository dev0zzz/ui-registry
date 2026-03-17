/**
 * Entity Column Mappings
 *
 * Maps UnifiedSearch entity types to DataGrid column names.
 * Used by usePageShellSearchBridge to automatically sync filters.
 */

import type { SearchEntityType } from '@/components/atomic/atoms/EntityIcon'
import type { SearchResult } from './types'

// ============================================
// Types
// ============================================

/**
 * Defines how a UnifiedSearch entity type maps to AG Grid columns.
 * Used by useUnifiedSearchForGrid to automatically sync filters.
 */
export interface EntityColumnMapping {
  /** The entity type this mapping is for */
  entityType: SearchEntityType
  /** Column names in the grid filter state */
  columns: {
    /** Primary column name (required) */
    primary: string
    /** Secondary column for autocomplete variants (optional) */
    secondary?: string
  }
  /** Label shown in the grid filter UI */
  filterLabel: string
  /**
   * Converts a column value back to a SearchResult.
   * Used for controlled mode to reconstruct chips from grid state.
   * @param value - The filter value from grid state
   * @param lookupData - Optional lookup data for sublabels (e.g., ADM/IDM names)
   */
  toResultItem: (value: string, lookupData?: Array<{ key: string; value: string; azureId?: string }>) => SearchResult
}

// ============================================
// Default Mappings
// ============================================

/**
 * Default entity-to-column mappings for common entity types.
 * Can be overridden per-grid via customMappings option.
 */
export const DEFAULT_ENTITY_MAPPINGS: Record<SearchEntityType, EntityColumnMapping> = {
  customer: {
    entityType: 'customer',
    columns: { primary: 'customerId' },
    filterLabel: 'Kunden-Nr.',
    toResultItem: (value) => ({
      id: value,
      title: value,
      entityType: 'customer'
    })
  },

  adm: {
    entityType: 'adm',
    columns: { primary: 'adm', secondary: 'admAutocomplete' },
    filterLabel: 'ADM',
    toResultItem: (value, admData) => {
      const adm = admData?.find((a) => a.key === value)
      return {
        id: value,
        title: value,
        subtitle: adm?.value,
        entityType: 'adm'
      }
    }
  },

  idm: {
    entityType: 'idm',
    columns: { primary: 'idm', secondary: 'idmAutocomplete' },
    filterLabel: 'IDM',
    toResultItem: (value, idmData) => {
      const idm = idmData?.find((i) => i.key === value)
      return {
        id: value,
        title: value,
        subtitle: idm?.value,
        entityType: 'idm'
      }
    }
  },

  supplier: {
    entityType: 'supplier',
    columns: { primary: 'supplier', secondary: 'supplierAutocomplete' },
    filterLabel: 'Lieferant',
    toResultItem: (value) => ({
      id: value,
      title: value,
      entityType: 'supplier'
    })
  },

  product: {
    entityType: 'product',
    columns: { primary: 'id' },
    filterLabel: 'Artikelnummer',
    toResultItem: (value) => ({
      id: value,
      title: value,
      entityType: 'product'
    })
  },

  family: {
    entityType: 'family',
    columns: { primary: 'familyId' }, // Separate filter key for family (StartsWith on ProductId)
    filterLabel: 'Familien-Nr.',
    toResultItem: (value) => ({
      id: value,
      title: value,
      subtitle: 'Artikelfamilie',
      entityType: 'family'
    })
  },

  companyGroup: {
    entityType: 'companyGroup',
    columns: { primary: 'companyGroupID' },
    filterLabel: 'Konzern',
    toResultItem: (value) => ({
      id: value,
      title: value,
      entityType: 'companyGroup'
    })
  },

  contact: {
    entityType: 'contact',
    columns: { primary: 'searchText' },
    filterLabel: 'Kontakt',
    toResultItem: (value) => ({
      id: value,
      title: value,
      entityType: 'contact'
    })
  },

  freeText: {
    entityType: 'freeText',
    columns: { primary: 'searchText' },
    filterLabel: 'Suche',
    toResultItem: (value) => ({
      id: value,
      title: value,
      entityType: 'freeText'
    })
  },

  offer: {
    entityType: 'offer',
    columns: { primary: 'offerId' },
    filterLabel: 'Angebot',
    toResultItem: (value) => ({
      id: value,
      title: value,
      entityType: 'offer'
    })
  },

  contract: {
    entityType: 'contract',
    columns: { primary: 'contractId' },
    filterLabel: 'Auftrag',
    toResultItem: (value) => ({
      id: value,
      title: value,
      entityType: 'contract'
    })
  },

  order: {
    entityType: 'order',
    columns: { primary: 'orderId' },
    filterLabel: 'Bestellung',
    toResultItem: (value) => ({
      id: value,
      title: value,
      entityType: 'order'
    })
  },

  invoice: {
    entityType: 'invoice',
    columns: { primary: 'fakturenNummer' },
    filterLabel: 'Rechnungs-Nr.',
    toResultItem: (value) => ({
      id: value,
      title: value,
      entityType: 'invoice'
    })
  },

  salesOrder: {
    entityType: 'salesOrder',
    columns: { primary: 'auftragsNummer' },
    filterLabel: 'Auftrags-Nr.',
    toResultItem: (value) => ({
      id: value,
      title: value,
      entityType: 'salesOrder'
    })
  },

  deliveryNote: {
    entityType: 'deliveryNote',
    columns: { primary: 'lskNummer' },
    filterLabel: 'Lieferschein-Nr.',
    toResultItem: (value) => ({
      id: value,
      title: value,
      entityType: 'deliveryNote'
    })
  },

  campaign: {
    entityType: 'campaign',
    columns: { primary: 'campaignId' },
    filterLabel: 'Kampagne',
    toResultItem: (value) => ({
      id: value,
      title: value,
      entityType: 'campaign'
    })
  },

  employee: {
    entityType: 'employee',
    columns: { primary: 'employeeId' },
    filterLabel: 'Mitarbeiter',
    toResultItem: (value) => ({
      id: value,
      title: value,
      entityType: 'employee'
    })
  },

  pva: {
    entityType: 'pva',
    columns: { primary: 'productResponsible' },
    filterLabel: 'PVA',
    toResultItem: (value) => ({
      id: value,
      title: value,
      entityType: 'pva'
    })
  },

  department: {
    entityType: 'department',
    columns: { primary: 'departmentId' },
    filterLabel: 'Abteilung',
    toResultItem: (value) => ({
      id: value,
      title: value,
      entityType: 'department'
    })
  },

  supplierArticleNumber: {
    entityType: 'supplierArticleNumber',
    columns: { primary: 'productIdSupplier' },
    filterLabel: 'Lief.-Art.-Nr.',
    toResultItem: (value) => ({
      id: value,
      title: value,
      entityType: 'supplierArticleNumber'
    })
  },

  productNumber: {
    entityType: 'productNumber',
    columns: { primary: 'id' },
    filterLabel: 'Artikelnummer',
    toResultItem: (value) => ({
      id: value,
      title: value,
      entityType: 'productNumber'
    })
  }
}

// ============================================
// Helper Functions
// ============================================

/**
 * Gets the column mapping for a specific entity type.
 * @param entityType - The entity type to get mapping for
 * @param customMappings - Optional custom mappings to override defaults
 */
export function getEntityColumnMapping(
  entityType: SearchEntityType,
  customMappings?: Partial<Record<SearchEntityType, Partial<EntityColumnMapping>>>
): EntityColumnMapping {
  const defaultMapping = DEFAULT_ENTITY_MAPPINGS[entityType]
  const customMapping = customMappings?.[entityType]

  if (!customMapping) {
    return defaultMapping
  }

  return {
    ...defaultMapping,
    ...customMapping,
    columns: {
      ...defaultMapping.columns,
      ...customMapping.columns
    }
  }
}
