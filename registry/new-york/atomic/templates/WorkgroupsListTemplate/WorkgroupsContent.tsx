'use client'

import * as React from 'react'
import { useState } from 'react'
import { AlertCircle, Users } from 'lucide-react'

import type { WorkGroupDto } from '@/api/dtos/workGroupDto'
import { Spinner } from '@/components/atomic/atoms/Spinner'
import { Alert, AlertDescription, AlertTitle } from '@/components/atomic/atoms/Alert'
import { WorkGroupCard } from '@/components/atomic/molecules/WorkGroupCard'
import { EditWorkGroupSheet } from '@/components/atomic/organisms/WorkgroupModals'

// ============================================
// Types
// ============================================

export interface WorkgroupsContentProps {
  /** Workgroups data to display */
  workgroups: WorkGroupDto[]
  /** Loading state */
  isLoading: boolean
  /** Error state */
  error: Error | null
  /** Function to check if user can edit a specific workgroup */
  canEditWorkGroup: (wg: WorkGroupDto) => boolean
}

// ============================================
// Component
// ============================================

export function WorkgroupsContent({
  workgroups,
  isLoading,
  error,
  canEditWorkGroup
}: WorkgroupsContentProps): React.JSX.Element {
  const [selectedWorkGroupId, setSelectedWorkGroupId] = useState<string | null>(null)

  // Loading State
  if (isLoading) {
    return (
      <div className='flex items-center justify-center h-64'>
        <Spinner size='lg' />
      </div>
    )
  }

  // Error State
  if (error) {
    return (
      <div className='p-4'>
        <Alert variant='destructive'>
          <AlertCircle className='h-4 w-4' />
          <AlertTitle>Fehler</AlertTitle>
          <AlertDescription>Fehler beim Laden der Arbeitsgruppen: {error.message}</AlertDescription>
        </Alert>
      </div>
    )
  }

  // Empty State
  if (!workgroups?.length) {
    return (
      <div className='flex flex-col items-center justify-center h-64 text-muted-foreground'>
        <Users className='h-12 w-12 mb-4' />
        <p className='text-lg font-medium'>Keine Arbeitsgruppen gefunden</p>
        <p className='text-sm'>Erstelle eine neue Arbeitsgruppe, um loszulegen.</p>
      </div>
    )
  }

  return (
    <>
      {/* Card Grid */}
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-4'>
        {workgroups.map((wg) => (
          <WorkGroupCard
            key={wg.id}
            workGroup={wg}
            canEdit={canEditWorkGroup(wg)}
            onEdit={() => setSelectedWorkGroupId(wg.id)}
          />
        ))}
      </div>

      {/* Edit Sheet */}
      <EditWorkGroupSheet workGroupId={selectedWorkGroupId} onClose={() => setSelectedWorkGroupId(null)} />
    </>
  )
}
