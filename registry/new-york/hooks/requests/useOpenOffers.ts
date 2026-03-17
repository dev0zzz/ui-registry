'use client'

import { useQuery } from '@tanstack/react-query'
import { gridService } from '@/api/services/grid.service'
import { useAuthContext } from '@/contexts/AuthContext'
import type { ISpiralOfferGridDto } from '@/api/dtos/gridDtos/spiralOfferGridDto'

export interface OpenOfferItem {
  id: string
  customerName: string
  adrNr?: string
  adm: string
  idm: string
  value: number
  validTo?: string
  currency: string
  positionCount: number
}

export interface UseOpenOffersResult {
  data: OpenOfferItem[] | undefined
  totalCount: number | undefined
  isLoading: boolean
}

function mapToOpenOfferItem(offer: ISpiralOfferGridDto): OpenOfferItem {
  return {
    id: offer.id,
    customerName: offer.adrAdresse1 ?? offer.adrNr ?? offer.id,
    adrNr: offer.adrNr,
    adm: offer.adm,
    idm: offer.idm,
    value: offer.angebotWert,
    validTo: offer.validTo,
    currency: offer.currency,
    positionCount: offer.positionCount,
  }
}

export function useOpenOffers(limit = 5): UseOpenOffersResult {
  const { alternateIdentity } = useAuthContext()

  const now = new Date()
  const oneYearAgo = new Date(now)
  oneYearAgo.setFullYear(now.getFullYear() - 1)

  const dateFrom = oneYearAgo.toISOString().split('T')[0]
  const dateTo = now.toISOString().split('T')[0]

  const query = useQuery({
    queryKey: ['offers.open', limit, alternateIdentity],
    queryFn: async ({ signal }) => {
      const response = await gridService.spiralOffers.getAllPaged(
        {
          page: 1,
          pageSize: limit.toString(),
          sortColumn: 'ValidTo',
          sortDirection: 'asc',
          Status: 'Offen',
          DateFrom: dateFrom,
          DateTo: dateTo,
          ShowAll: 'false',
        },
        signal
      )

      if (response.data.success && response.data.data) {
        return response.data.data.map(mapToOpenOfferItem)
      }
      return []
    },
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 60,
    refetchOnWindowFocus: false,
  })

  return {
    data: query.data,
    totalCount: query.data?.length,
    isLoading: query.isLoading,
  }
}
