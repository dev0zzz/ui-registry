'use client'

import * as React from 'react'
import { useState, useCallback } from 'react'
import { Users, Plus } from 'lucide-react'

import type { WorkGroupDto } from '@/api/dtos/workGroupDto'
import { Button } from '@/components/atomic/atoms/Button'
import { PageShell } from '@/components/atomic/templates/PageShell'
import { useNavigationHistory } from '@/hooks/useNavigationHistory'
import { WorkgroupsContent } from './WorkgroupsContent'
import { AddWorkGroupDialog } from '@/components/atomic/organisms/WorkgroupModals'

// ============================================
// Types
// ============================================

export interface WorkgroupsListPageProps {
  /** Workgroups data */
  workgroups: WorkGroupDto[]
  /** Loading state */
  isLoading: boolean
  /** Error state */
  error: Error | null
  /** Current logged-in user ID */
  currentUserId: string | undefined
  /** Whether the user can edit all workgroups (admin permission) */
  canEditAllWorkGroups: boolean
}

// ============================================
// Component
// ============================================

export function WorkgroupsListPage({
  workgroups,
  isLoading,
  error,
  currentUserId,
  canEditAllWorkGroups
}: WorkgroupsListPageProps): React.JSX.Element {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)

  // Navigation history hook for forward/back/refresh functionality
  const { canGoForward, goBack, goForward, refresh, isRefreshing } = useNavigationHistory()

  // Callback to determine if user can edit a specific workgroup
  const canEditWorkGroup = useCallback(
    (wg: WorkGroupDto): boolean => {
      if (!currentUserId) return false
      return wg.owner.id === currentUserId || wg.createdBy.id === currentUserId || canEditAllWorkGroups
    },
    [currentUserId, canEditAllWorkGroups]
  )

  return (
    <>
      <PageShell
        showSearch={false}
        headerSize='compact'
        inlineTabs
        defaultTab='workgroups'
        tabUrlParam='activeTab'
        onBack={goBack}
        onForward={goForward}
        onRefresh={refresh}
        isRefreshing={isRefreshing}
        canGoForward={canGoForward}
        actions={
          <Button onClick={() => setIsCreateDialogOpen(true)} size='sm'>
            <Plus className='size-4 mr-2' />
            Arbeitsgruppe erstellen
          </Button>
        }
        renderTabs={() => [
          {
            id: 'workgroups',
            label: 'Arbeitsgruppen',
            icon: Users,
            children: (
              <WorkgroupsContent
                workgroups={workgroups}
                isLoading={isLoading}
                error={error}
                canEditWorkGroup={canEditWorkGroup}
              />
            )
          }
        ]}
      />

      <AddWorkGroupDialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen} />
    </>
  )
}
