/**
 * Entity Configurations for UnifiedSearch
 *
 * Each entity type has a configuration that defines how to search,
 * display, and navigate to results.
 *
 * NOTE: Icons and colors come from EntityIcon atom.
 * Use getEntityIcon(), getEntityLabel(), getEntityColorClasses() from EntityIcon.
 */

import { customerService } from '@/api/services/customer.service'
import { supplierService } from '@/api/services/supplier.service'
import { gridService } from '@/api/services/grid.service'
import { searchService } from '@/api/services/search.service'
import type { ProductShortDto } from '@/api/dtos/productShortDto'
import type { ProductGridDto } from '@/api/dtos/gridDtos/productGridDto'
import type { CustomerShortDto } from '@/api/dtos/customerShortDto'
import type { CustomerDto } from '@/api/dtos/customerDto'
import type { SupplierShortDto } from '@/api/dtos/supplierShortDto'
import type { ISpiralOfferGridDto } from '@/api/dtos/gridDtos/spiralOfferGridDto'
import type { ContractGridDto } from '@/api/dtos/gridDtos/contractGridDto'
import type { OrderGridDto } from '@/api/dtos/gridDtos/orderGridDto'
import type { SaleGridDto } from '@/api/dtos/gridDtos/saleGridDto'
import type { SearchEntityType } from '@/components/atomic/atoms/EntityIcon'
import { getEntityLabel, getEntityPluralLabel } from '@/components/atomic/atoms/EntityIcon'
import type { EntityConfig, SearchResult } from './types'

// ============================================
// Entity Configurations
// ============================================

