'use client'

import { useRouter } from 'next/navigation'
import { Eye } from 'lucide-react'

import { SmartGrid, type SmartGridEntityHeader } from '@/components/atomic/organisms/SmartGrid'
import type { SpiralOfferGridRow } from '@/components/atomic/organisms/DataGrid/config'

// ============================================
// Types
// ============================================

export interface CustomerOffersTabProps {
  /** Customer ID to filter offers by */
  customerId?: string
  /** Entity header to display above the grid (replaces Hero Section) */
  entityHeader?: SmartGridEntityHeader
}

// ============================================
// Component
// ============================================

export function CustomerOffersTab({ customerId, entityHeader }: CustomerOffersTabProps): React.JSX.Element {
  const router = useRouter()

  if (!customerId) {
    return <div className='p-4 text-muted-foreground'>Keine Kunden-ID vorhanden</div>
  }

  return (
    <SmartGrid
      preset='customerOffers'
      customerId={customerId}
      gridId='customer-offers'
      entityHeader={entityHeader}
      actions={[
        {
          icon: Eye,
          label: 'Angebot anzeigen',
          onClick: (row) => router.push(`/spiralOffers/${(row as SpiralOfferGridRow).id}`)
        }
      ]}
    />
  )
}
