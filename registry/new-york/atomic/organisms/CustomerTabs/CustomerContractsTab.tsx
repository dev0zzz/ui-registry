'use client'

import { useRouter } from 'next/navigation'
import { Eye } from 'lucide-react'

import { SmartGrid, type SmartGridEntityHeader } from '@/components/atomic/organisms/SmartGrid'
import type { ContractGridRow } from '@/components/atomic/organisms/DataGrid/config'

// ============================================
// Types
// ============================================

export interface CustomerContractsTabProps {
  /** Customer ID to filter contracts by */
  customerId?: string
  /** Entity header to display above the grid (replaces Hero Section) */
  entityHeader?: SmartGridEntityHeader
}

// ============================================
// Component
// ============================================

export function CustomerContractsTab({ customerId, entityHeader }: CustomerContractsTabProps): React.JSX.Element {
  const router = useRouter()

  if (!customerId) {
    return <div className='p-4 text-muted-foreground'>Keine Kunden-ID vorhanden</div>
  }

  return (
    <SmartGrid
      preset='customerContracts'
      customerId={customerId}
      gridId='customer-contracts'
      entityHeader={entityHeader}
      actions={[
        {
          icon: Eye,
          label: 'Auftrag anzeigen',
          onClick: (row) => router.push(`/contracts/${(row as ContractGridRow).id}`)
        }
      ]}
    />
  )
}