export const ENTITY_CONFIGS: Record<SearchEntityType, EntityConfig> = {
  // ----------------------------------------
  // Product
  // ----------------------------------------
  product: {
    type: 'product',
    label: getEntityLabel('product'),
    labelPlural: getEntityPluralLabel('product'),
    minSearchLength: 2, // Performance: require 2+ chars before searching
    tableRoute: '/info?activeTab=products',
    tableColumn: 'q',

    searchFn: async (query: string, signal?: AbortSignal): Promise<SearchResult[]> => {
      try {
        const response = await searchService.unifiedSearch(query, ['product'], 10, signal)
        return response?.data?.data?.data?.product ?? []
      } catch {
        return []
      }
    },

    getTitle: (item: unknown) => (item as ProductShortDto).id,
    getSubtitle: (item: unknown) => (item as ProductShortDto).name,
    getImage: (item: unknown) => (item as ProductShortDto).imgUrl,
    detailRoute: (id: string) => `/info/product/${id}`
  },

  // ----------------------------------------
  // Customer
  // ----------------------------------------
  customer: {
    type: 'customer',
    label: getEntityLabel('customer'),
    labelPlural: getEntityPluralLabel('customer'),
    minSearchLength: 2, // Performance: require 2+ chars before searching
    tableRoute: '/info?activeTab=customers',
    tableColumn: 'q',

    searchFn: async (query: string, signal?: AbortSignal): Promise<SearchResult[]> => {
      try {
        // Parallel: autocomplete search + exact ID lookup (wenn es wie eine Kundennummer aussieht)
        const trimmed = query.trim()
        // 6-stellige Nummer, NICHT mit 55 beginnend (Konzernkunden werden separat behandelt)
        const isExactCustomerId = /^\d{6}$/.test(trimmed) && !trimmed.startsWith('55')

        const autocompletePromise = customerService.getAllAutocomplete(query, signal)
        const exactLookupPromise = isExactCustomerId
          ? customerService.get(trimmed).catch(() => null)
          : Promise.resolve(null)

        const [autocompleteResponse, exactResponse] = await Promise.all([autocompletePromise, exactLookupPromise])

        const results: SearchResult[] = []

        // Exact Match zuerst (zeigt Kundennamen sofort!)
        if (exactResponse?.data?.data) {
          const customer = exactResponse.data.data as CustomerDto
          const result = buildCustomerSearchResult(customer)
          // Fallback id/title if API returned empty
          if (!result.id) result.id = trimmed
          if (!result.title) result.title = 'Kunde'
          if (!result.badge) result.badge = trimmed
          results.push(result)
        }

        // Autocomplete-Ergebnisse (ohne Duplikate)
        if (autocompleteResponse?.data?.data) {
          const existingIds = new Set(results.map((r) => r.id))
          for (const customer of autocompleteResponse.data.data as CustomerShortDto[]) {
            if (!existingIds.has(customer.id)) {
              results.push(buildCustomerSearchResult(customer))
            }
          }
        }

        return results
      } catch {
        return []
      }
    },

    getTitle: (item: unknown) => (item as CustomerShortDto).id,
    getSubtitle: (item: unknown) => {
      const c = item as CustomerShortDto
      return c.customerName || c.customerShortName
    },
    getDescription: (item: unknown) => {
      const c = item as CustomerShortDto
      return c.street ? `${c.postalCode} ${c.street}` : undefined
    },
    detailRoute: (id: string) => `/info/customer/${id}`
  },

  // ----------------------------------------
  // Supplier
  // ----------------------------------------
  supplier: {
    type: 'supplier',
    label: getEntityLabel('supplier'),
    labelPlural: getEntityPluralLabel('supplier'),
    minSearchLength: 2, // Performance: require 2+ chars before searching
    tableRoute: '/info?activeTab=suppliers',
    tableColumn: 'q',

    searchFn: async (query: string, signal?: AbortSignal): Promise<SearchResult[]> => {
      try {
        const response = await supplierService.getAllAutocomplete(query, signal)
        if (!response?.data?.data) return []

        // Deduplicate by normalized ID (remove leading zeros)
        const normalizeId = (id: string): string => id.replace(/^0+/, '') || '0'
        const seenNormalized = new Map<string, SearchResult>()

        for (const supplier of response.data.data as SupplierShortDto[]) {
          const normalizedId = normalizeId(supplier.key)
          if (!seenNormalized.has(normalizedId)) {
            seenNormalized.set(normalizedId, {
              id: supplier.key,
              title: supplier.value || supplier.key,
              badge: supplier.key,
              badgeEntityType: 'supplier',
              entityType: 'supplier' as const
            })
          } else {
            // Prefer entry with fewer leading zeros
            const existing = seenNormalized.get(normalizedId)!
            if (supplier.key.length < existing.id.length) {
              seenNormalized.set(normalizedId, {
                id: supplier.key,
                title: supplier.value || supplier.key,
                badge: supplier.key,
                badgeEntityType: 'supplier',
                entityType: 'supplier' as const
              })
            }
          }
        }

        return Array.from(seenNormalized.values())
      } catch {
        return []
      }
    },

    getTitle: (item: unknown) => (item as SupplierShortDto).key,
    getSubtitle: (item: unknown) => (item as SupplierShortDto).value,
    detailRoute: (id: string) => `/info/supplier/${id}`
  },

  // ----------------------------------------
  // Family (Pattern-only, no autocomplete)
  // ----------------------------------------
  family: {
    type: 'family',
    label: getEntityLabel('family'),
    labelPlural: getEntityPluralLabel('family'),
    minSearchLength: 1,
    tableRoute: '/info?activeTab=products',
    tableColumn: 'q',

    // Family codes are short numeric IDs (e.g. "5018") — no dedicated search endpoint.
    // Echo the query back as a single result so the user can click/Enter to apply the filter.
    searchFn: async (query: string): Promise<SearchResult[]> => {
      const q = query.trim()
      if (!q) return []
      return [{ id: q, title: q, subtitle: 'Artikelfamilie', entityType: 'family' }]
    },

    getTitle: (item: unknown) => (item as { id: string }).id,
    getSubtitle: () => 'Artikelfamilie'
  },

  // ----------------------------------------
  // ADM (Preloaded)
  // ----------------------------------------
  adm: {
    type: 'adm',
    label: getEntityLabel('adm'),
    labelPlural: getEntityPluralLabel('adm'),
    minSearchLength: 0,
    preloaded: true,

    // ADM data is preloaded via useGetMyAdmNrs hook
    // Filtering happens client-side in useSearchResults
    searchFn: async (): Promise<SearchResult[]> => [],

    getTitle: (item: unknown) => {
      const adm = item as { key: string; value: string }
      return adm.key
    },
    getSubtitle: (item: unknown) => {
      const adm = item as { key: string; value: string }
      return adm.value
    }
  },

  // ----------------------------------------
  // IDM (Preloaded)
  // ----------------------------------------
  idm: {
    type: 'idm',
    label: getEntityLabel('idm'),
    labelPlural: getEntityPluralLabel('idm'),
    minSearchLength: 0,
    preloaded: true,

    // IDM data is preloaded via useGetMyIdmNrs hook
    // Filtering happens client-side in useSearchResults
    searchFn: async (): Promise<SearchResult[]> => [],

    getTitle: (item: unknown) => {
      const idm = item as { key: string; value: string }
      return idm.key
    },
    getSubtitle: (item: unknown) => {
      const idm = item as { key: string; value: string }
      return idm.value
    }
  },

  // ----------------------------------------
  // Company Group
  // ----------------------------------------
  companyGroup: {
    type: 'companyGroup',
    label: getEntityLabel('companyGroup'),
    labelPlural: getEntityPluralLabel('companyGroup'),
    minSearchLength: 2, // Performance: require 2+ chars before searching

    searchFn: async (query: string, signal?: AbortSignal): Promise<SearchResult[]> => {
      try {
        const response = await customerService.getAllAutocomplete(query, signal)
        if (!response?.data?.data) return []

        const groupsMap = new Map<string, SearchResult>()
        response.data.data.forEach((customer: CustomerShortDto) => {
          if (customer.companyGroupId && !groupsMap.has(customer.companyGroupId)) {
            groupsMap.set(customer.companyGroupId, {
              id: customer.companyGroupId,
              title: customer.companyGroupId,
              subtitle: customer.customerName,
              entityType: 'companyGroup' as const
            })
          }
        })
        return Array.from(groupsMap.values())
      } catch {
        return []
      }
    },

    getTitle: (item: unknown) => (item as { id: string }).id,
    getSubtitle: (item: unknown) => (item as { customerName?: string }).customerName
  },

  // ----------------------------------------
  // Contact
  // ----------------------------------------
  contact: {
    type: 'contact',
    label: getEntityLabel('contact'),
    labelPlural: getEntityPluralLabel('contact'),
    minSearchLength: 2,
    tableRoute: '/customerContacts',
    tableColumn: 'name',

    searchFn: async (query: string, signal?: AbortSignal): Promise<SearchResult[]> => {
      try {
        const response = await gridService.customerContacts.getAllPaged(
          {
            page: 1,
            pageSize: '10',
            sortColumn: 'name',
            sortDirection: 'asc',
            searchText: query
          },
          signal || new AbortController().signal
        )
        if (!response?.data?.data) return []
        return response.data.data.map((contact) => {
          const sublabelParts: string[] = []
          if (contact.anspEmail) sublabelParts.push(contact.anspEmail)
          if (contact.anspTel) sublabelParts.push(contact.anspTel)
          if (contact.anspMobil && !contact.anspTel) sublabelParts.push(contact.anspMobil)

          return {
            id: contact.id,
            title: contact.name || `${contact.adrNr}`,
            subtitle: sublabelParts.join(' • ') || contact.adrName,
            entityType: 'contact' as const
          }
        })
      } catch {
        return []
      }
    },

    getTitle: (item: unknown) => {
      const c = item as { name?: string; adrNr?: string }
      return c.name || c.adrNr || ''
    },
    getSubtitle: (item: unknown) => {
      const c = item as { anspEmail?: string; adrName?: string }
      return c.anspEmail || c.adrName
    }
  },

  // ----------------------------------------
  // Offer
  // ----------------------------------------
  offer: {
    type: 'offer',
    label: getEntityLabel('offer'),
    labelPlural: getEntityPluralLabel('offer'),
    minSearchLength: 1,
    tableRoute: '/spiralOffers',
    tableColumn: 'id',

    searchFn: async (query: string, signal?: AbortSignal): Promise<SearchResult[]> => {
      try {
        const response = await searchService.searchOffersGrid<ISpiralOfferGridDto>(
          { q: query, pageSize: 10, sortColumn: 'aufkDtauftrag', sortDirection: 'desc' },
          signal || new AbortController().signal
        )
        if (!response?.data?.data?.data) return []
        return response.data.data.data.map((offer) => ({
          id: offer.id,
          title: offer.id,
          subtitle: offer.adrAdresse1 || offer.adrNr,
          entityType: 'offer' as const
        }))
      } catch {
        return []
      }
    },

    getTitle: (item: unknown) => (item as ISpiralOfferGridDto).id,
    getSubtitle: (item: unknown) => {
      const o = item as ISpiralOfferGridDto
      return o.adrAdresse1 || o.adrNr
    },
    detailRoute: (id: string) => `/spiralOffers/${id}`
  },

  // ----------------------------------------
  // Contract
  // ----------------------------------------
  contract: {
    type: 'contract',
    label: getEntityLabel('contract'),
    labelPlural: getEntityPluralLabel('contract'),
    minSearchLength: 1,
    tableRoute: '/contracts',
    tableColumn: 'id',

    searchFn: async (query: string, signal?: AbortSignal): Promise<SearchResult[]> => {
      try {
        const response = await searchService.searchContractsGrid<ContractGridDto>(
          { q: query, pageSize: 10, sortColumn: 'createdAt', sortDirection: 'desc' },
          signal || new AbortController().signal
        )
        if (!response?.data?.data?.data) return []
        return response.data.data.data.map((contract) => ({
          id: contract.id,
          title: contract.id,
          subtitle: contract.customerName || contract.customerNr,
          entityType: 'contract' as const
        }))
      } catch {
        return []
      }
    },

    getTitle: (item: unknown) => (item as ContractGridDto).id,
    getSubtitle: (item: unknown) => {
      const c = item as ContractGridDto
      return c.customerName || c.customerNr
    },
    detailRoute: (id: string) => `/contracts/${id}`
  },

  // ----------------------------------------
  // Order
  // ----------------------------------------
  order: {
    type: 'order',
    label: getEntityLabel('order'),
    labelPlural: getEntityPluralLabel('order'),
    minSearchLength: 1,
    tableRoute: '/orders',
    tableColumn: 'id',

    searchFn: async (query: string, signal?: AbortSignal): Promise<SearchResult[]> => {
      try {
        const response = await searchService.searchOrdersGrid<OrderGridDto>(
          { q: query, pageSize: 10, sortColumn: 'createdDate', sortDirection: 'desc' },
          signal || new AbortController().signal
        )
        if (!response?.data?.data?.data) return []
        return response.data.data.data.map((order) => ({
          id: order.id,
          title: order.id,
          subtitle: order.supplierName || order.supplierId,
          entityType: 'order' as const
        }))
      } catch {
        return []
      }
    },

    getTitle: (item: unknown) => (item as OrderGridDto).id,
    getSubtitle: (item: unknown) => {
      const o = item as OrderGridDto
      return o.supplierName || o.supplierId
    },
    detailRoute: (id: string) => `/orders/${id}`
  },

  // ----------------------------------------
  // Invoice
  // ----------------------------------------
  invoice: {
    type: 'invoice',
    label: getEntityLabel('invoice'),
    labelPlural: getEntityPluralLabel('invoice'),
    minSearchLength: 1,
    tableRoute: '/sales',
    tableColumn: 'fakturenNummer',

    searchFn: async (query: string, signal?: AbortSignal): Promise<SearchResult[]> => {
      try {
        const response = await searchService.searchSalesGrid<SaleGridDto>(
          { q: query, fakturenNummer: query, pageSize: 10, sortColumn: 'AuftragsNummer', sortDirection: 'desc' },
          signal || new AbortController().signal
        )
        if (!response?.data?.data?.data) return []

        // Deduplicate by invoice number
        const seen = new Set<string>()
        return response.data.data.data
          .filter((sale) => {
            if (!sale.fakturenNummer || seen.has(sale.fakturenNummer)) return false
            seen.add(sale.fakturenNummer)
            return true
          })
          .map((sale) => ({
            id: sale.fakturenNummer!,
            title: sale.fakturenNummer!,
            subtitle: sale.name,
            entityType: 'invoice' as const
          }))
      } catch {
        return []
      }
    },

    getTitle: (item: unknown) => (item as SaleGridDto).fakturenNummer || '',
    getSubtitle: (item: unknown) => (item as SaleGridDto).name
  },

  // ----------------------------------------
  // Sales Order
  // ----------------------------------------
  salesOrder: {
    type: 'salesOrder',
    label: getEntityLabel('salesOrder'),
    labelPlural: getEntityPluralLabel('salesOrder'),
    minSearchLength: 1,
    tableRoute: '/sales',
    tableColumn: 'auftragsNummer',

    searchFn: async (query: string, signal?: AbortSignal): Promise<SearchResult[]> => {
      try {
        const response = await searchService.searchSalesGrid<SaleGridDto>(
          { q: query, auftragsNummer: query, pageSize: 10, sortColumn: 'AuftragsNummer', sortDirection: 'desc' },
          signal || new AbortController().signal
        )
        if (!response?.data?.data?.data) return []

        // Deduplicate by order number
        const seen = new Set<string>()
        return response.data.data.data
          .filter((sale) => {
            if (!sale.auftragsNummer || seen.has(sale.auftragsNummer)) return false
            seen.add(sale.auftragsNummer)
            return true
          })
          .map((sale) => ({
            id: sale.auftragsNummer!,
            title: sale.auftragsNummer!,
            subtitle: sale.name,
            entityType: 'salesOrder' as const
          }))
      } catch {
        return []
      }
    },

    getTitle: (item: unknown) => (item as SaleGridDto).auftragsNummer || '',
    getSubtitle: (item: unknown) => (item as SaleGridDto).name
  },

  // ----------------------------------------
  // Delivery Note
  // ----------------------------------------
  deliveryNote: {
    type: 'deliveryNote',
    label: getEntityLabel('deliveryNote'),
    labelPlural: getEntityPluralLabel('deliveryNote'),
    minSearchLength: 1,
    tableRoute: '/sales',
    tableColumn: 'lskNummer',

    searchFn: async (query: string, signal?: AbortSignal): Promise<SearchResult[]> => {
      try {
        const response = await searchService.searchSalesGrid<SaleGridDto>(
          { q: query, lskNummer: query, pageSize: 10, sortColumn: 'AuftragsNummer', sortDirection: 'desc' },
          signal || new AbortController().signal
        )
        if (!response?.data?.data?.data) return []

        // Deduplicate by delivery note number
        const seen = new Set<string>()
        return response.data.data.data
          .filter((sale) => {
            if (!sale.lskNummer || seen.has(sale.lskNummer)) return false
            seen.add(sale.lskNummer)
            return true
          })
          .map((sale) => ({
            id: sale.lskNummer!,
            title: sale.lskNummer!,
            subtitle: sale.name,
            entityType: 'deliveryNote' as const
          }))
      } catch {
        return []
      }
    },

    getTitle: (item: unknown) => (item as SaleGridDto).lskNummer || '',
    getSubtitle: (item: unknown) => (item as SaleGridDto).name
  },

  // ----------------------------------------
  // Free Text (No autocomplete)
  // ----------------------------------------
  freeText: {
    type: 'freeText',
    label: getEntityLabel('freeText'),
    labelPlural: getEntityPluralLabel('freeText'),
    minSearchLength: 1,

    // Free text search is handled externally - no autocomplete
    searchFn: async (): Promise<SearchResult[]> => [],

    getTitle: () => ''
  },

  // ----------------------------------------
  // Campaign (No autocomplete - internal entity)
  // ----------------------------------------
  campaign: {
    type: 'campaign',
    label: getEntityLabel('campaign'),
    labelPlural: getEntityPluralLabel('campaign'),
    minSearchLength: 2,
    tableRoute: '/campaigns',
    tableColumn: 'id',

    // Campaigns are filtered via dedicated UI, no autocomplete search
    searchFn: async (): Promise<SearchResult[]> => [],

    getTitle: (item: unknown) => (item as { id: string }).id,
    getSubtitle: (item: unknown) => (item as { name?: string }).name,
    detailRoute: (id: string) => `/campaigns/${id}`
  },

  // ----------------------------------------
  // Employee (No autocomplete - internal entity)
  // ----------------------------------------
  employee: {
    type: 'employee',
    label: getEntityLabel('employee'),
    labelPlural: getEntityPluralLabel('employee'),
    minSearchLength: 2,
    tableRoute: '/employees',
    tableColumn: 'id',

    // Employees are filtered via dedicated UI, no autocomplete search
    searchFn: async (): Promise<SearchResult[]> => [],

    getTitle: (item: unknown) => (item as { id: string }).id,
    getSubtitle: (item: unknown) => (item as { name?: string }).name,
    detailRoute: (id: string) => `/employees/${id}`
  },

  // ----------------------------------------
  // PVA (Produktverantwortlicher - 2-letter code, same as IDM)
  // ----------------------------------------
  pva: {
    type: 'pva',
    label: getEntityLabel('pva'),
    labelPlural: getEntityPluralLabel('pva'),
    minSearchLength: 0,
    preloaded: true,
    tableRoute: '/backlogs',
    tableColumn: 'productResponsibleId',

    // PVA data is preloaded via useGetPvas hook
    // Filtering happens client-side in useSearchResults
    searchFn: async (): Promise<SearchResult[]> => [],

    getTitle: (item: unknown) => {
      const pva = item as { key: string; value: string }
      return pva.key
    },
    getSubtitle: (item: unknown) => {
      const pva = item as { key: string; value: string }
      return pva.value
    },
    detailRoute: () => '/backlogs'
  },

  // ----------------------------------------
  // Product Number (Article Number search by ID prefix)
  // ----------------------------------------
  productNumber: {
    type: 'productNumber',
    label: getEntityLabel('productNumber'),
    labelPlural: getEntityPluralLabel('productNumber'),
    minSearchLength: 2,
    tableRoute: '/info?activeTab=products',
    tableColumn: 'id',

    searchFn: async (query: string, signal?: AbortSignal): Promise<SearchResult[]> => {
      try {
        // Use Meilisearch free-text search (id is a SQL-only filter with StartsWith matching)
        const response = await searchService.searchProductsGrid<ProductGridDto>(
          {
            q: query,
            pageSize: 10,
            sortColumn: 'id',
            sortDirection: 'asc',
            mode: 'full',
          },
          signal || new AbortController().signal
        )
        if (!response?.data?.data?.data) return []
        return response.data.data.data.map((product: ProductGridDto) => ({
          id: product.id,
          title: product.id,
          subtitle: product.name,
          image: product.imgUrl,
          entityType: 'productNumber' as const
        }))
      } catch {
        return []
      }
    },

    getTitle: (item: unknown) => (item as ProductGridDto).id,
    getSubtitle: (item: unknown) => (item as ProductGridDto).name,
    detailRoute: (id: string) => `/info/product/${id}`
  },

  // ----------------------------------------
  // Supplier Article Number (No autocomplete - manual entry)
  // ----------------------------------------
  supplierArticleNumber: {
    type: 'supplierArticleNumber',
    label: getEntityLabel('supplierArticleNumber'),
    labelPlural: getEntityPluralLabel('supplierArticleNumber'),
    minSearchLength: 1,
    tableRoute: '/info?activeTab=products',
    tableColumn: 'supplierArticleNumber',

    searchFn: async (query: string, signal?: AbortSignal): Promise<SearchResult[]> => {
      try {
        // Use Meilisearch grid endpoint with productIdSupplier filter + mode=full
        // to get supplierArticleNumber populated from SQL enrichment
        const response = await searchService.searchProductsGrid<ProductGridDto>(
          {
            q: '',
            productIdSupplier: query,
            pageSize: 10,
            sortColumn: 'id',
            sortDirection: 'asc',
            mode: 'full',
          },
          signal || new AbortController().signal
        )
        if (!response?.data?.data?.data) return []
        return response.data.data.data.map((product: ProductGridDto) => ({
          id: product.supplierArticleNumber || query,
          title: product.name || product.id,
          badge: product.id,
          badgeEntityType: 'product' as const,
          secondaryBadge: product.supplierArticleNumber || undefined,
          secondaryBadgeEntityType: product.supplierArticleNumber ? ('supplier' as const) : undefined,
          image: product.imgUrl,
          entityType: 'supplierArticleNumber' as const
        }))
      } catch {
        return []
      }
    },

    getTitle: (item: unknown) => (item as { id: string }).id,
    getSubtitle: () => 'Lief.-Art.-Nr.'
  },

  // ----------------------------------------
  // Department (No autocomplete - internal entity)
  // ----------------------------------------
  department: {
    type: 'department',
    label: getEntityLabel('department'),
    labelPlural: getEntityPluralLabel('department'),
    minSearchLength: 2,
    tableRoute: '/departments',
    tableColumn: 'id',

    // Departments are filtered via dedicated UI, no autocomplete search
    searchFn: async (): Promise<SearchResult[]> => [],

    getTitle: (item: unknown) => (item as { id: string }).id,
    getSubtitle: (item: unknown) => (item as { name?: string }).name,
    detailRoute: (id: string) => `/departments/${id}`
  }
}

