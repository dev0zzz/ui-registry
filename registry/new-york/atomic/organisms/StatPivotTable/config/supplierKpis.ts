import type { KpiColumnDef } from '../types'
import type { YearlySupplierSellStatisticDto } from '@/api/dtos/YearlySupplierSellStati'

/**
 * KPI column configuration for Supplier statistics
 *
 * These columns are displayed in the KPI section of the StatPivotTable
 * when showing supplier sales statistics.
 */
export const supplierKpiColumns: KpiColumnDef<YearlySupplierSellStatisticDto>[] = [
  {
    id: 'quantity',
    header: 'B',
    headerTitle: 'Bestellungen',
    field: 'quantity',
    format: 'number',
    description: 'Gesamtmenge bestellter Artikel'
  },
  {
    id: 'positionCount',
    header: 'Z',
    headerTitle: 'Zeilen/Positionen',
    field: 'positionCount',
    format: 'number',
    description: 'Anzahl der Bestellpositionen'
  },
  {
    id: 'purchaseCount',
    header: 'M',
    headerTitle: 'Bestellungen',
    field: 'purchaseCount',
    format: 'number',
    description: 'Anzahl der Einkaufsbestellungen'
  },
  {
    id: 'orderValue',
    header: 'EK Vol.',
    headerTitle: 'Einkaufsvolumen',
    field: 'orderValue',
    format: 'currency',
    color: 'warning',
    restricted: true,
    description: 'Gesamtes Einkaufsvolumen in €'
  },
  {
    id: 'averageOrderValue',
    header: 'Ø Best.',
    headerTitle: 'Ø Bestellwert',
    field: 'averageOrderValue',
    format: 'currency',
    color: 'warning',
    restricted: true,
    description: 'Durchschnittlicher Bestellwert'
  },
  {
    id: 'grossIncome',
    header: 'VK Ums.',
    headerTitle: 'Verkaufsumsatz',
    field: 'grossIncome',
    format: 'currency',
    color: 'success',
    description: 'Gesamter Verkaufsumsatz in €'
  },
  {
    id: 'grossProfit',
    header: 'BGW',
    headerTitle: 'Bruttogewinn',
    field: 'grossProfit',
    format: 'currency',
    color: 'success',
    restricted: true,
    description: 'Bruttogewinn in €'
  },
  {
    id: 'contributionMargin',
    header: 'ROA',
    headerTitle: 'ROA',
    field: 'contributionMargin',
    format: 'percent',
    color: 'secondary',
    restricted: true,
    description: 'Rohertragsabschlagsberechnung in %'
  },
  {
    id: 'customerCount',
    header: 'K',
    headerTitle: 'Kunden',
    field: 'customerCount',
    format: 'number',
    description: 'Anzahl belieferter Kunden'
  },
  {
    id: 'productCount',
    header: 'P',
    headerTitle: 'Produkte',
    field: 'productCount',
    format: 'number',
    description: 'Anzahl verschiedener Produkte'
  }
]
