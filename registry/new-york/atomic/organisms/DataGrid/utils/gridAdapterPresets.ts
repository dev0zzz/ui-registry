/**
 * Grid Adapter Presets
 *
 * Standard configurations for common grid types.
 * Use these to ensure consistent behavior across all grids.
 *
 * @example
 * ```tsx
 * const fetcher = useMemo(
 *   () => createGridAdapter(
 *     gridService.productNotSold,
 *     createGridAdapterConfig('notSold', {
 *       staticFilters: { productId, customerId },
 *     })
 *   ),
 *   [productId, customerId]
 * )
 * ```
 */

import type { GridAdapterConfig } from './createGridAdapter'
import type { SearchEntityType } from '@/components/atomic/atoms/EntityIcon'
import type { DataGridSearchField } from '../types'
import { getDefaultYearFilter } from '@/utilities/date'
import { searchService } from '@/api/services/search.service'

/** Shared Date reference for default filter values (evaluated once at module init) */
const _now = new Date()

// ============================================
// Types
// ============================================

export type GridAdapterPreset =
  | 'sales'
  | 'notSold'
  | 'variants'
  | 'sets'
  | 'products'
  | 'customers'
  | 'suppliers'
  | 'contacts'
  | 'offers'
  | 'offerPositions'
  | 'contracts'
  | 'contractPositions'
  | 'orders'
  | 'purchasedProducts'
  | 'topProducts'
  | 'employees'
  | 'employeePresences'
  | 'employeeDocuments'
  | 'userChangeHistories'
  | 'campaignCustomers'
  | 'newCustomers'
  | 'departments'
  | 'admPerformance'
  | 'regionPerformance'
  | 'rmPerformance'
  | 'customerPrices'
  | 'customerDiscounts'
  | 'backlogs'
  | 'backlogPositions'
  | 'vertreterlager'
  | 'workhourTracking'
  | 'absences'
  | 'timeTypes'
  | 'nonWorkingDays'
  | 'dailyWorkSummary'
  | 'employeeContracts'
  | 'monthlyWorkSummary'
  | 'dailyWorkSummaryMatrix'
  | 'customerArticleRevenue'

/**
 * Preset configuration with metadata and entity detection settings
 */
interface GridAdapterPresetConfig extends Omit<GridAdapterConfig, 'staticFilters'> {
  /** Preset identifier */
  preset: GridAdapterPreset
  /** Description for documentation */
  description: string

  // Entity Detection Settings
  /** Which entity types can be detected and used as filters */
  filterableEntities?: SearchEntityType[]
  /** Preferred entity when input matches multiple patterns (e.g., 6 digits = customer vs supplier) */
  preferredEntity?: SearchEntityType
  /** Mapping: entityType → backend filter parameter name */
  entityFilterMapping?: Partial<Record<SearchEntityType, string>>
  /** Map frontend column names (camelCase) to backend column names (PascalCase) for sorting */
  sortColumnMapping?: Record<string, string>
  /** Multi-field search field definitions (replaces single search input) */
  multiFieldSearchFields?: DataGridSearchField[]
}

// ============================================
// Date Utilities
// ============================================

/**
 * Converts a Date to ISO date string (YYYY-MM-DD) for API requests.
 * This format is universally parsed by DateTime.TryParse() regardless of server locale.
 *
 * @param date - Date object to convert
 * @returns ISO date string in YYYY-MM-DD format
 */