// ============================================
// Builder Functions (Single Source of Truth)
// ============================================

/**
 * Build a consistent SearchResult for a product exact match.
 * Used by UnifiedSearch and SplitSearchBar to ensure identical display.
 */
export function buildProductSearchResult(product: {
  id: string
  name?: string
  imgUrl?: string
  supplier?: { supplierProductId?: string }
}): SearchResult {
  return {
    id: product.id,
    title: product.name || product.id,
    badge: product.id,
    badgeEntityType: 'product',
    secondaryBadge: product.supplier?.supplierProductId || undefined,
    secondaryBadgeEntityType: product.supplier?.supplierProductId ? 'supplier' : undefined,
    image: product.imgUrl,
    entityType: 'product',
  }
}

/**
 * Build a consistent SearchResult for a customer.
 * Used by UnifiedSearch exact match and autocomplete.
 */
export function buildCustomerSearchResult(customer: {
  id?: string
  customerName?: string
  customerShortName?: string
  postalCode?: string
  street?: string
  city?: string
  adm?: string
}): SearchResult {
  const customerId = String(customer.id || '').replace(/^0+/, '') || '0'
  const isCompanyGroup = customerId.startsWith('55')
  const entityType = isCompanyGroup ? ('companyGroup' as const) : ('customer' as const)
  const descParts = [customer.postalCode, customer.city || customer.street].filter(Boolean)
  return {
    id: customer.id || '',
    title: customer.customerName || customer.customerShortName || customer.id || '',
    description: descParts.length > 0 ? descParts.join(' ') : undefined,
    entityType,
    badge: customer.id || '',
    badgeEntityType: entityType,
    secondaryBadge: customer.adm || undefined,
    secondaryBadgeEntityType: customer.adm ? 'adm' : undefined,
  }
}

