'use client'

import { useEffect, type JSX, type ReactNode } from 'react'
import { Plus } from 'lucide-react'

import type { CampaignDto } from '@/api/dtos/campaignDto'
import { Button } from '@/components/atomic/atoms/Button'
import { Spinner } from '@/components/atomic/atoms/Spinner'
import { CampaignKanban } from '@/components/atomic/organisms/CampaignKanban'
import { CampaignImportModal, type ImportCustomersResponse } from '@/components/atomic/organisms/CampaignImportModal'

// ============================================
// Types
// ============================================

export interface CampaignsTabProps {
  campaigns: CampaignDto[]
  isLoading: boolean
  onCreateClick: () => void
  onImportSuccess: () => void
  onImportError?: (message: string) => void
  onImportCustomers: (formData: FormData) => Promise<ImportCustomersResponse>
  registerToolbar?: (content: ReactNode) => void
}

// ============================================
// Component
// ============================================

export function CampaignsTab({
  campaigns,
  isLoading,
  onCreateClick,
  onImportSuccess,
  onImportError,
  onImportCustomers,
  registerToolbar
}: CampaignsTabProps): JSX.Element {
  // Register toolbar actions
  useEffect(() => {
    registerToolbar?.(
      <div className='flex items-center gap-2'>
        <CampaignImportModal
          onImportCustomers={onImportCustomers}
          onSuccess={onImportSuccess}
          onError={onImportError}
        />
        <Button onClick={onCreateClick}>
          <Plus className='h-4 w-4 mr-2' />
          Neue Kampagne
        </Button>
      </div>
    )

    return () => {
      registerToolbar?.(null)
    }
  }, [registerToolbar, onCreateClick, onImportSuccess, onImportError, onImportCustomers])

  if (isLoading) {
    return (
      <div className='flex items-center justify-center min-h-[400px]'>
        <Spinner size='lg' />
      </div>
    )
  }

  return <CampaignKanban campaigns={campaigns} />
}

export default CampaignsTab
