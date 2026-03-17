import type { KpiColumnDef } from '../types'
import type { YearlyProductSellStatistic } from '@/api/dtos/yearyProductSellStatistic'

/**
 * KPI column configuration for Product statistics
 *
 * These columns are displayed in the KPI section of the StatPivotTable
 * when showing product sales statistics.
 *
 * Order (left → right):
 * K | Z | Umsatz | BGW | ROA | Ø VK | Verbr. | Verk. | Ø V/M | Ø M
 */
export const productKpiColumns: KpiColumnDef<YearlyProductSellStatistic>[] = [
  {
    id: 'customerCount',
    header: 'K',
    headerTitle: 'Kunden',
    field: 'customerCount',
    format: 'number',
    description: 'Anzahl Kunden, die den Artikel gekauft haben'
  },
  {
    id: 'rowCount',
    header: 'Z',
    headerTitle: 'Zeilen/Positionen',
    field: 'rowCount',
    format: 'number',
    description: 'Anzahl der fakturierten Zeilen'
  },
  {
    id: 'income',
    header: 'Umsatz',
    headerTitle: 'Gesamtumsatz',
    field: 'income',
    format: 'currency',
    color: 'success',
    description: 'Gesamtumsatz in €'
  },
  {
    id: 'profit',
    header: 'BGW',
    headerTitle: 'Bruttogewinn',
    field: 'profit',
    format: 'currency',
    color: 'success',
    restricted: true,
    description: 'Bruttogewinn in €'
  },
  {
    id: 'averageMargin',
    header: 'ROA',
    headerTitle: 'ROA',
    field: 'averageMargin',
    format: 'percent',
    color: 'secondary',
    restricted: true,
    description: 'Rohertragsabschlagsberechnung in %'
  },
  {
    id: 'averageSellPrice',
    header: 'Ø VK',
    headerTitle: 'Ø Verkaufspreis',
    field: 'averageSellPrice',
    format: 'currency',
    permission: 'Consumptions',
    description: 'Durchschnittlicher Verkaufspreis',
    chartable: false // Derived value, no monthly time series
  },
  {
    id: 'consumption',
    header: 'Verbr.',
    headerTitle: 'Verbrauch pro Jahr',
    field: 'consumption',
    format: 'number',
    color: 'warning',
    permission: 'Consumptions',
    description: 'Gesamtverbrauch im Jahr'
  },
  {
    id: 'quantity',
    header: 'Verk.',
    headerTitle: 'Verkäufe Gesamt',
    field: 'quantity',
    format: 'number',
    color: 'primary',
    description: 'Verkaufte Menge'
  },
  {
    id: 'averageMonthlyConsumption',
    header: 'Ø V/M',
    headerTitle: 'Ø Verbrauch pro Monat',
    field: 'averageMonthlyConsumption',
    format: 'integer',
    color: 'warning',
    permission: 'Consumptions',
    description: 'Durchschnittlicher Verbrauch pro Monat',
    chartable: false // Derived value, no monthly time series
  },
  {
    id: 'monthlyAverage',
    header: 'Ø M',
    headerTitle: 'Ø Menge pro Monat',
    field: 'monthlyAverage',
    format: 'integer',
    description: 'Durchschnittlich verkaufte Menge pro Monat',
    chartable: false // Derived value, no monthly time series
  }
]