/**
 * Build a synthetic "direkt öffnen" result for a recognized entity ID pattern.
 */
export function buildSyntheticResult(id: string, entityType: SearchEntityType): SearchResult {
  const label = getEntityLabel(entityType)
  return {
    id,
    title: id,
    subtitle: `${label} direkt öffnen`,
    entityType,
  }
}

// ============================================
// Helper Functions
// ============================================

/**
 * Get config for a specific entity type
 */
export const getEntityConfig = (type: SearchEntityType): EntityConfig => {
  return ENTITY_CONFIGS[type]
}

/**
 * Get configs for multiple entity types
 */
export const getEntityConfigs = (types: readonly SearchEntityType[]): EntityConfig[] => {
  return types.map((type) => ENTITY_CONFIGS[type])
}

/**
 * Get all searchable entity types (excluding freeText)
 */
export const getSearchableEntityTypes = (): SearchEntityType[] => {
  return Object.keys(ENTITY_CONFIGS).filter((type) => type !== 'freeText') as SearchEntityType[]
}

/**
 * Get preloaded entity types (ADM, IDM)
 */
export const getPreloadedEntityTypes = (): SearchEntityType[] => {
  return Object.entries(ENTITY_CONFIGS)
    .filter(([, config]) => config.preloaded)
    .map(([type]) => type as SearchEntityType)
}
