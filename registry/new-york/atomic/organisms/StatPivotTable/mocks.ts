/**
 * StatPivotTable Mock Data
 *
 * Mock data generators for Storybook stories and testing.
 * Separated from types.ts for cleaner organization.
 */

import type { YearlyProductSellStatistic } from '@/api/dtos/yearyProductSellStatistic'
import type { MonthlyProductSellStatistic } from '@/api/dtos/monthlyProductSellStatistic'
import type {
  YearlySupplierSellStatisticDto,
  MonthlySupplierSellStatisticDto
} from '@/api/dtos/YearlySupplierSellStati'

// ============================================
// Mock Data Generators
// ============================================

function generateProductMonthlyStats(year: string, baseQuantity: number): MonthlyProductSellStatistic[] {
  const months: MonthlyProductSellStatistic[] = []
  for (let i = 1; i <= 12; i++) {
    const variation = Math.floor(Math.random() * 40) - 20
    const qty = Math.max(0, baseQuantity + variation)
    months.push({
      id: `${year}-${i}`,
      year,
      month: i.toString().padStart(2, '0'),
      quantity: qty,
      income: qty * 24.5,
      profit: qty * 8.2,
      contributionMargin: 33.5,
      contributionPrice: 16.3,
      rowCount: Math.floor(qty * 0.7),
      customerCount: Math.floor(qty * 0.3),
      contractCount: Math.floor(qty * 0.1),
      offerCount: Math.floor(qty * 0.15),
      averageMargin: '27',
      consumption: qty,
      productCount: 1
    })
  }
  return months
}

function generateSupplierMonthlyStats(year: string, baseQuantity: number): MonthlySupplierSellStatisticDto[] {
  const months: MonthlySupplierSellStatisticDto[] = []
  for (let i = 1; i <= 12; i++) {
    const variation = Math.floor(Math.random() * 100) - 50
    const qty = Math.max(0, baseQuantity + variation)
    months.push({
      year,
      month: i.toString().padStart(2, '0'),
      quantity: qty,
      positionCount: Math.floor(qty * 0.4),
      orderValue: qty * 18.5,
      averageOrderValue: 245.8,
      grossIncome: qty * 32.4,
      grossProfit: qty * 9.8,
      contributionMargin: 30.2,
      purchaseCount: Math.floor(qty * 0.15),
      customerCount: Math.floor(qty * 0.25),
      productCount: Math.floor(qty * 0.6)
    })
  }
  return months
}

// ============================================
// Product Mock Data
// ============================================

export const mockProductStatistics: YearlyProductSellStatistic[] = [
  {
    id: '2025',
    year: '2025',
    quantity: 1250,
    income: 45678.9,
    profit: 12345.67,
    contributionMargin: 27.5,
    contributionPrice: 15.8,
    monthlyAverage: 104,
    rowCount: 156,
    customerCount: 42,
    month: '',
    consumption: '1250',
    averageMonthlyConsumption: 104,
    averageSellPrice: '24.56',
    averageMargin: '27',
    offerCount: 23,
    contractCount: 18,
    productCount: 1,
    monthlyStatistics: generateProductMonthlyStats('2025', 104)
  },
  {
    id: '2024',
    year: '2024',
    quantity: 1420,
    income: 52340.5,
    profit: 14567.89,
    contributionMargin: 28.1,
    contributionPrice: 16.2,
    monthlyAverage: 118,
    rowCount: 189,
    customerCount: 48,
    month: '',
    consumption: '1420',
    averageMonthlyConsumption: 118,
    averageSellPrice: '25.12',
    averageMargin: '28',
    offerCount: 31,
    contractCount: 24,
    productCount: 1,
    monthlyStatistics: generateProductMonthlyStats('2024', 118)
  },
  {
    id: '2023',
    year: '2023',
    quantity: 1180,
    income: 41230.0,
    profit: 10890.45,
    contributionMargin: 26.4,
    contributionPrice: 14.9,
    monthlyAverage: 98,
    rowCount: 142,
    customerCount: 38,
    month: '',
    consumption: '1180',
    averageMonthlyConsumption: 98,
    averageSellPrice: '23.89',
    averageMargin: '26',
    offerCount: 19,
    contractCount: 15,
    productCount: 1,
    monthlyStatistics: generateProductMonthlyStats('2023', 98)
  },
  {
    id: '2022',
    year: '2022',
    quantity: 980,
    income: 33450.0,
    profit: 8567.34,
    contributionMargin: 25.6,
    contributionPrice: 14.2,
    monthlyAverage: 82,
    rowCount: 118,
    customerCount: 32,
    month: '',
    consumption: '980',
    averageMonthlyConsumption: 82,
    averageSellPrice: '22.45',
    averageMargin: '25',
    offerCount: 14,
    contractCount: 11,
    productCount: 1,
    monthlyStatistics: generateProductMonthlyStats('2022', 82)
  },
  {
    id: '2021',
    year: '2021',
    quantity: 760,
    income: 25680.0,
    profit: 6234.56,
    contributionMargin: 24.3,
    contributionPrice: 13.5,
    monthlyAverage: 63,
    rowCount: 92,
    customerCount: 26,
    month: '',
    consumption: '760',
    averageMonthlyConsumption: 63,
    averageSellPrice: '21.78',
    averageMargin: '24',
    offerCount: 10,
    contractCount: 8,
    productCount: 1,
    monthlyStatistics: generateProductMonthlyStats('2021', 63)
  }
]

// ============================================
// Supplier Mock Data
// ============================================