function toIsoDateString(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

// ============================================
// Preset Definitions
// ============================================

/**
 * Standard adapter configurations for each grid type.
 *
 * Key decisions:
 * - searchParamName: 'searchText' for full-text search, 'name' for name-only, false for entity-filter-only
 * - defaultFilters: Applied BEFORE React state is synced (race condition fix)
 * - transformFilters: Normalizes filter values for backend API
 */
export const GRID_ADAPTER_PRESETS: Record<GridAdapterPreset, GridAdapterPresetConfig> = {
  // ----------------------------------------
  // Product Detail Tabs
  // ----------------------------------------

  sales: {
    preset: 'sales',
    description: 'Verkäufe-Grid (ProductDetail, CustomerDetail)',
    defaultSortColumn: 'datum',
    defaultSortDirection: 'desc',
    searchParamName: 'searchText',
    // Meilisearch progressive enrichment
    useMeilisearchForFreeText: true,
    progressiveEnrichment: true,
    meilisearchGridSearchFn: searchService.searchSalesGrid,
    meilisearchFilterMapping: {
      Origin: 'origin',
      Adm: 'adm',
      SupplierId: 'supplierId',
      ArtikelNummer: 'artikelNummer',
      Id: 'id',
      Idm: 'idm',
      AuftragsNummer: 'auftragsNummer',
      FakturenNummer: 'fakturenNummer',
      LskNummer: 'lskNummer',
    },
    meilisearchSortableColumns: ['Datum', 'Umsatz', 'Menge', 'Preis', 'CustomerId'],
    sqlOnlyFilterKeys: ['companyGroupId', 'familyId', 'printMediaIds', 'productName'],
    // Entity Detection - all entities that can be filtered in sales grid
    filterableEntities: [
      'product',
      'customer',
      'adm',
      'idm',
      'companyGroup',
      'invoice',
      'salesOrder',
      'deliveryNote',
      'supplier',
      'family'
    ],
    preferredEntity: 'idm', // Bei 1-3 Ziffern: IDM > Supplier
    entityFilterMapping: {
      product: 'artikelNummer',
      customer: 'id',
      adm: 'admId',
      idm: 'idmId',
      companyGroup: 'companyGroupId',
      invoice: 'fakturenNummer',
      salesOrder: 'auftragsNummer',
      deliveryNote: 'lskNummer',
      supplier: 'supplierId',
      family: 'familyId'
    },
    multiFieldSearchFields: [
      { id: 'freitext', label: 'Suche', entityType: 'product' as SearchEntityType, isFreeText: true, width: 'wide' as const, placeholder: '..' },
      { id: 'artikelNr', label: 'Art.-Nr.', entityType: 'product' as SearchEntityType, width: 'medium' as const, filterKey: 'artikelNummer', placeholder: '..' },
      { id: 'kundeNr', label: 'Kunde', entityType: 'customer' as SearchEntityType, width: 'medium' as const, filterKey: 'id', placeholder: '..' },
      { id: 'familie', label: 'Fam.', entityType: 'family' as SearchEntityType, width: 'narrow' as const, filterKey: 'familyId', placeholder: '..', searchEntities: ['family'] as SearchEntityType[] },
      { id: 'adm', label: 'ADM', entityType: 'adm' as SearchEntityType, width: 'medium' as const, filterKey: 'admId', placeholder: '..' },
      { id: 'idm', label: 'IDM', entityType: 'idm' as SearchEntityType, width: 'medium' as const, filterKey: 'idmId', placeholder: '..' },
      { id: 'auftrag', label: 'Auftrag', entityType: 'salesOrder' as SearchEntityType, width: 'narrow' as const, filterKey: 'auftragsNummer', placeholder: '..' },
      { id: 'faktura', label: 'Faktura', entityType: 'invoice' as SearchEntityType, width: 'narrow' as const, filterKey: 'fakturenNummer', placeholder: '..' },
      { id: 'lsk', label: 'LSK', entityType: 'deliveryNote' as SearchEntityType, width: 'narrow' as const, filterKey: 'lskNummer', placeholder: '..' },
    ] satisfies DataGridSearchField[],
    // Map frontend column names (camelCase) to backend column names (PascalCase)
    sortColumnMapping: {
      datum: 'Datum',
      artikelNummer: 'ArtikelNummer',
      productName: 'ProductName',
      auftragsNummer: 'AuftragsNummer',
      customerId: 'CustomerId',
      name: 'Name',
      menge: 'Menge',
      preis: 'Preis',
      rabatt: 'Rabatt',
      umsatz: 'Umsatz',
      fakturenNummer: 'FakturenNummer',
      lskNummer: 'LskNummer',
      origin: 'Origin',
      adm: 'Adm',
      idm: 'Idm',
      region: 'Region',
      salesGroup: 'SalesGroup',
      inventory: 'Inventory'
    },
    // Default filters for race condition prevention - ensures first API call has valid year
    defaultFilters: {
      year: getDefaultYearFilter(),
      month: '00', // "Alle" Monate
      origin: '' // "Alle" Herkunft
    },
    // Use PascalCase parameter names as defined in swagger.json for /api/SalesGrid/GetAllPaged
    transformFilters: (filters) => ({
      // Date/Origin filters
      Year: String(filters.year || ''),
      Month: String(filters.month || '00'),
      Origin: filters.origin === 'Alle' ? '' : String(filters.origin || ''),
      // Entity filters - PascalCase as per Backend
      ArtikelNummer: filters.artikelNummer ? String(filters.artikelNummer) : '',
      Id: filters.id ? String(filters.id) : '',
      Adm: filters.admId ? String(filters.admId) : '',
      Idm: filters.idmId ? String(filters.idmId) : '',
      SupplierId: filters.supplierId ? String(filters.supplierId) : '',
      CompanyGroupId: filters.companyGroupId ? String(filters.companyGroupId) : '',
      FakturenNummer: filters.fakturenNummer ? String(filters.fakturenNummer) : '',
      AuftragsNummer: filters.auftragsNummer ? String(filters.auftragsNummer) : '',
      LskNummer: filters.lskNummer ? String(filters.lskNummer) : '',
      FamilyId: filters.familyId ? String(filters.familyId) : '',
      // Region (AGR) filter - comma-separated for multiselect
      Region: filters.region ? String(filters.region) : '',
      // SalesGroup (VKG) filter - comma-separated for multiselect
      SalesGroup: filters.salesGroup ? String(filters.salesGroup) : '',
      // PrintMedia filter - split comma-separated string into array for ASP.NET Core binding
      ...(filters.printMediaIds ? { printMediaIds: String(filters.printMediaIds).split(',').filter(Boolean) } : {})
    })
  },

  notSold: {
    preset: 'notSold',
    description: 'Nicht-Verkauft-Grid (ProductDetail, CustomerDetail, SupplierDetail)',
    defaultSortColumn: 'lastPurchaseDate',
    defaultSortDirection: 'desc',
    searchParamName: 'searchText', // Backend: SearchText parameter
    // Entity Detection - Customer-fokussiert
    filterableEntities: ['product', 'customer', 'supplier', 'adm', 'idm', 'family'],
    preferredEntity: 'customer', // Bei 6 Ziffern: Kunde > Lieferant
    entityFilterMapping: {
      product: 'productId',
      customer: 'customerId',
      supplier: 'supplierId',
      adm: 'admId',
      idm: 'idmId',
      family: 'familyId'
    },
    // Map frontend column names (camelCase) to backend column names (PascalCase)
    sortColumnMapping: {
      id: 'Id',
      customerName: 'CustomerName',
      productId: 'ProductId',
      productName: 'ProductName',
      lastPurchaseDate: 'LastPurchaseDate',
      supplierId: 'SupplierId',
      supplierName: 'SupplierName',
      adm: 'Adm',
      idm: 'Idm',
      salesGroup: 'SalesGroup',
      region: 'Region',
      currentYear: 'CurrentYear',
      lastYear: 'LastYear',
      twoYearsAgo: 'TwoYearsAgo',
      updatedAt: 'UpdatedAt'
    },
    // Critical: defaultFilters fix race condition
    defaultFilters: {
      status: 'Ausstehend',
      months: '6M'
    },
    transformFilters: (filters) => ({
      status: filters.status === 'Alle' ? '' : String(filters.status || 'Ausstehend'),
      months: String(filters.months || '6M'),
      showVKGroups: filters.showVKGroups === true ? 'true' : 'false',
      fetchAllData: filters.fetchAllData === true ? 'true' : 'false',
      // Entity filters from UnifiedSearch
      ...(filters.productId ? { productId: String(filters.productId) } : {}),
      ...(filters.customerId ? { customerId: String(filters.customerId) } : {}),
      ...(filters.supplierId ? { supplierId: String(filters.supplierId) } : {}),
      ...(filters.familyId ? { familyId: String(filters.familyId) } : {}),
      ...(filters.admId ? { Adm: String(filters.admId) } : {}), // Backend expects "Adm"
      ...(filters.idmId ? { Idm: String(filters.idmId) } : {}), // Backend expects "Idm"
      // PrintMedia filter - split comma-separated string into array for ASP.NET Core binding
      ...(filters.printMediaIds ? { printMediaIds: String(filters.printMediaIds).split(',').filter(Boolean) } : {})
    }),
    multiFieldSearchFields: [
      { id: 'freitext',  label: 'Suche',    entityType: 'product' as SearchEntityType,  isFreeText: true, width: 'wide' as const,   placeholder: '..' },
      { id: 'artikelNr', label: 'Art.-Nr.', entityType: 'product' as SearchEntityType,  width: 'medium' as const, filterKey: 'productId',  placeholder: '..', searchEntities: ['product'] as SearchEntityType[] },
      { id: 'kundeNr',   label: 'Kunde',    entityType: 'customer' as SearchEntityType, width: 'medium' as const, filterKey: 'customerId', placeholder: '..', searchEntities: ['customer'] as SearchEntityType[] },
      { id: 'lieferant', label: 'Lief.',    entityType: 'supplier' as SearchEntityType, width: 'medium' as const, filterKey: 'supplierId', placeholder: '..', searchEntities: ['supplier'] as SearchEntityType[] },
      { id: 'familie',   label: 'Fam.',     entityType: 'family' as SearchEntityType,   width: 'narrow' as const, filterKey: 'familyId',   placeholder: '..', searchEntities: ['family'] as SearchEntityType[] },
      { id: 'adm',       label: 'ADM',      entityType: 'adm' as SearchEntityType,      width: 'medium' as const, filterKey: 'admId',      placeholder: '..' },
      { id: 'idm',       label: 'IDM',      entityType: 'idm' as SearchEntityType,      width: 'medium' as const, filterKey: 'idmId',      placeholder: '..' },
    ] satisfies DataGridSearchField[],
  },

  variants: {
    preset: 'variants',
    description: 'Varianten-Grid (ProductDetail) - nur Entity-Filter, keine Textsuche',
    defaultSortColumn: 'id',
    defaultSortDirection: 'asc',
    searchParamName: false, // Entity-filter only, no free-text search
    // Entity Detection - Product only
    filterableEntities: ['product'],
    preferredEntity: 'product',
    entityFilterMapping: {
      product: 'id'
    },
    // Map frontend column names (camelCase) to backend column names (PascalCase)
    sortColumnMapping: {
      id: 'Id',
      name: 'Name',
      status: 'Status',
      property: 'Property',
      property2: 'Property2',
      availableAmount: 'AvailableAmount',
      orderedAmount: 'OrderedAmount'
    },
    defaultFilters: {
      status: 'Aktiv'
    },
    transformFilters: (filters) => ({
      status: filters.status === 'Alle' ? '' : String(filters.status || 'Aktiv'),
      // id filter from UnifiedSearch entity selection
      ...(filters.id ? { id: String(filters.id) } : {})
    })
  },

  sets: {
    preset: 'sets',
    description: 'Satzbestandteile-Grid (ProductDetail) - nur Entity-Filter, keine Textsuche',
    defaultSortColumn: 'id',
    defaultSortDirection: 'asc',
    searchParamName: false, // Entity-filter only, no free-text search
    // Entity Detection - Product only
    filterableEntities: ['product'],
    preferredEntity: 'product',
    entityFilterMapping: {
      product: 'id'
    },
    // Map frontend column names (camelCase) to backend column names (PascalCase)
    sortColumnMapping: {
      id: 'Id',
      name: 'Name',
      productAmountInSet: 'ProductAmountInSet',
      availableAmount: 'AvailableAmount',
      orderedAmount: 'OrderedAmount',
      neededStockDifference: 'NeededStockDifference',
      status: 'Status'
    },
    defaultFilters: {
      status: 'Aktiv'
    },
    transformFilters: (filters) => ({
      status: filters.status === 'Alle' ? '' : String(filters.status || 'Aktiv'),
      // id filter from UnifiedSearch entity selection
      ...(filters.id ? { id: String(filters.id) } : {})
    })
  },

  // ----------------------------------------
  // Info Page Tabs
  // ----------------------------------------

  products: {
    preset: 'products',
    description: 'Artikel-Stammdaten-Grid (Info Page)',
    defaultSortColumn: 'createdAt',
    defaultSortDirection: 'desc',
    searchParamName: 'name',
    progressiveEnrichment: true,
    // Meilisearch: typo-tolerant, relevance-ranked free-text search
    useMeilisearchForFreeText: true,
    // All filters now go through Meilisearch (printMediaIds indexed as array field)
    sqlOnlyFilterKeys: [],
    meilisearchSortableColumns: ['Id', 'Name'],
    meilisearchFilterMapping: {
      ProductIdSupplier: 'productIdSupplier',
      CreatedAt: 'createdAt',
      id: 'id'
    },
    // Entity Detection - Product + Supplier + Family + PVA
    filterableEntities: ['product', 'family', 'supplier', 'supplierArticleNumber', 'pva'],
    preferredEntity: 'product', // 7 Ziffern = Artikel
    entityFilterMapping: {
      product: 'id',
      supplier: 'supplier',
      family: 'familyId', // Must match transformFilters input key (familyId → artFamilyCd)
      supplierArticleNumber: 'productIdSupplier',
      pva: 'productResponsible'
    },
    // Multi-Field Search: individual labeled inputs instead of single search bar
    // Name field: pure Meilisearch free-text search (e.g. "Hammer")
    // Art.-Nr. field: autocomplete on product IDs via StartsWith filter
    multiFieldSearchFields: [
      { id: 'artikelname', label: 'ANR-Name', placeholder: '...', width: 'wide' as const, isFreeText: true, entityType: 'product' as const, searchEntities: ['product'] as SearchEntityType[] },
      { id: 'artikelnr', label: 'Art.-Nr.', placeholder: '..', width: 'medium' as const, entityType: 'product' as const, searchEntities: ['product'] as SearchEntityType[], filterKey: 'id' },
      { id: 'familie', label: 'Fam.', placeholder: '..', width: 'narrow' as const, entityType: 'family' as const, searchEntities: ['family'] as SearchEntityType[], filterKey: 'familyId' },
      { id: 'lieferant', label: 'Lief.', placeholder: '..', width: 'medium' as const, entityType: 'supplier' as const, searchEntities: ['supplier'] as SearchEntityType[], filterKey: 'supplier' },
      { id: 'liefArtNr', label: 'L.A.Nr.', placeholder: '..', width: 'medium' as const, entityType: 'supplierArticleNumber' as const, searchEntities: ['supplierArticleNumber'] as SearchEntityType[], filterKey: 'productIdSupplier' },
      { id: 'pva', label: 'PVA', placeholder: '..', width: 'narrow' as const, entityType: 'pva' as const, searchEntities: ['pva'] as SearchEntityType[], filterKey: 'productResponsible' },
      { id: 'besteller', label: 'Best.', placeholder: '..', width: 'narrow' as const, entityType: 'pva' as const, searchEntities: ['pva'] as SearchEntityType[], filterKey: 'besteller' },
    ],
    // Map frontend column names (camelCase) to backend column names (PascalCase)
    sortColumnMapping: {
      id: 'Id',
      name: 'Name',
      status: 'Status',
      inventory: 'Inventory',
      neededStockDifference: 'NeededStockDifference',
      ordered: 'Ordered',
      supplierId: 'SupplierId',
      gross: 'Gross',
      roa: 'Roa',
      aRoa: 'ARoa',
      discounted: 'Discounted',
      catalog: 'Catalog',
      sellStatus: 'SellStatus',
      orderStatus: 'OrderStatus',
      lastMonth: 'LastMonth',
      currentYear: 'CurrentYear',
      familyNumber: 'FamilyNumber',
      family: 'Family',
      last12MonthIncome: 'Last12MonthIncome',
      last12MonthMargin: 'Last12MonthMargin',
      createdAt: 'CreatedAt'
    },
    defaultFilters: {
      status: 'Aktiv',
      inventoryStatus: 'Alle'
    },
    transformFilters: (filters) => ({
      // Backend requires both status and inventoryStatus to be present
      // 'Alle' means no filter, but must still be sent (unlike other grids that use '' for no filter)
      status: String(filters.status || 'Aktiv'),
      inventoryStatus: String(filters.inventoryStatus || 'Alle'),
      // Entity filters from UnifiedSearch
      // Note: useUnifiedSearchGrid sets filterKey 'id' for product and 'supplier' for supplier
      ...(filters.id ? { id: String(filters.id) } : {}),
      ...(filters.supplier ? { supplier: String(filters.supplier) } : {}),
      ...(filters.productIdSupplier ? { ProductIdSupplier: String(filters.productIdSupplier) } : {}),
      // PrintMedia filter - split comma-separated string into array for ASP.NET Core binding
      ...(filters.printMediaIds ? { printMediaIds: String(filters.printMediaIds).split(',').filter(Boolean) } : {}),
      // CreatedAt Jahr-Filter (z.B. "2026" → nur Artikel aus diesem Jahr)
      ...(filters.createdAt ? { CreatedAt: String(filters.createdAt) } : {}),
      // PVA (Produktverantwortlicher) - Rs2-Kürzel
      ...(filters.productResponsible ? { productResponsible: String(filters.productResponsible) } : {}),
      // Besteller-Kürzel
      ...(filters.besteller ? { besteller: String(filters.besteller) } : {}),
      // Family filter from multi-field search (exact match on artFamilyCd in Meilisearch)
      ...(filters.familyId ? { artFamilyCd: String(filters.familyId) } : {})
    })
  },

  customers: {
    preset: 'customers',
    description: 'Kunden-Stammdaten-Grid (Info Page)',
    defaultSortColumn: 'id',
    defaultSortDirection: 'asc',
    searchParamName: 'searchText', // Backend: SearchText parameter
    // Meilisearch: typo-tolerant, relevance-ranked free-text search
    useMeilisearchForFreeText: true,
    progressiveEnrichment: true,
    meilisearchGridSearchFn: searchService.searchCustomersGrid,
    meilisearchFilterMapping: {
      status: 'status',
      Adm: 'adm',
      Idm: 'idm',
      Country: 'country'
    },
    meilisearchSortableColumns: ['Id', 'CustomerName', 'City', 'CurrentYearIncome', 'LastYearIncome'],
    // SQL-only filters: Meilisearch can't handle these → forces SQL path when active
    sqlOnlyFilterKeys: ['companyGroupId', 'level', 'state', 'createdAt', 'saleStatus', 'flagStatus', 'customerAdress', 'showAll'],
    // Entity Detection - Customer + ADM + IDM + CompanyGroup
    filterableEntities: ['customer', 'adm', 'idm', 'companyGroup'],
    preferredEntity: 'customer',
    entityFilterMapping: {
      customer: 'customerId', // Backend: CustomerId (see CustommerGridRequest)
      adm: 'admId', // Backend: Adm (see GridRequest.cs)
      idm: 'idmId', // Backend: Idm (see GridRequest.cs)
      companyGroup: 'companyGroupId' // Backend: CompanyGroupId (55*er Konzern-Nummern)
    },
    // Map frontend column names (camelCase) to backend column names (PascalCase)
    sortColumnMapping: {
      id: 'Id',
      customerName: 'CustomerName',
      adm: 'Adm',
      idm: 'Idm',
      region: 'Region',
      salesGroup: 'SalesGroup',
      branch: 'Branch',
      street: 'Street',
      postalCode: 'PostalCode',
      city: 'City',
      companyGroupId: 'CompanyGroupId',
      currentYearIncome: 'CurrentYearIncome',
      lastYearIncome: 'LastYearIncome',
      creationDate: 'CreationDate',
      contactsCount: 'ContactsCount',
      status: 'Status'
    },
    defaultFilters: {
      status: 'Aktiv',
      flagStatus: 'Nicht Ignoriert'
    },
    transformFilters: (filters) => ({
      // Always send status parameter for consistency with backend expectations
      status: String(filters.status || 'Aktiv'),
      // ShowAll: wenn checkbox aktiv, true senden; sonst false (damit ADM-Filter funktioniert)
      ShowAll: filters.showAll === true ? 'true' : 'false',
      // Level filter (Stufe) - Backend: Level parameter
      ...(filters.level ? { Level: String(filters.level) } : {}),
      // State filter (Bundesland) - Backend: State parameter
      ...(filters.state ? { State: String(filters.state) } : {}),
      // CreatedAt filter (Kunde seit) - Backend: CreatedAt parameter
      // Value is comma-separated years, send as-is
      ...(filters.createdAt ? { CreatedAt: String(filters.createdAt) } : {}),
      // SaleStatus filter - Backend: SaleStatus parameter
      ...(filters.saleStatus && filters.saleStatus !== 'Alle' ? { SaleStatus: String(filters.saleStatus) } : {}),
      // FlagStatus filter - Backend: FlagStatus parameter
      ...(filters.flagStatus && filters.flagStatus !== 'Alle' ? { FlagStatus: String(filters.flagStatus) } : {}),
      // CustomerAdress filter - Backend: CustomerAdress parameter
      ...(filters.customerAdress ? { CustomerAdress: String(filters.customerAdress) } : {}),
      // Entity filters from UnifiedSearch
      ...(filters.customerId ? { CustomerId: String(filters.customerId) } : {}),
      ...(filters.admId ? { Adm: String(filters.admId) } : {}),
      ...(filters.idmId ? { Idm: String(filters.idmId) } : {}),
      ...(filters.companyGroupId ? { CompanyGroupId: String(filters.companyGroupId) } : {})
    }),
    multiFieldSearchFields: [
      { id: 'freitext',  label: 'Suche',    entityType: 'customer' as SearchEntityType,     isFreeText: true, width: 'wide' as const,   placeholder: '..' },
      { id: 'kundeNr',   label: 'Kunde',    entityType: 'customer' as SearchEntityType,     width: 'medium' as const, filterKey: 'customerId',     placeholder: '..', searchEntities: ['customer'] as SearchEntityType[] },
      { id: 'konzernNr', label: 'Konzern',  entityType: 'companyGroup' as SearchEntityType, width: 'medium' as const, filterKey: 'companyGroupId', placeholder: '..', searchEntities: ['companyGroup'] as SearchEntityType[] },
      { id: 'adm',       label: 'ADM',      entityType: 'adm' as SearchEntityType,          width: 'medium' as const, filterKey: 'admId',          placeholder: '..' },
      { id: 'idm',       label: 'IDM',      entityType: 'idm' as SearchEntityType,          width: 'medium' as const, filterKey: 'idmId',          placeholder: '..' },
    ] satisfies DataGridSearchField[],
  },

  suppliers: {
    preset: 'suppliers',
    description: 'Lieferanten-Stammdaten-Grid (Info Page)',
    defaultSortColumn: 'id',
    defaultSortDirection: 'asc',
    searchParamName: 'searchText', // Backend: SearchText parameter
    // Meilisearch: typo-tolerant, relevance-ranked free-text search
    useMeilisearchForFreeText: true,
    progressiveEnrichment: true,
    meilisearchGridSearchFn: searchService.searchSuppliersGrid,
    meilisearchFilterMapping: {
      status: 'status',
      Country: 'country'
    },
    meilisearchSortableColumns: ['Id', 'Name', 'City'],
    // No SQL-only filters for suppliers currently
    sqlOnlyFilterKeys: [],
    // Entity Detection - Supplier ID filter (Backend: Id parameter)
    filterableEntities: ['supplier'],
    preferredEntity: 'supplier',
    entityFilterMapping: {
      supplier: 'id' // Backend: Id parameter
    },
    // Map frontend column names (camelCase) to backend column names (PascalCase)
    sortColumnMapping: {
      id: 'Id',
      name: 'Name',
      kurzname: 'Kurzname',
      street: 'Street',
      postalCode: 'PostalCode',
      city: 'City',
      responsible: 'Responsible',
      besteller: 'Besteller',
      status: 'Status',
      currentYearIncome: 'CurrentYearIncome'
    },
    defaultFilters: {
      status: 'Aktiv'
    },
    transformFilters: (filters) => ({
      // Always send status parameter for consistency with backend expectations
      status: String(filters.status || 'Aktiv'),
      // Entity filter from UnifiedSearch
      ...(filters.id ? { Id: String(filters.id) } : {})
    }),
    multiFieldSearchFields: [
      { id: 'freitext', label: 'Suche',     entityType: 'supplier' as SearchEntityType, isFreeText: true, width: 'wide' as const,   placeholder: '..' },
      { id: 'liefNr',   label: 'Lief.-Nr.', entityType: 'supplier' as SearchEntityType, width: 'medium' as const, filterKey: 'id', placeholder: '..', searchEntities: ['supplier'] as SearchEntityType[] },
    ] satisfies DataGridSearchField[],
  },

  contacts: {
    preset: 'contacts',
    description: 'Kontaktpersonen-Grid (Info Page)',
    defaultSortColumn: 'id',
    defaultSortDirection: 'asc',
    searchParamName: 'searchText',
    // Entity Detection - ADM only (Backend nutzt SearchText und Adm für Filterung)
    filterableEntities: ['adm'],
    preferredEntity: 'adm',
    entityFilterMapping: {
      adm: 'admId'
    },
    // Map frontend column names (camelCase) to backend column names (PascalCase)
    sortColumnMapping: {
      id: 'Id',
      vtr: 'Vtr',
      adrNr: 'AdrNr',
      adrName: 'AdrName',
      name: 'Name',
      anspEmail: 'AnspEmail',
      anspTel: 'AnspTel',
      anspFunktion: 'AnspFunktion',
      anspAbteilung: 'AnspAbteilung'
    },
    // No defaultFilters for contacts
    transformFilters: (filters) => ({
      ...(filters.status && filters.status !== 'Alle' ? { Status: String(filters.status) } : {}),
      ...(filters.hasEmail === true || filters.hasEmail === 'true' ? { HasEmail: 'true' } : {}),
      ...(filters.hasPhone === true || filters.hasPhone === 'true' ? { HasPhone: 'true' } : {}),
      ...(filters.funktion ? { Funktion: String(filters.funktion) } : {}),
      ...(filters.abteilung ? { Abteilung: String(filters.abteilung) } : {}),
      ...(filters.admId ? { Adm: String(filters.admId) } : {})
    }),
    multiFieldSearchFields: [
      { id: 'freitext', label: 'Suche', entityType: 'customer' as SearchEntityType, isFreeText: true, width: 'wide' as const, placeholder: '..' },
      { id: 'adm',      label: 'ADM',   entityType: 'adm' as SearchEntityType,      width: 'medium' as const, filterKey: 'admId', placeholder: '..' },
    ] satisfies DataGridSearchField[],
  },

  // ----------------------------------------
  // Other Grids
  // ----------------------------------------

  offers: {
    preset: 'offers',
    description: 'Angebote-Grid (SpiralOffers)',
    defaultSortColumn: 'aufkDtauftrag',
    defaultSortDirection: 'desc',
    searchParamName: 'searchText',
    // Meilisearch: typo-tolerant, relevance-ranked free-text search
    useMeilisearchForFreeText: true,
    progressiveEnrichment: true,
    meilisearchGridSearchFn: searchService.searchOffersGrid,
    meilisearchFilterMapping: {
      Adm: 'adm',
      Idm: 'idm',
      adrNr: 'adrNr',
      offerId: 'offerId',
    },
    meilisearchSortableColumns: ['Id', 'AufkDtauftrag', 'AngebotWert', 'AuftragWert'],
    // SQL-only filters: date range, status — Meilisearch can't handle these
    sqlOnlyFilterKeys: ['dateFrom', 'dateTo', 'status'],
    // Entity Detection - Customer + ADM + IDM + Offer
    filterableEntities: ['customer', 'adm', 'idm', 'offer'],
    preferredEntity: 'customer',
    entityFilterMapping: {
      customer: 'adrNr',
      adm: 'admId',
      idm: 'idmId',
      offer: 'offerId'
    },
    // Multi-Field Search: AN-Nr./Kunde flex to fill space, ADM/IDM stay compact
    multiFieldSearchFields: [
      { id: 'angebotNr', label: 'AN-Nr.', placeholder: '..', width: 'wide' as const, entityType: 'offer' as const, searchEntities: ['offer'] as SearchEntityType[], filterKey: 'offerId' },
      { id: 'kundeNr', label: 'Kunde', placeholder: '..', width: 'wide' as const, entityType: 'customer' as const, searchEntities: ['customer'] as SearchEntityType[], filterKey: 'adrNr' },
      { id: 'adm', label: 'ADM', placeholder: '..', width: 'medium' as const, entityType: 'adm' as const, searchEntities: ['adm'] as SearchEntityType[], filterKey: 'admId' },
      { id: 'idm', label: 'IDM', placeholder: '..', width: 'medium' as const, entityType: 'idm' as const, searchEntities: ['idm'] as SearchEntityType[], filterKey: 'idmId' },
    ],
    // Map frontend column names (camelCase) to backend column names (PascalCase)
    sortColumnMapping: {
      id: 'Id',
      aufkDtauftrag: 'AufkDtauftrag',
      aufkKzangebot: 'AufkKzangebot',
      angebotWert: 'AngebotWert',
      auftragWert: 'AuftragWert',
      auftragNr: 'AuftragNr',
      validTo: 'ValidTo',
      adm: 'Adm',
      idm: 'Idm',
      region: 'Region',
      salesGroup: 'SalesGroup',
      adrNr: 'AdrNr',
      positionCount: 'PositionCount'
    },
    // Default date range: last year to today (required by backend)
    // IMPORTANT: Use ISO format (YYYY-MM-DD) for universal DateTime.TryParse() compatibility
    defaultFilters: {
      dateFrom: (() => {
        const date = new Date()
        date.setFullYear(date.getFullYear() - 1)
        return toIsoDateString(date)
      })(),
      dateTo: toIsoDateString(new Date())
    },
    transformFilters: (filters) => ({
      status: filters.status === 'Alle' ? '' : String(filters.status || ''),
      // Date filters - REQUIRED by backend to avoid SqlDateTime overflow
      dateFrom: String(filters.dateFrom || ''),
      dateTo: String(filters.dateTo || ''),
      // Entity filters - adrNr for customer, Adm/Idm via filter params, offerId for offer
      ...(filters.adrNr ? { adrNr: String(filters.adrNr) } : {}),
      ...(filters.admId ? { Adm: String(filters.admId) } : {}),
      ...(filters.idmId ? { Idm: String(filters.idmId) } : {}),
      ...(filters.offerId ? { offerId: String(filters.offerId) } : {})
    })
  },

  offerPositions: {
    preset: 'offerPositions',
    description: 'Angebots-Positionen Grid (SpiralOffers List)',
    defaultSortColumn: 'aufkNr',
    defaultSortDirection: 'desc',
    searchParamName: 'searchText',
    // Entity Detection - ADM, product, customer as dedicated filters
    filterableEntities: ['adm', 'product', 'customer'],
    preferredEntity: 'adm',
    entityFilterMapping: {
      adm: 'admId',
      product: 'artNr',
      customer: 'adrNr'
    },
    // Map frontend column names (camelCase) to backend column names (PascalCase)
    sortColumnMapping: {
      aufkNr: 'AufkNr',
      id: 'Id',
      artNr: 'ArtNr',
      produktBezeichnung: 'ProduktBezeichnung',
      adrNr: 'AdrNr',
      aufpMenge: 'AufpMenge',
      aufpPreis: 'AufpPreis',
      aufpRabatt1: 'AufpRabatt1',
      aufpPreis2: 'AufpPreis2',
      aufpDtanlag: 'AufpDtanlag',
      aufkWert: 'AufkWert'
    },
    // Default date range: last year to today (required by backend)
    // IMPORTANT: Use ISO format (YYYY-MM-DD) for universal DateTime.TryParse() compatibility
    defaultFilters: {
      dateFrom: (() => {
        const date = new Date()
        date.setFullYear(date.getFullYear() - 1)
        return toIsoDateString(date)
      })(),
      dateTo: toIsoDateString(new Date())
    },
    transformFilters: (filters) => ({
      status: filters.status === 'Alle' ? '' : String(filters.status || ''),
      // Date filters - REQUIRED by backend to avoid SqlDateTime overflow
      dateFrom: String(filters.dateFrom || ''),
      dateTo: String(filters.dateTo || ''),
      // Entity filters
      ...(filters.admId ? { Adm: String(filters.admId) } : {}),
      ...(filters.artNr ? { ArtNr: String(filters.artNr) } : {}),
      ...(filters.adrNr ? { AdrNr: String(filters.adrNr) } : {})
    }),
    multiFieldSearchFields: [
      { id: 'freitext',  label: 'Suche',     entityType: 'offer' as SearchEntityType,    isFreeText: true, width: 'wide' as const, placeholder: '..' },
      { id: 'artikelNr', label: 'Art.-Nr.',   entityType: 'product' as SearchEntityType,  width: 'medium' as const, filterKey: 'artNr', placeholder: '..' },
      { id: 'kundeNr',   label: 'Kunde',      entityType: 'customer' as SearchEntityType, width: 'medium' as const, filterKey: 'adrNr', placeholder: '..' },
      { id: 'adm',       label: 'ADM',        entityType: 'adm' as SearchEntityType,      width: 'medium' as const, filterKey: 'admId', placeholder: '..' },
    ] satisfies DataGridSearchField[],
  },

  contracts: {
    preset: 'contracts',
    description: 'Aufträge-Grid (Contracts)',
    defaultSortColumn: 'auftragsDatum',
    defaultSortDirection: 'desc',
    searchParamName: 'searchText',
    // Meilisearch: typo-tolerant, relevance-ranked free-text search
    useMeilisearchForFreeText: true,
    progressiveEnrichment: true,
    meilisearchGridSearchFn: searchService.searchContractsGrid,
    meilisearchFilterMapping: {
      Adm: 'adm',
      Idm: 'idm',
      Origin: 'origin',
    },
    meilisearchSortableColumns: ['Id', 'CreatedAt', 'ContractValue'],
    // SQL-only filters: date range, status, adrNr — Meilisearch can't handle these
    sqlOnlyFilterKeys: ['dateFrom', 'dateTo', 'adrNr', 'status'],
    // Entity Detection - Customer + ADM + IDM
    filterableEntities: ['customer', 'adm', 'idm'],
    preferredEntity: 'customer',
    entityFilterMapping: {
      customer: 'adrNr', // Backend: ContractsGridRequest.AdrNr
      adm: 'admId',
      idm: 'idmId'
    },
    // Map frontend column names (camelCase) to backend column names (PascalCase)
    sortColumnMapping: {
      createdAt: 'CreatedAt',
      id: 'Id',
      type: 'Type',
      origin: 'Origin',
      customerNr: 'CustomerNr',
      customerName: 'CustomerName',
      adm: 'Adm',
      idm: 'Idm',
      region: 'Region',
      salesGroup: 'SalesGroup',
      positionCount: 'PositionCount',
      orderReference: 'OrderReference',
      approvalStatus: 'ApprovalStatus',
      contractValue: 'ContractValue',
      discount: 'Discount',
      roa: 'Roa'
    },
    // Default date range: last year to today (required by backend)
    // IMPORTANT: Use ISO format (YYYY-MM-DD) for universal DateTime.TryParse() compatibility
    defaultFilters: {
      dateFrom: (() => {
        const date = new Date()
        date.setFullYear(date.getFullYear() - 1)
        return toIsoDateString(date)
      })(),
      dateTo: toIsoDateString(new Date())
    },
    transformFilters: (filters) => ({
      status: filters.status === 'Alle' ? '' : String(filters.status || ''),
      // Date filters - REQUIRED by backend to avoid SqlDateTime overflow
      dateFrom: String(filters.dateFrom || ''),
      dateTo: String(filters.dateTo || ''),
      // Entity filters - adrNr for customer, Adm via FilterByAdms
      ...(filters.adrNr ? { adrNr: String(filters.adrNr) } : {}),
      ...(filters.admId ? { Adm: String(filters.admId) } : {}),
      ...(filters.idmId ? { Idm: String(filters.idmId) } : {})
    }),
    multiFieldSearchFields: [
      { id: 'freitext', label: 'Suche',  entityType: 'customer' as SearchEntityType, isFreeText: true, width: 'wide' as const,   placeholder: '..' },
      { id: 'kundeNr',  label: 'Kunde',  entityType: 'customer' as SearchEntityType, width: 'wide' as const,   filterKey: 'adrNr',  placeholder: '..', searchEntities: ['customer'] as SearchEntityType[] },
      { id: 'adm',      label: 'ADM',    entityType: 'adm' as SearchEntityType,      width: 'medium' as const, filterKey: 'admId',  placeholder: '..' },
      { id: 'idm',      label: 'IDM',    entityType: 'idm' as SearchEntityType,      width: 'medium' as const, filterKey: 'idmId',  placeholder: '..' },
    ] satisfies DataGridSearchField[],
  },

  contractPositions: {
    preset: 'contractPositions',
    description: 'Auftrags-Positionen Grid (Contracts List)',
    defaultSortColumn: 'contractId',
    defaultSortDirection: 'desc',
    searchParamName: 'searchText',
    // Entity Detection - ONLY Customer + ADM work as real filters
    // Contract/Product IDs use SearchText intelligent pattern matching (5/7/8 digits)
    filterableEntities: ['customer', 'adm'],
    preferredEntity: 'customer',
    entityFilterMapping: {
      customer: 'customerId',
      adm: 'admId'
    },
    // Map frontend column names (camelCase) to backend column names (PascalCase)
    sortColumnMapping: {
      contractId: 'ContractId',
      contractType: 'ContractType',
      productId: 'ProductId',
      produktBezeichnung: 'ProduktBezeichnung',
      customerId: 'CustomerId',
      adm: 'Adm',
      quantity: 'Quantity',
      price: 'Price',
      dicount: 'Dicount',
      totalPrice: 'TotalPrice',
      invoiceId: 'InvoiceId',
      deliveryNoteId: 'DeliveryNoteId',
      createdAt: 'CreatedAt',
      contractValue: 'ContractValue'
    },
    // Default date range: last year to today (required by backend)
    // IMPORTANT: Use ISO format (YYYY-MM-DD) for universal DateTime.TryParse() compatibility
    defaultFilters: {
      dateFrom: (() => {
        const date = new Date()
        date.setFullYear(date.getFullYear() - 1)
        return toIsoDateString(date)
      })(),
      dateTo: toIsoDateString(new Date())
    },
    transformFilters: (filters) => ({
      status: filters.status === 'Alle' ? '' : String(filters.status || ''),
      showVKGroups: filters.showVKGroups === true ? 'true' : 'false',
      // Date filters - REQUIRED by backend to avoid SqlDateTime overflow
      dateFrom: String(filters.dateFrom || ''),
      dateTo: String(filters.dateTo || ''),
      // Entity filters - CustomerId works, Adm via FilterByAdms helper
      ...(filters.customerId ? { customerId: String(filters.customerId) } : {}),
      ...(filters.admId ? { Adm: String(filters.admId) } : {}) // Backend: FilterByAdms(request.Adm, ...)
    }),
    multiFieldSearchFields: [
      { id: 'freitext', label: 'Suche',  entityType: 'customer' as SearchEntityType, isFreeText: true, width: 'wide' as const,   placeholder: '..' },
      { id: 'kundeNr',  label: 'Kunde',  entityType: 'customer' as SearchEntityType, width: 'wide' as const,   filterKey: 'customerId', placeholder: '..', searchEntities: ['customer'] as SearchEntityType[] },
      { id: 'adm',      label: 'ADM',    entityType: 'adm' as SearchEntityType,      width: 'medium' as const, filterKey: 'admId',      placeholder: '..' },
    ] satisfies DataGridSearchField[],
  },

  orders: {
    preset: 'orders',
    description: 'Bestellungen-Grid (Orders)',
    defaultSortColumn: 'createdDate',
    defaultSortDirection: 'desc',
    searchParamName: 'searchText',
    // Meilisearch: typo-tolerant, relevance-ranked free-text search
    useMeilisearchForFreeText: true,
    progressiveEnrichment: true,
    meilisearchGridSearchFn: searchService.searchOrdersGrid,
    meilisearchFilterMapping: {
      status: 'status',
    },
    meilisearchSortableColumns: ['Id', 'CreatedDate', 'OrderValue'],
    // SQL-only filters: supplierId, customerId — Meilisearch doesn't filter by these
    sqlOnlyFilterKeys: ['supplierId', 'customerId'],
    // Auto-prefix "BE" for pure number queries (e.g. "26001700" → "BE26001700")
    searchQueryTransform: (q: string) => /^\d+$/.test(q.trim()) ? `BE${q.trim()}` : q,
    // Entity Detection DEAKTIVIERT - Bestellnummer-Suche hat Priorität
    // Backend SearchText sucht über Bestellnummer, Lieferant, etc.
    filterableEntities: [],
    // Map frontend column names (camelCase) to backend column names (PascalCase)
    sortColumnMapping: {
      id: 'Id',
      createdDate: 'CreatedDate',
      lastUpdatedDate: 'LastUpdatedDate',
      shippingDate: 'ShippingDate',
      orderedBy: 'OrderedBy',
      supplierId: 'SupplierId',
      supplierName: 'SupplierName',
      status: 'Status',
      inventoryId: 'InventoryId',
      positionCount: 'PositionCount',
      discount: 'Discount',
      orderValue: 'OrderValue',
      nextConfirmedShippingDate: 'NextConfirmedShippingDate'
    },
    transformFilters: (filters) => ({
      status: filters.status === 'Alle' ? '' : String(filters.status || ''),
      // Entity filters
      ...(filters.supplierId ? { supplierId: String(filters.supplierId) } : {}),
      ...(filters.customerId ? { customerId: String(filters.customerId) } : {})
    }),
    multiFieldSearchFields: [
      { id: 'freitext',  label: 'Suche',      entityType: 'order' as SearchEntityType,    isFreeText: true, width: 'wide' as const,   placeholder: '..' },
      { id: 'liefNr',    label: 'Lief.-Nr.',   entityType: 'supplier' as SearchEntityType, width: 'medium' as const, filterKey: 'supplierId', placeholder: '..', searchEntities: ['supplier'] as SearchEntityType[] },
    ] satisfies DataGridSearchField[],
  },

  purchasedProducts: {
    preset: 'purchasedProducts',
    description: 'Gekaufte Produkte Grid (CustomerDetail)',
    defaultSortColumn: 'date',
    defaultSortDirection: 'desc',
    searchParamName: 'searchText',
    // Entity Detection - Product only
    filterableEntities: ['product'],
    preferredEntity: 'product',
    entityFilterMapping: {
      product: 'productId'
    },
    // Map frontend column names (camelCase) to backend column names (PascalCase)
    sortColumnMapping: {
      date: 'Date',
      productId: 'ProductId',
      productName: 'ProductName',
      quantity: 'Quantity',
      price: 'Price',
      totalPrice: 'TotalPrice'
    },
    defaultFilters: {
      status: 'Aktiv'
    },
    transformFilters: (filters) => ({
      status: filters.status === 'Alle' ? '' : String(filters.status || 'Aktiv'),
      // Entity filters
      ...(filters.productId ? { productId: String(filters.productId) } : {})
    })
  },

  topProducts: {
    preset: 'topProducts',
    description: 'Top-Produkte Grid (CustomerDetail, SupplierDetail) - Artikel Performance',
    defaultSortColumn: 'totalIncome',
    defaultSortDirection: 'desc',
    searchParamName: 'searchText',
    // Entity Detection - DISABLED
    // Backend uses CustomerId/SupplierId only as context filters (staticFilter from parent)
    // No dynamic entity filters supported for search
    filterableEntities: [],
    // Map frontend column names (camelCase) to backend column names (PascalCase)
    sortColumnMapping: {
      totalIncome: 'TotalIncome',
      totalQuantity: 'TotalQuantity',
      orderLineCount: 'OrderLineCount'
    },
    // sortColumn wird als extra Parameter übergeben (Umsatz, Gesamtmenge, Auftragszeilen)
    transformFilters: (filters) => ({
      // sortColumn: Backend erwartet 'Umsatz', 'Gesamtmenge' oder 'Auftragszeilen'
      sortColumn: String(filters.sortColumn || 'Umsatz'),
      // PrintMedia filter - split comma-separated string into array for ASP.NET Core binding
      ...(filters.printMediaIds ? { printMediaIds: String(filters.printMediaIds).split(',').filter(Boolean) } : {})
    })
  },

  // ----------------------------------------
  // Employee Grids
  // ----------------------------------------

  employees: {
    preset: 'employees',
    description: 'Mitarbeiter-Grid (Employees List)',
    defaultSortColumn: 'id',
    defaultSortDirection: 'asc',
    searchParamName: 'searchText',
    // No entity detection for employee search - uses free-text
    // Map frontend column names (camelCase) to backend column names (PascalCase)
    sortColumnMapping: {
      id: 'Id',
      name: 'Name',
      mail: 'Mail',
      department: 'Department',
      role: 'Role',
      businessPhone: 'BusinessPhone',
      mobilePhone: 'MobilePhone',
      isVerified: 'IsVerified'
    },
    defaultFilters: {
      status: 'Aktiv'
    },
    transformFilters: (filters) => ({
      status: filters.status === 'Alle' ? '' : String(filters.status || 'Aktiv'),
      department: filters.department ? String(filters.department) : '',
      ...(filters.searchText ? { searchText: String(filters.searchText) } : {})
    })
  },

  employeePresences: {
    preset: 'employeePresences',
    description: 'Anwesenheiten-Grid (EmployeePresences List)',
    defaultSortColumn: 'date',
    defaultSortDirection: 'desc',
    searchParamName: 'searchText',
    // No entity detection for presence search - uses free-text
    // Map frontend column names (camelCase) to backend column names (PascalCase)
    sortColumnMapping: {
      id: 'Id',
      date: 'Date',
      fromTime: 'FromTime',
      toTime: 'ToTime',
      hoursWorked: 'HoursWorked',
      personalNr: 'PersonalNr',
      employeeName: 'EmployeeName',
      department: 'Department',
      presenceType: 'PresenceType'
    },
    defaultFilters: {
      status: 'Alle',
      showUsersNotCheckedIn: 'false'
    },
    transformFilters: (filters) => ({
      status: filters.status === 'Alle' ? '' : String(filters.status || 'Alle'),
      department: filters.department ? String(filters.department) : '',
      dateFrom: filters.dateFrom ? String(filters.dateFrom) : '',
      dateTo: filters.dateTo ? String(filters.dateTo) : '',
      showUsersNotCheckedIn:
        filters.showUsersNotCheckedIn === true || filters.showUsersNotCheckedIn === 'true' ? 'true' : 'false',
      ...(filters.searchText ? { searchText: String(filters.searchText) } : {})
    })
  },

  employeeDocuments: {
    preset: 'employeeDocuments',
    description: 'Mitarbeiter-Dokumente Grid (EmployeeDetail)',
    defaultSortColumn: 'createdAt',
    defaultSortDirection: 'desc',
    searchParamName: false,
    // No entity detection for documents
    // Map frontend column names (camelCase) to backend column names (PascalCase)
    sortColumnMapping: {
      id: 'Id',
      type: 'Type',
      createdBy: 'CreatedBy',
      createdAt: 'CreatedAt',
      lastUpdatedBy: 'LastUpdatedBy',
      lastUpdatedAt: 'LastUpdatedAt',
      isActive: 'IsActive'
    },
    transformFilters: (filters) => ({
      type: filters.type === 'Alle' ? '' : String(filters.type || '')
    })
  },

  userChangeHistories: {
    preset: 'userChangeHistories',
    description: 'Änderungshistorie Grid (EmployeeDetail)',
    defaultSortColumn: 'createdAt',
    defaultSortDirection: 'desc',
    searchParamName: false,
    // No entity detection for history
    // Map frontend column names (camelCase) to backend column names (PascalCase)
    sortColumnMapping: {
      id: 'Id',
      name: 'Name',
      email: 'Email',
      createdAt: 'CreatedAt',
      createdBy: 'CreatedBy',
      type: 'Type'
    },
    transformFilters: (filters) => ({
      type: filters.type === 'Alle' ? '' : String(filters.type || '')
    })
  },

  // ----------------------------------------
  // Campaign Grids
  // ----------------------------------------

  campaignCustomers: {
    preset: 'campaignCustomers',
    description: 'Kampagnen-Kunden Grid (CampaignDetail) - Bestandskunden',
    defaultSortColumn: 'Id',
    defaultSortDirection: 'asc',
    searchParamName: 'searchText',
    // Entity Detection - ADM/IDM only (no separate CustomerId filter in backend)
    // Customers are filtered by campaign membership, not by direct CustomerId parameter
    filterableEntities: ['adm', 'idm'],
    preferredEntity: 'adm',
    entityFilterMapping: {
      adm: 'admId',
      idm: 'idmId'
    },
    // Map frontend column names (camelCase) to backend column names (PascalCase)
    sortColumnMapping: {
      id: 'Id',
      adm: 'Adm',
      idm: 'Idm',
      region: 'Region',
      salesGroup: 'SalesGroup',
      postalCode: 'PostalCode',
      city: 'City',
      customerName: 'CustomerName',
      updatedAt: 'UpdatedAt',
      grossIncome: 'GrossIncome',
      contactsCount: 'ContactsCount',
      lastYearIncome: 'LastYearIncome',
      currentYearIncome: 'CurrentYearIncome'
    },
    defaultFilters: {
      flagStatus: 'Alle',
      showAll: false
    },
    transformFilters: (filters) => ({
      flagStatus: filters.flagStatus === 'Alle' ? '' : String(filters.flagStatus || ''),
      showAll: filters.showAll === true ? 'true' : 'false',
      // Date filters from campaign context
      ...(filters.dateFrom ? { dateFrom: String(filters.dateFrom) } : {}),
      ...(filters.dateTo ? { dateTo: String(filters.dateTo) } : {}),
      // Entity filters - Backend expects "Adm" and "Idm" (PascalCase)
      ...(filters.admId ? { Adm: String(filters.admId) } : {}),
      ...(filters.idmId ? { Idm: String(filters.idmId) } : {})
    })
  },

  newCustomers: {
    preset: 'newCustomers',
    description: 'Neukunden Grid (CampaignDetail) - Potenzielle Neukunden',
    defaultSortColumn: 'createdAt',
    defaultSortDirection: 'desc',
    searchParamName: 'searchText',
    // Entity Detection - ADM + IDM (both supported by backend!)
    filterableEntities: ['adm', 'idm'],
    preferredEntity: 'adm',
    entityFilterMapping: {
      adm: 'admId',
      idm: 'idmId'
    },
    // Map frontend column names (camelCase) to backend column names (PascalCase)
    sortColumnMapping: {
      id: 'Id',
      name: 'Name',
      street: 'Street',
      postalCode: 'PostalCode',
      city: 'City',
      adm: 'Adm',
      idm: 'Idm',
      customerId: 'CustomerId',
      updatedAt: 'UpdatedAt',
      createdAt: 'CreatedAt',
      grossIncome: 'GrossIncome',
      contractCount: 'ContractCount',
      offerCount: 'OfferCount',
      contactsCount: 'ContactsCount',
      region: 'Region',
      salesGroup: 'SalesGroup'
    },
    defaultFilters: {
      flagStatus: 'Alle',
      showAll: false
    },
    transformFilters: (filters) => ({
      flagStatus: filters.flagStatus === 'Alle' ? '' : String(filters.flagStatus || ''),
      showAll: filters.showAll === true ? 'true' : 'false',
      // Date filters from campaign context
      ...(filters.dateFrom ? { dateFrom: String(filters.dateFrom) } : {}),
      ...(filters.dateTo ? { dateTo: String(filters.dateTo) } : {}),
      // Entity filters - Backend expects "Adm" and "Idm" (PascalCase)
      ...(filters.admId ? { Adm: String(filters.admId) } : {}),
      ...(filters.idmId ? { Idm: String(filters.idmId) } : {})
    })
  },

  // ----------------------------------------
  // Department Grids
  // ----------------------------------------

  departments: {
    preset: 'departments',
    description: 'Abteilungen-Grid (Departments List)',
    defaultSortColumn: 'name',
    defaultSortDirection: 'asc',
    searchParamName: 'searchText',
    // Keine Entity-Detection für Abteilungen - nur Free-Text-Suche
    // Map frontend column names (camelCase) to backend column names (PascalCase)
    sortColumnMapping: {
      id: 'Id',
      name: 'Name',
      description: 'Description',
      updatedAt: 'UpdatedAt',
      status: 'Status',
      contactsCount: 'ContactsCount'
    },
    transformFilters: (filters) => ({
      ...(filters.searchText ? { searchText: String(filters.searchText) } : {})
    })
  },

  // ----------------------------------------
  // Performance Analysis Grids
  // ----------------------------------------

  admPerformance: {
    preset: 'admPerformance',
    description: 'ADM Performance Grid - Mehrjahres-Analyse für ADMs',
    defaultSortColumn: 'admNummer',
    defaultSortDirection: 'asc',
    searchParamName: 'searchText',
    // Keine Entity-Detection - nur Free-Text-Suche (ADM-Nummer)
    // Map frontend column names (camelCase) to backend column names (PascalCase)
    sortColumnMapping: {
      admNummer: 'AdmNummer',
      admName: 'AdmName',
      department: 'Department',
      region: 'Region'
    },
    transformFilters: (filters) => ({
      ...(filters.rm ? { rm: String(filters.rm) } : {})
    })
  },

  regionPerformance: {
    preset: 'regionPerformance',
    description: 'Region Performance Grid - Mehrjahres-Analyse für Regionen',
    defaultSortColumn: 'department',
    defaultSortDirection: 'asc',
    searchParamName: 'searchText',
    // Keine Entity-Detection - nur Free-Text-Suche
    // Map frontend column names (camelCase) to backend column names (PascalCase)
    sortColumnMapping: {
      department: 'Department',
      region: 'Region'
    },
    transformFilters: () => ({})
  },

  rmPerformance: {
    preset: 'rmPerformance',
    description: 'RM Performance Grid - Mehrjahres-Analyse für Regionale Vertriebsleiter',
    defaultSortColumn: 'rmId',
    defaultSortDirection: 'asc',
    searchParamName: 'searchText',
    // Keine Entity-Detection - nur Free-Text-Suche
    // Map frontend column names (camelCase) to backend column names (PascalCase)
    sortColumnMapping: {
      rmId: 'RmId',
      rmName: 'RmName',
      department: 'Department'
    },
    transformFilters: () => ({})
  },

  // ----------------------------------------
  // Customer Prices Grid
  // ----------------------------------------

  customerPrices: {
    preset: 'customerPrices',
    description: 'Kundenpreise Grid (CustomerDetail) - Kundenspezifische Artikelpreise',
    defaultSortColumn: 'productId',
    defaultSortDirection: 'asc',
    searchParamName: 'searchText',
    // Entity Detection - Product only (Artikelnummer suchen)
    filterableEntities: ['product'],
    preferredEntity: 'product',
    entityFilterMapping: {
      product: 'productId'
    },
    // Map frontend column names (camelCase) to backend column names (PascalCase)
    sortColumnMapping: {
      productId: 'ProductId',
      productName: 'ProductName',
      price: 'Price',
      rabatt: 'Rabatt',
      priceType: 'PriceType',
      validFrom: 'ValidFrom',
      validTo: 'ValidTo',
      lastPurchasePrice: 'LastPurchasePrice',
      lastPurchaseDate: 'LastPurchaseDate',
      companyGroupId: 'CompanyGroupId'
    },
    defaultFilters: {
      priceType: 'Alle',
      validity: 'Alle'
    },
    transformFilters: (filters) => ({
      // Filter parameters
      priceType: filters.priceType === 'Alle' ? '' : String(filters.priceType || ''),
      validity: filters.validity === 'Alle' ? '' : String(filters.validity || ''),
      // Entity filters from UnifiedSearch -> backend expects SearchText
      ...(filters.productId ? { searchText: String(filters.productId) } : {})
    })
  },

  // ----------------------------------------
  // Customer Discounts Grid
  // ----------------------------------------

  customerDiscounts: {
    preset: 'customerDiscounts',
    description: 'Kundenrabatte Grid (CustomerDetail) - Familien-/Gruppenrabatte',
    defaultSortColumn: 'groupCode',
    defaultSortDirection: 'asc',
    searchParamName: 'searchText',
    // No entity detection - just text search for group codes/names
    filterableEntities: [],
    // Map frontend column names (camelCase) to backend column names (PascalCase)
    sortColumnMapping: {
      groupCode: 'GroupCode',
      groupName: 'GroupName',
      groupType: 'GroupType',
      discount: 'Discount',
      validFrom: 'ValidFrom',
      validTo: 'ValidTo'
    },
    defaultFilters: {
      groupType: 'Alle',
      validity: 'Alle'
    },
    transformFilters: (filters) => ({
      // Filter parameters
      groupType: filters.groupType === 'Alle' ? '' : String(filters.groupType || ''),
      validity: filters.validity === 'Alle' ? '' : String(filters.validity || '')
    })
  },

  // ----------------------------------------
  // Backlogs Grid (Rückstände)
  // ----------------------------------------

  backlogs: {
    preset: 'backlogs',
    description: 'Rückstände-Grid — Produkte mit Rückstand > 0',
    defaultSortColumn: 'neededStockDifference',
    defaultSortDirection: 'desc',
    searchParamName: 'name',
    // Meilisearch Progressive Enrichment
    useMeilisearchForFreeText: true,
    progressiveEnrichment: true,
    meilisearchGridSearchFn: searchService.searchBacklogsGrid,
    meilisearchFilterMapping: {
      supplier: 'supplierId',
      productResponsible: 'productResponsibleId',
    },
    meilisearchSortableColumns: ['Id', 'Name', 'NeededStockDifference', 'Inventory'],
    sqlOnlyFilterKeys: ['id', 'name'],
    // Entity Detection - Product + Supplier + PVA (Produktverantwortlicher)
    filterableEntities: ['product', 'supplier', 'pva', 'family'],
    preferredEntity: 'product',
    entityFilterMapping: {
      product: 'id',
      supplier: 'supplier',
      pva: 'productResponsible',
      family: 'familyId',
    },
    // Map frontend column names (camelCase) to backend column names (PascalCase)
    sortColumnMapping: {
      id: 'Id',
      name: 'Name',
      status: 'Status',
      inventory: 'Inventory',
      neededStockDifference: 'NeededStockDifference',
      ordered: 'Ordered',
      supplierId: 'SupplierId',
      supplierName: 'SupplierName',
      productResponsibleId: 'ProductResponsible',
      slBestand: 'SlBestand',
      slBestellt: 'SlBestellt',
      nachbestellung: 'Nachbestellung',
      lieferdatum: 'Lieferdatum',
      besteller: 'Besteller'
    },
    defaultFilters: {
      status: 'Aktiv'
    },
    transformFilters: (filters) => ({
      status: String(filters.status || 'Aktiv'),
      ...(filters.id ? { id: String(filters.id) } : {}),
      ...(filters.supplier ? { supplier: String(filters.supplier) } : {}),
      ...(filters.productResponsible ? { ProductResponsible: String(filters.productResponsible) } : {}),
      ...(filters.besteller ? { Besteller: String(filters.besteller) } : {}),
      ...(filters.familyId ? { artFamilyCd: String(filters.familyId) } : {})
    }),
    multiFieldSearchFields: [
      { id: 'artikelname', label: 'ANR-Name', entityType: 'product' as SearchEntityType,  isFreeText: true, width: 'wide' as const,   placeholder: '...' },
      { id: 'artikelNr',   label: 'Art.-Nr.', entityType: 'product' as SearchEntityType,  width: 'medium' as const, filterKey: 'id',                placeholder: '..', searchEntities: ['product'] as SearchEntityType[] },
      { id: 'familie',     label: 'Fam.',     entityType: 'family' as SearchEntityType,   width: 'narrow' as const, filterKey: 'familyId',          placeholder: '..', searchEntities: ['family'] as SearchEntityType[] },
      { id: 'lieferant',   label: 'Lief.',    entityType: 'supplier' as SearchEntityType, width: 'medium' as const, filterKey: 'supplier',          placeholder: '..', searchEntities: ['supplier'] as SearchEntityType[] },
      { id: 'pva',         label: 'PVA',      entityType: 'pva' as SearchEntityType,      width: 'narrow' as const, filterKey: 'productResponsible', placeholder: '..', searchEntities: ['pva'] as SearchEntityType[] },
      { id: 'besteller',   label: 'Best.',    entityType: 'pva' as SearchEntityType,      width: 'narrow' as const, filterKey: 'besteller',          placeholder: '..', searchEntities: ['pva'] as SearchEntityType[] },
    ] satisfies DataGridSearchField[],
  },

  // ----------------------------------------
  // Backlog Positions Grid (Rückstands-Positionen)
  // ----------------------------------------

  backlogPositions: {
    preset: 'backlogPositions',
    description: 'Rückstands-Positionen — Offene Lieferzeilen (SPI_Rueckstaende)',
    defaultSortColumn: 'aufkDtauftrag',
    defaultSortDirection: 'desc',
    searchParamName: 'searchText',
    // Meilisearch Progressive Enrichment
    useMeilisearchForFreeText: true,
    progressiveEnrichment: true,
    meilisearchGridSearchFn: searchService.searchBacklogPositionsGrid,
    meilisearchFilterMapping: {
      Adm: 'adm',
      Pva: 'pva',
    },
    meilisearchSortableColumns: ['AufkDtauftrag', 'OpenQuantity', 'AuflDtltermin'],
    sqlOnlyFilterKeys: ['artNr', 'aufkNr', 'kundeNr', 'idm', 'familyId'],
    // Entity Detection - Product, Customer, ADM, IDM, Family
    filterableEntities: ['product', 'customer', 'pva', 'adm', 'idm', 'salesOrder', 'family'],
    preferredEntity: 'product',
    entityFilterMapping: {
      product: 'artNr',
      customer: 'kundeNr',
      pva: 'pva',
      adm: 'adm',
      idm: 'idm',
      salesOrder: 'aufkNr',
      family: 'familyId',
    },
    // Map frontend column names (camelCase) to backend column names (PascalCase)
    sortColumnMapping: {
      artNr: 'ArtNr',
      artName: 'ArtName',
      aufkNr: 'AufkNr',
      aufpNr: 'AufpNr',
      aufkDtauftrag: 'AufkDtauftrag',
      preis: 'Preis',
      openQuantity: 'OpenQuantity',
      auflGeliefert: 'AuflGeliefert',
      kundeNr: 'KundeNr',
      kundeName: 'KundeName',
      plzCd: 'PlzCd',
      ort: 'Ort',
      pva: 'Pva',
      adm: 'Adm',
      idm: 'Idm',
      warenempfaenger: 'Warenempfaenger',
      warenempfaengerName: 'WarenempfaengerName',
      lieferant: 'Lieferant',
      verfuegbar: 'Verfuegbar',
      nachbestellung: 'Nachbestellung',
      slBestand: 'SlBestand',
      slBestellt: 'SlBestellt',
      rbt: 'Rbt',
      kopfrbt: 'Kopfrbt',
      lieferdatum: 'Lieferdatum',
      lieferdatum2: 'Lieferdatum2',
      aufaCd: 'AufaCd',
      aufkDtanlag: 'AufkDtanlag',
      besteller: 'Besteller'
    },
    defaultFilters: {
      status: 'Aktiv'
    },
    transformFilters: (filters) => ({
      status: String(filters.status || 'Aktiv'),
      ...(filters.artNr ? { artNr: String(filters.artNr) } : {}),
      ...(filters.aufkNr ? { aufkNr: String(filters.aufkNr) } : {}),
      ...(filters.kundeNr ? { kundeNr: String(filters.kundeNr) } : {}),
      ...(filters.pva ? { Pva: String(filters.pva) } : {}),
      ...(filters.adm ? { Adm: String(filters.adm) } : {}),
      ...(filters.idm ? { Idm: String(filters.idm) } : {}),
      ...(filters.besteller ? { Besteller: String(filters.besteller) } : {}),
      ...(filters.familyId ? { artFamilyCd: String(filters.familyId) } : {})
    }),
    multiFieldSearchFields: [
      { id: 'freitext',  label: 'Suche',    entityType: 'product' as SearchEntityType,    isFreeText: true, width: 'wide' as const,   placeholder: '..' },
      { id: 'artikelNr', label: 'Art.-Nr.', entityType: 'product' as SearchEntityType,    width: 'medium' as const, filterKey: 'artNr',   placeholder: '..', searchEntities: ['product'] as SearchEntityType[] },
      { id: 'familie',   label: 'Fam.',     entityType: 'family' as SearchEntityType,     width: 'narrow' as const, filterKey: 'familyId', placeholder: '..', searchEntities: ['family'] as SearchEntityType[] },
      { id: 'kundeNr',   label: 'Kunde',    entityType: 'customer' as SearchEntityType,   width: 'medium' as const, filterKey: 'kundeNr', placeholder: '..', searchEntities: ['customer'] as SearchEntityType[] },
      { id: 'auftrag',   label: 'Auftrag',  entityType: 'salesOrder' as SearchEntityType, width: 'narrow' as const, filterKey: 'aufkNr',  placeholder: '..', searchEntities: ['salesOrder'] as SearchEntityType[] },
      { id: 'pva',       label: 'PVA',      entityType: 'pva' as SearchEntityType,        width: 'narrow' as const, filterKey: 'pva',     placeholder: '..', searchEntities: ['pva'] as SearchEntityType[] },
      { id: 'besteller', label: 'Best.',    entityType: 'pva' as SearchEntityType,        width: 'narrow' as const, filterKey: 'besteller', placeholder: '..', searchEntities: ['pva'] as SearchEntityType[] },
      { id: 'adm',       label: 'ADM',      entityType: 'adm' as SearchEntityType,        width: 'medium' as const, filterKey: 'adm',     placeholder: '..' },
      { id: 'idm',       label: 'IDM',      entityType: 'idm' as SearchEntityType,        width: 'medium' as const, filterKey: 'idm',     placeholder: '..' },
    ] satisfies DataGridSearchField[],
  },

  // ----------------------------------------
  // Vertreterlager Grid
  // ----------------------------------------

  vertreterlager: {
    preset: 'vertreterlager',
    description: 'Vertreterlager-Grid — Artikel in numerischen Lagern',
    defaultSortColumn: 'location',
    defaultSortDirection: 'asc',
    searchParamName: 'name',
    // Entity Detection - Product, Customer (Kundennummer-Lager), ADM (Vertreter)
    filterableEntities: ['product', 'customer', 'adm'],
    preferredEntity: 'product',
    entityFilterMapping: {
      product: 'id',
      customer: 'location',
      adm: 'location'
    },
    // Map frontend column names (camelCase) to backend column names (PascalCase)
    sortColumnMapping: {
      artNr: 'ArtNr',
      name: 'Name',
      location: 'Location',
      available: 'Available',
      bestand: 'Bestand',
      bestellt: 'Bestellt',
      bedarf: 'Bedarf',
      zugeteilt: 'Zugeteilt',
      ruckstand: 'Ruckstand'
    },
    defaultFilters: {
      status: 'Aktiv'
    },
    transformFilters: (filters) => ({
      status: String(filters.status || 'Aktiv'),
      ...(filters.id ? { id: String(filters.id) } : {}),
      ...(filters.location ? { location: String(filters.location) } : {})
    }),
    multiFieldSearchFields: [
      { id: 'artikelname', label: 'ANR-Name', entityType: 'product' as SearchEntityType, isFreeText: true, width: 'wide' as const,   placeholder: '...' },
      { id: 'artikelNr',   label: 'Art.-Nr.', entityType: 'product' as SearchEntityType, width: 'medium' as const, filterKey: 'id',       placeholder: '..', searchEntities: ['product'] as SearchEntityType[] },
      { id: 'lager',       label: 'Lager',    entityType: 'adm' as SearchEntityType,     width: 'medium' as const, filterKey: 'location', placeholder: '..', searchEntities: ['adm', 'customer'] as SearchEntityType[] },
    ] satisfies DataGridSearchField[],
  },

  // ----------------------------------------
  // Workhour Grids
  // ----------------------------------------

  workhourTracking: {
    preset: 'workhourTracking',
    description: 'Zeiterfassungs-Buchungen',
    defaultSortColumn: 'date',
    defaultSortDirection: 'desc',
    searchParamName: 'searchText',
  },
  absences: {
    preset: 'absences',
    description: 'Abwesenheitsanträge',
    defaultSortColumn: 'startDate',
    defaultSortDirection: 'desc',
    searchParamName: 'searchText',
  },
  timeTypes: {
    preset: 'timeTypes',
    description: 'Zeitarten (Admin)',
    defaultSortColumn: 'name',
    defaultSortDirection: 'asc',
    searchParamName: 'searchText',
  },
  nonWorkingDays: {
    preset: 'nonWorkingDays',
    description: 'Feiertage und arbeitsfreie Tage',
    defaultSortColumn: 'date',
    defaultSortDirection: 'asc',
    searchParamName: 'searchText',
  },
  dailyWorkSummary: {
    preset: 'dailyWorkSummary',
    description: 'Tagesübersicht Arbeitszeiten',
    defaultSortColumn: 'employeeName',
    defaultSortDirection: 'asc',
    searchParamName: 'searchText',
  },
  employeeContracts: {
    preset: 'employeeContracts',
    description: 'Arbeitsverträge',
    defaultSortColumn: 'employeeName',
    defaultSortDirection: 'asc',
    searchParamName: 'searchText',
  },
  monthlyWorkSummary: {
    preset: 'monthlyWorkSummary',
    description: 'Monatsübersicht (Jahres-Matrix pro Mitarbeiter)',
    defaultSortColumn: 'Month',
    defaultSortDirection: 'asc',
    searchParamName: false,
    transformFilters: (filters) => ({
      ...(filters.persNr ? { PersNr: String(filters.persNr) } : {}),
      ...(filters.year ? { Year: String(filters.year) } : {}),
    }),
    transformResponse: (data: unknown) => {
      // Backend returns MonthlyWorkSummaryResponseDto with nested monthlyMatrix[]
      const dto = data as { monthlyMatrix?: Array<Record<string, unknown>> } | null | undefined
      const matrix = dto?.monthlyMatrix ?? []
      return matrix.map((entry, index) => ({
        ...entry,
        id: `${entry.year}-${entry.month}`,
        month: Number(entry.month) || 0,
        year: Number(entry.year) || 0,
        totalWorkMinutes: Number(entry.totalWorkMinutes) || 0,
        totalSollMinutes: Number(entry.totalSollMinutes) || 0,
        totalDeltaMinutes: Number(entry.totalDeltaMinutes) || 0,
        sickDaysCount: Number(entry.sickDaysCount) || 0,
        vacationDaysCount: Number(entry.vacationDaysCount) || 0,
        homeofficeDaysCount: Number(entry.homeofficeDaysCount) || 0,
        _index: index,
      }))
    },
    defaultFilters: {
      year: String(_now.getFullYear()),
    },
  },
  dailyWorkSummaryMatrix: {
    preset: 'dailyWorkSummaryMatrix',
    description: 'Tages-Matrix (alle Mitarbeiter, Monatszusammenfassung)',
    defaultSortColumn: 'EmployeeName',
    defaultSortDirection: 'asc',
    searchParamName: false,
    transformFilters: (filters) => ({
      ...(filters.year ? { Year: String(filters.year) } : {}),
      ...(filters.month && filters.month !== 'Alle' ? { Month: String(filters.month) } : {}),
      ...(filters.departmentFilter && filters.departmentFilter !== 'Alle'
        ? { DepartmentFilter: String(filters.departmentFilter) }
        : {}),
    }),
    transformResponse: (data: unknown) => {
      // Backend returns DailyWorkSummaryMatrixDto with nested employees[]
      const dto = data as { employees?: Array<Record<string, unknown>> } | null | undefined
      const employees = dto?.employees ?? []
      return employees.map((emp, index) => ({
        ...emp,
        id: emp.persNr ? String(emp.persNr) : String(index),
        persNr: String(emp.persNr || ''),
        employeeName: String(emp.employeeName || ''),
        department: String(emp.department || ''),
        totalWorkMinutes: Number(emp.totalWorkMinutes) || 0,
        totalSollMinutes: Number(emp.totalSollMinutes) || 0,
        totalDeltaMinutes: Number(emp.totalDeltaMinutes) || 0,
        sickDaysCount: Number(emp.sickDaysCount) || 0,
        vacationDaysCount: Number(emp.vacationDaysCount) || 0,
        homeofficeDaysCount: Number(emp.homeofficeDaysCount) || 0,
        _index: index,
      }))
    },
    defaultFilters: {
      year: String(_now.getFullYear()),
      month: String(_now.getMonth() + 1),
    },
  },

  // ----------------------------------------
  // Customer Article Revenue (Artikelumsätze)
  // ----------------------------------------

  customerArticleRevenue: {
    preset: 'customerArticleRevenue',
    description: 'Artikelumsätze eines Kunden (4-Jahres-Vergleich)',
    defaultSortColumn: 'revenue0',
    defaultSortDirection: 'desc',
    searchParamName: 'searchText',
    filterableEntities: ['product', 'family'],
    preferredEntity: 'product',
    entityFilterMapping: {
      product: 'productId',
      family: 'familyId'
    },
    multiFieldSearchFields: [
      { id: 'freitext', label: 'Artikel', placeholder: 'Name / Art.-Nr.', width: 'wide' as const, isFreeText: true, entityType: 'product' as const, searchEntities: ['product'] as SearchEntityType[] },
      { id: 'familie', label: 'Fam.', placeholder: '..', width: 'narrow' as const, entityType: 'family' as const, searchEntities: ['family'] as SearchEntityType[], filterKey: 'familyId' },
    ],
    sortColumnMapping: {
      id: 'id',
      name: 'name',
      revenue0: 'revenue0',
      revenue1: 'revenue1',
      revenue2: 'revenue2',
      revenue3: 'revenue3',
      quantity0: 'quantity0',
      quantity1: 'quantity1',
      quantity2: 'quantity2',
      quantity3: 'quantity3',
      orders0: 'orders0',
      orders1: 'orders1',
      orders2: 'orders2',
      orders3: 'orders3',
      isBlocked: 'isBlocked'
    }
  },
}

// ============================================
// Helper Functions
// ============================================

/**
 * Create a grid adapter config from a preset with optional overrides.
 *
 * @param preset - Preset name to use as base
 * @param overrides - Optional overrides for staticFilters, defaultFilters, etc.
 * @returns GridAdapterConfig ready for createGridAdapter()
 *
 * @example
 * ```tsx
 * const config = createGridAdapterConfig('notSold', {
 *   staticFilters: { productId: '123', customerId: '456' },
 * })
 *
 * const fetcher = createGridAdapter(gridService.productNotSold, config)
 * ```
 */
export function createGridAdapterConfig(
  preset: GridAdapterPreset,
  overrides: Partial<GridAdapterConfig> = {}
): GridAdapterConfig {
  const { preset: _preset, description: _desc, ...presetConfig } = GRID_ADAPTER_PRESETS[preset]

  return {
    ...presetConfig,
    ...overrides,
    // Static filters from overrides only (presets don't define staticFilters)
    staticFilters: overrides.staticFilters,
    // Deep merge defaultFilters: preset defaults + overrides
    defaultFilters: {
      ...presetConfig.defaultFilters,
      ...overrides.defaultFilters
    },
    // transformFilters: use override if provided, otherwise preset
    transformFilters: overrides.transformFilters ?? presetConfig.transformFilters,
    // sortColumnMapping: use override if provided, otherwise preset
    sortColumnMapping: overrides.sortColumnMapping ?? presetConfig.sortColumnMapping,
    // transformResponse: use override if provided, otherwise preset
    transformResponse: overrides.transformResponse ?? presetConfig.transformResponse
  }
}

/**
 * Get the default filters for a preset.
 * Useful for initialFilters in useDataGridFetch.
 *
 * @example
 * ```tsx
 * const gridData = useDataGridFetch({
 *   fetchData: fetcher,
 *   initialFilters: getPresetDefaultFilters('notSold'),
 * })
 * ```
 */
export function getPresetDefaultFilters(preset: GridAdapterPreset): Record<string, string | boolean | undefined> {
  const defaults = GRID_ADAPTER_PRESETS[preset].defaultFilters ?? {}
  // Cast to DataGridFilterValues compatible type
  return defaults as Record<string, string | boolean | undefined>
}

/**
 * Get entity detection settings for a preset.
 * Used by DataGrid to enable intelligent entity detection in search.
 *
 * @example
 * ```tsx
 * const entitySettings = getPresetEntityDetection('notSold')
 * // Returns: {
 * //   filterableEntities: ['product', 'customer', 'supplier', 'adm', 'idm'],
 * //   preferredEntity: 'customer',
 * //   entityFilterMapping: { product: 'productId', customer: 'customerId', ... }
 * // }
 * ```
 */
export function getPresetEntityDetection(preset: GridAdapterPreset): {
  filterableEntities: SearchEntityType[]
  preferredEntity?: SearchEntityType
  entityFilterMapping: Partial<Record<SearchEntityType, string>>
} {
  const config = GRID_ADAPTER_PRESETS[preset]
  return {
    filterableEntities: config.filterableEntities ?? [],
    preferredEntity: config.preferredEntity,
    entityFilterMapping: config.entityFilterMapping ?? {}
  }
}

/**
 * Check if a preset supports entity detection
 */
export function presetSupportsEntityDetection(preset: GridAdapterPreset): boolean {
  const config = GRID_ADAPTER_PRESETS[preset]
  return Array.isArray(config.filterableEntities) && config.filterableEntities.length > 0
}

/**
 * Check if a preset allows free-text search fallback
 */
export function presetAllowsFreeTextSearch(preset: GridAdapterPreset): boolean {
  return GRID_ADAPTER_PRESETS[preset].searchParamName !== false
}
