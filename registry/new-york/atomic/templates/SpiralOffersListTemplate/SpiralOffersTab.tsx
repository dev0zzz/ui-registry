'use client'

import * as React from 'react'
import { useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Eye } from 'lucide-react'

import { SmartGrid } from '@/components/atomic/organisms/SmartGrid'
import type { SpiralOfferGridRow } from '@/components/atomic/organisms/DataGrid/config'
import type { DataGridAction } from '@/components/atomic/organisms/DataGrid/types'

// ============================================
// Types
// ============================================

export interface SpiralOffersTabProps {
  /** Initial search text from URL params */
  initialSearchText?: string | null
}

// ============================================
// Component
// ============================================

export function SpiralOffersTab({ initialSearchText }: SpiralOffersTabProps): React.JSX.Element {
  const router = useRouter()

  // Actions
  const actions: DataGridAction<SpiralOfferGridRow>[] = useMemo(
    () => [
      {
        icon: Eye,
        label: 'Angebot anzeigen',
        onClick: (row) => router.push(`/spiralOffers/${row.id}`)
      }
    ],
    [router]
  )

  return (
    <SmartGrid
      preset='offers'
      gridId='spiral-offers-list'
      actions={actions}
      urlSync
      initialFilters={initialSearchText ? { searchText: initialSearchText } : undefined}
    />
  )
}