export const mockSupplierStatistics: YearlySupplierSellStatisticDto[] = [
  {
    year: '2025',
    quantity: 3450,
    positionCount: 1380,
    orderValue: 63825.0,
    averageOrderValue: 285.5,
    grossIncome: 111780.0,
    grossProfit: 33810.0,
    contributionMargin: 30.2,
    customerCount: 156,
    productCount: 423,
    purchaseCount: 224,
    monthlyStatistics: generateSupplierMonthlyStats('2025', 287)
  },
  {
    year: '2024',
    quantity: 4120,
    positionCount: 1648,
    orderValue: 76220.0,
    averageOrderValue: 312.4,
    grossIncome: 133488.0,
    grossProfit: 42716.16,
    contributionMargin: 32.0,
    customerCount: 178,
    productCount: 489,
    purchaseCount: 244,
    monthlyStatistics: generateSupplierMonthlyStats('2024', 343)
  },
  {
    year: '2023',
    quantity: 3280,
    positionCount: 1312,
    orderValue: 60680.0,
    averageOrderValue: 268.2,
    grossIncome: 106272.0,
    grossProfit: 31881.6,
    contributionMargin: 30.0,
    customerCount: 142,
    productCount: 398,
    purchaseCount: 226,
    monthlyStatistics: generateSupplierMonthlyStats('2023', 273)
  },
  {
    year: '2022',
    quantity: 2890,
    positionCount: 1156,
    orderValue: 53465.0,
    averageOrderValue: 245.8,
    grossIncome: 93636.0,
    grossProfit: 27152.44,
    contributionMargin: 29.0,
    customerCount: 128,
    productCount: 356,
    purchaseCount: 218,
    monthlyStatistics: generateSupplierMonthlyStats('2022', 241)
  },
  {
    year: '2021',
    quantity: 2340,
    positionCount: 936,
    orderValue: 43290.0,
    averageOrderValue: 228.4,
    grossIncome: 75816.0,
    grossProfit: 21228.48,
    contributionMargin: 28.0,
    customerCount: 104,
    productCount: 312,
    purchaseCount: 190,
    monthlyStatistics: generateSupplierMonthlyStats('2021', 195)
  }
]

// ============================================
// Customer Mock Data (uses Product structure)
// ============================================

export const mockCustomerStatistics: YearlyProductSellStatistic[] = [
  {
    id: '2025',
    year: '2025',
    quantity: 2450,
    income: 89234.5,
    profit: 24567.89,
    contributionMargin: 27.5,
    contributionPrice: 15.8,
    monthlyAverage: 204,
    rowCount: 312,
    customerCount: 1, // Always 1 for customer view
    month: '',
    consumption: '2450',
    averageMonthlyConsumption: 204,
    averageSellPrice: '36.42',
    averageMargin: '27',
    offerCount: 45,
    contractCount: 38,
    productCount: 156,
    monthlyStatistics: generateProductMonthlyStats('2025', 204)
  },
  {
    id: '2024',
    year: '2024',
    quantity: 2890,
    income: 105432.0,
    profit: 29520.96,
    contributionMargin: 28.0,
    contributionPrice: 16.4,
    monthlyAverage: 241,
    rowCount: 378,
    customerCount: 1,
    month: '',
    consumption: '2890',
    averageMonthlyConsumption: 241,
    averageSellPrice: '36.48',
    averageMargin: '28',
    offerCount: 52,
    contractCount: 44,
    productCount: 178,
    monthlyStatistics: generateProductMonthlyStats('2024', 241)
  },
  {
    id: '2023',
    year: '2023',
    quantity: 2120,
    income: 77384.0,
    profit: 20081.84,
    contributionMargin: 26.0,
    contributionPrice: 15.2,
    monthlyAverage: 177,
    rowCount: 268,
    customerCount: 1,
    month: '',
    consumption: '2120',
    averageMonthlyConsumption: 177,
    averageSellPrice: '36.50',
    averageMargin: '26',
    offerCount: 38,
    contractCount: 31,
    productCount: 142,
    monthlyStatistics: generateProductMonthlyStats('2023', 177)
  },
  {
    id: '2022',
    year: '2022',
    quantity: 1780,
    income: 64980.0,
    profit: 16244.0,
    contributionMargin: 25.0,
    contributionPrice: 14.6,
    monthlyAverage: 148,
    rowCount: 224,
    customerCount: 1,
    month: '',
    consumption: '1780',
    averageMonthlyConsumption: 148,
    averageSellPrice: '36.51',
    averageMargin: '25',
    offerCount: 28,
    contractCount: 22,
    productCount: 118,
    monthlyStatistics: generateProductMonthlyStats('2022', 148)
  },
  {
    id: '2021',
    year: '2021',
    quantity: 1340,
    income: 48906.0,
    profit: 11737.44,
    contributionMargin: 24.0,
    contributionPrice: 14.0,
    monthlyAverage: 112,
    rowCount: 168,
    customerCount: 1,
    month: '',
    consumption: '1340',
    averageMonthlyConsumption: 112,
    averageSellPrice: '36.50',
    averageMargin: '24',
    offerCount: 18,
    contractCount: 14,
    productCount: 92,
    monthlyStatistics: generateProductMonthlyStats('2021', 112)
  }
]

// ============================================
// Empty/Edge Case Mock Data
// ============================================

export const mockEmptyStatistics: YearlyProductSellStatistic[] = []

export const mockPartialStatistics: YearlyProductSellStatistic[] = [
  {
    ...mockProductStatistics[0],
    year: '2025',
    monthlyStatistics: generateProductMonthlyStats('2025', 104).slice(0, 6) // Only 6 months
  }
]
