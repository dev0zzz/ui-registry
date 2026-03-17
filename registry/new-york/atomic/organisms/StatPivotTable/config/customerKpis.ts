import type { KpiColumnDef } from '../types'
import type { YearlyProductSellStatistic } from '@/api/dtos/yearyProductSellStatistic'

/**
 * KPI column configuration for Customer statistics
 *
 * These columns are displayed in the KPI section of the StatPivotTable
 * when showing customer sales statistics.
 *
 * Note: Customer statistics use the YearlyProductSellStatistic type
 * as it contains the same fields needed for customer view.
 */
export const customerKpiColumns: KpiColumnDef<YearlyProductSellStatistic>[] = [
  {
    id: 'quantity',
    header: 'M',
    headerTitle: 'Menge',
    field: 'quantity',
    format: 'number',
    description: 'Verkaufte Menge'
  },
  {
    id: 'rowCount',
    header: 'Z',
    headerTitle: 'Zeilen',
    field: 'rowCount',
    format: 'number',
    description: 'Anzahl der fakturierten Zeilen'
  },
  {
    id: 'offerCount',
    header: 'AN',
    headerTitle: 'Angebote',
    field: 'offerCount',
    format: 'number',
    description: 'Anzahl der Angebote'
  },
  {
    id: 'contractCount',
    header: 'AU',
    headerTitle: 'Aufträge',
    field: 'contractCount',
    format: 'number',
    description: 'Anzahl der Aufträge'
  },
  {
    id: 'productCount',
    header: 'P',
    headerTitle: 'Produkte',
    field: 'productCount',
    format: 'number',
    description: 'Anzahl verschiedener gekaufter Produkte'
  },
  {
    id: 'income',
    header: 'Umsatz',
    headerTitle: 'Umsatz',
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
  }
]
