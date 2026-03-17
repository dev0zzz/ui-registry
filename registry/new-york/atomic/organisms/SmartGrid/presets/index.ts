/**
 * SmartGrid Presets Registry
 *
 * Maps SmartGrid preset names to their full configurations:
 * - Grid adapter preset (for data fetching)
 * - Column factory function
 * - Filter definitions
 * - Context ID mapping (how component props map to backend params)
 * - UI configuration (search placeholder, title, etc.)
 *
 * Presets are organized by domain in separate files for maintainability.
 */

import type { DataGridFilter } from '../../DataGrid/types'
import type { SmartGridPresetName } from '../types'
import type { SmartGridPresetConfig } from './types'

// ============================================
// Domain Imports
// ============================================

// Customer domain (8 presets)
import {
  customerOffers,
  customerContracts,
  customerSales,
  customerNotSold,
  customerTopProducts,
  customerPurchasedProducts,
  customerArticleRevenue
} from './domains/customer'

// Customer Prices domain (1 preset)
import { customerPrices } from './domains/customerPrices'

// Customer Discounts domain (1 preset)
import { customerDiscounts } from './domains/customerDiscounts'

// Product domain (4 presets)
import { productVariants, productSets, productSales, productNotSold } from './domains/product'

// Supplier domain (5 presets)
import { supplierSales, supplierTopProducts, supplierOrders, supplierProducts, supplierOfferPositions } from './domains/supplier'

// Employee domain (5 presets)
import {
  employees,
  employeePresences,
  employeeDocuments,
  employeeHistory,
  employeeChangeHistory
} from './domains/employee'

// Workhour domain (8 presets)
import {
  workhourTracking,
  absences,
  timeTypes,
  nonWorkingDays,
  dailyWorkSummary,
  employeeContracts,
  monthlyWorkSummary,
  dailyWorkSummaryMatrix
} from './domains/workhours'

// Info pages (4 presets)
import { products, customers, suppliers, contacts } from './domains/infoPages'

// Full pages (6 presets)
import { offers, contracts, sales, orders, departments, notSold, backlogs, backlogPositions, vertreterlager } from './domains/fullPages'

// Positions (4 presets)
import { offerPositions, contractPositions, orderPositions, offerDetailPositions } from './domains/positions'

// ============================================
// Preset Registry
// ============================================

/**
 * Complete registry of all SmartGrid presets.
 */
export const SMART_GRID_PRESETS: Record<SmartGridPresetName, SmartGridPresetConfig> = {
  // Customer Detail Tabs
  customerOffers,
  customerContracts,
  customerSales,
  customerNotSold,
  customerTopProducts,
  customerPurchasedProducts,
  customerArticleRevenue,
  customerPrices,
  customerDiscounts,

  // Product Detail Tabs
  productVariants,
  productSets,
  productSales,
  productNotSold,

  // Supplier Detail Tabs
  supplierSales,
  supplierTopProducts,
  supplierOrders,
  supplierProducts,
  supplierOfferPositions,

  // Employee Grids
  employees,
  employeePresences,
  employeeDocuments,
  employeeHistory,
  employeeChangeHistory,

  // Workhour Grids
  workhourTracking,
  absences,
  timeTypes,
  nonWorkingDays,
  dailyWorkSummary,
  employeeContracts,
  monthlyWorkSummary,
  dailyWorkSummaryMatrix,

  // Info Page Grids
  products,
  customers,
  suppliers,
  contacts,

  // Full Page Grids
  offers,
  contracts,
  sales,
  orders,
  departments,
  notSold,
  backlogs,
  backlogPositions,
  vertreterlager,

  // Position Grids
  offerPositions,
  contractPositions,
  orderPositions,
  offerDetailPositions
}

// ============================================
// Helper Functions
// ============================================

/**
 * Get preset configuration by name
 */
export function getSmartGridPreset(preset: SmartGridPresetName): SmartGridPresetConfig {
  return SMART_GRID_PRESETS[preset]
}

/**
 * Get filter definitions for a preset
 * @param preset - The preset name
 * @param options - Options including hideContextFilters and any custom filter options (e.g., canShowVKGroups)
 */
export function getPresetFilters(
  preset: SmartGridPresetName,
  options: { hideContextFilters?: boolean; [key: string]: unknown } = {}
): DataGridFilter[] {
  const config = SMART_GRID_PRESETS[preset]
  if (!config.filters) return []

  if (typeof config.filters === 'function') {
    return config.filters(options)
  }
  return config.filters
}
