/**
 * Search Presets for UnifiedSearch
 *
 * Predefined entity combinations for common search scenarios.
 */

import type { SearchEntityType } from '@/components/atomic/atoms/EntityIcon'
import type { SearchPreset } from './types'

// ============================================
// Preset Definitions
// ============================================

export const SEARCH_PRESETS: Record<string, SearchPreset> = {
  // ----------------------------------------
  // Sidebar Quick Search
  // Most common entities for global search
  // ----------------------------------------
  sidebar: {
    id: 'sidebar',
    label: 'Schnellsuche',
    entities: ['customer', 'product', 'supplier']
  },

  // ----------------------------------------
  // Customer-related searches
  // ----------------------------------------
  customer: {
    id: 'customer',
    label: 'Kundensuche',
    entities: ['customer', 'adm', 'idm', 'companyGroup']
  },

  // ----------------------------------------
  // Product-related searches
  // ----------------------------------------
  product: {
    id: 'product',
    label: 'Artikelsuche',
    entities: ['product', 'family', 'supplier', 'supplierArticleNumber']
  },

  // ----------------------------------------
  // Product only (no supplier)
  // ----------------------------------------
  productOnly: {
    id: 'productOnly',
    label: 'Nur Artikel',
    entities: ['product']
  },

  // ----------------------------------------
  // Contact search
  // ----------------------------------------
  contact: {
    id: 'contact',
    label: 'Kontaktsuche',
    entities: ['customer', 'adm', 'contact']
  },

  // ----------------------------------------
  // Offer search
  // ----------------------------------------
  offer: {
    id: 'offer',
    label: 'Angebotssuche',
    entities: ['offer', 'customer', 'adm']
  },

  // ----------------------------------------
  // Contract search
  // ----------------------------------------
  contract: {
    id: 'contract',
    label: 'Auftragssuche',
    entities: ['contract', 'customer', 'adm']
  },

  // ----------------------------------------
  // Sales (complex - many entities)
  // ----------------------------------------
  sales: {
    id: 'sales',
    label: 'Verkaufssuche',
    entities: [
      'customer',
      'product',
      'supplier',
      'family',
      'adm',
      'idm',
      'companyGroup',
      'invoice',
      'salesOrder',
      'deliveryNote'
    ]
  },

  // ----------------------------------------
  // Not Sold (products not sold to customers)
  // ----------------------------------------
  notSold: {
    id: 'notSold',
    label: 'Nicht Verkauft',
    entities: ['customer', 'product', 'supplier', 'adm', 'idm', 'family']
  },

  // ----------------------------------------
  // Order search
  // ----------------------------------------
  order: {
    id: 'order',
    label: 'Bestellungssuche',
    entities: ['order', 'supplier']
  },

  // ----------------------------------------
  // Campaign Customers (Bestandskunden)
  // ----------------------------------------
  campaignCustomers: {
    id: 'campaignCustomers',
    label: 'Kampagnen-Kunden',
    entities: ['customer', 'adm', 'idm']
  },

  // ----------------------------------------
  // New Customers (Neukunden - no customerId)
  // ----------------------------------------
  newCustomers: {
    id: 'newCustomers',
    label: 'Neukunden',
    entities: ['adm', 'idm']
  },

  // ----------------------------------------
  // Supplier only
  // ----------------------------------------
  supplier: {
    id: 'supplier',
    label: 'Lieferantensuche',
    entities: ['supplier']
  },

  // ----------------------------------------
  // Department (free-text only, no entity autocomplete)
  // ----------------------------------------
  department: {
    id: 'department',
    label: 'Abteilungssuche',
    entities: []
  },

  // ----------------------------------------
  // Employee (free-text only, no entity autocomplete)
  // ----------------------------------------
  employee: {
    id: 'employee',
    label: 'Mitarbeitersuche',
    entities: []
  },

  // ----------------------------------------
  // Backlog (products with backlog, filterable by employee/PVA)
  // ----------------------------------------
  backlog: {
    id: 'backlog',
    label: 'Rückstandsuche',
    entities: ['product', 'supplier', 'pva']
  },

  // ----------------------------------------
  // Backlog Positions (Offene Lieferzeilen)
  // ----------------------------------------
  backlogPosition: {
    id: 'backlogPosition',
    label: 'Positionssuche',
    entities: ['product', 'customer', 'pva', 'adm', 'idm', 'salesOrder']
  },

  // ----------------------------------------
  // Vertreterlager (products in agent warehouses)
  // ----------------------------------------
  vertreterlager: {
    id: 'vertreterlager',
    label: 'Vertreterlagersuche',
    entities: ['product', 'customer', 'adm']
  },

  // ----------------------------------------
  // All entities (for command palette)
  // ----------------------------------------
  all: {
    id: 'all',
    label: 'Alle durchsuchen',
    entities: [
      'customer',
      'product',
      'supplier',
      'adm',
      'idm',
      'companyGroup',
      'contact',
      'offer',
      'contract',
      'order',
      'invoice',
      'salesOrder',
      'deliveryNote'
    ]
  }
}

// ============================================
// Helper Functions
// ============================================

/**
 * Get a preset by ID
 */
export const getPreset = (presetId: string): SearchPreset | undefined => {
  return SEARCH_PRESETS[presetId]
}

/**
 * Get entities for a preset (with fallback to sidebar)
 */
export const getPresetEntities = (presetId?: string): SearchEntityType[] => {
  if (!presetId) return SEARCH_PRESETS.sidebar.entities
  return SEARCH_PRESETS[presetId]?.entities || SEARCH_PRESETS.sidebar.entities
}

/**
 * Get all available preset IDs
 */
export const getPresetIds = (): string[] => {
  return Object.keys(SEARCH_PRESETS)
}

/**
 * Check if a preset exists
 */
export const hasPreset = (presetId: string): boolean => {
  return presetId in SEARCH_PRESETS
}
