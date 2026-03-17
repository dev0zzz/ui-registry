'use client'

import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { salesService } from '@/api/services/sale.service'
import type { SalesStatistics } from '@/components/atomic/organisms/SalesStatisticsBar/SalesStatisticsBar'
import type { SalesSumRequest } from '@/types/sales.types'

// ============================================
// Types
// ============================================

export interface UseSalesStatisticsOptions {
  /** Static context ID (customerId, productId, supplierId) */
  contextId?: string
  /** Backend parameter name for context (Id, ArtikelNummer, SupplierId) */
  staticContextParam: string
  /** Grid filter values */
  filterValues: Record<string, unknown>
  /** Show all data (bypass ADM filtering) */
  showAll?: boolean
  /** Enable query */
  enabled?: boolean
}

export interface UseSalesStatisticsResult {
  /** Sales statistics data */
  data: SalesStatistics | undefined
  /** Whether data is loading */
  isLoading: boolean
  /** Whether data is fetching (for subsequent requests) */
  isFetching: boolean
  /** Error if any */
  error: Error | null
}

// ============================================
// Hook
// ============================================

/**
 * Hook for fetching sales statistics summary
 *
 * Derives summary parameters from grid filterValues and calls the Sales/GetGridSum endpoint.
 * Used by SmartGrid to automatically show SalesStatisticsBar for sales-related presets.
 *
 * @example
 * ```tsx
 * const { data, isLoading } = useSalesStatistics({
 *   contextId: customerId,
 *   staticContextParam: 'Id',
 *   filterValues: gridData.filterValues,
 *   enabled: !!customerId,
 * })
 * ```
 */
export function useSalesStatistics(options: UseSalesStatisticsOptions): UseSalesStatisticsResult {
  const { contextId, staticContextParam, filterValues, showAll, enabled = true } = options

  // Convert filterValues to PascalCase backend params
  const summaryParams = useMemo<SalesSumRequest>(() => {
    const fv = filterValues

    // Get values with sensible defaults
    const year = fv.year ?? ''
    const month = fv.month ?? '00'
    // Backend expects empty string for "Alle", not the literal string "Alle"
    const origin = fv.origin
    const originValue = origin === 'Alle' || !origin ? '' : String(origin)

    return {
      // Static context filter (e.g., Id: customerId, ArtikelNummer: productId)
      ...(staticContextParam && contextId ? { [staticContextParam]: contextId } : {}),
      // Date/Origin filters
      year: String(year),
      month: String(month),
      origin: originValue,
      // Entity filters (all lowercase for SalesSumRequest type)
      id: fv.id ? String(fv.id) : undefined,
      artikelNummer: fv.artikelNummer ? String(fv.artikelNummer) : undefined,
      adm: fv.admId ? String(fv.admId) : undefined,
      supplierId: fv.supplierId ? String(fv.supplierId) : undefined,
      companyGroupId: fv.companyGroupId ? String(fv.companyGroupId) : undefined,
      fakturenNummer: fv.fakturenNummer ? String(fv.fakturenNummer) : undefined,
      auftragsNummer: fv.auftragsNummer ? String(fv.auftragsNummer) : undefined,
      lskNummer: fv.lskNummer ? String(fv.lskNummer) : undefined,
      searchText: fv.searchText ? String(fv.searchText) : undefined,
      // PascalCase variants (backend accepts both)
      Adm: fv.admId ? String(fv.admId) : undefined,
      Idm: fv.idmId ? String(fv.idmId) : undefined,
      // PrintMedia filter (split comma-separated string into array)
      printMediaIds: fv.printMediaIds ? String(fv.printMediaIds).split(',').filter(Boolean) : undefined,
      // ShowAll bypass (skip ADM filtering)
      showAll: showAll || undefined,
      // Region (AGR) and SalesGroup (VKG) filters
      region: fv.region ? String(fv.region) : undefined,
      salesGroup: fv.salesGroup ? String(fv.salesGroup) : undefined
    }
  }, [contextId, staticContextParam, filterValues, showAll])

  // Query key includes all params to refetch when any filter changes
  const queryKey = useMemo(() => ['SaleInfoSum', summaryParams], [summaryParams])

  const query = useQuery<SalesStatistics | undefined>({
    queryKey,
    queryFn: async ({ signal }) => {
      const response = await salesService.getGridSum(summaryParams, signal)
      if (!response.data.success) {
        return undefined
      }
      return response.data.data as SalesStatistics
    },
    // Enable when:
    // - explicitly enabled
    // - either we have contextId, or there's no static context required (full page)
    enabled: enabled && (!!contextId || !staticContextParam),
    staleTime: 1000 * 60, // 1 minute
    gcTime: 1000 * 60 * 60 // 1 hour
  })

  return {
    data: query.data,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error
  }
}
