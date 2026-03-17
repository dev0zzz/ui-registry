'use client'

import * as React from 'react'
import { useState } from 'react'
import dynamic from 'next/dynamic'
import { useSearchParams } from 'next/navigation'
import { History, Plus, Users } from 'lucide-react'

import { Button } from '@/components/atomic/atoms/Button'
import { PageShell } from '@/components/atomic/templates/PageShell'
import { useNavigationHistory } from '@/hooks/useNavigationHistory'
import { EmployeesTab } from './EmployeesTab'

const EmployeeChangeHistoryTab = dynamic(() => import('./EmployeeChangeHistoryTab').then((m) => m.EmployeeChangeHistoryTab))
const CreateEmployeeModal = dynamic(
  () => import('@/components/atomic/organisms/EmployeeModals').then((m) => m.CreateEmployeeModal),
  { ssr: false }
)

// ============================================
// Types
// ============================================

export interface EmployeesListPageProps {
  /** Permission: Can create new employees */
  canCreateUser: boolean
}

// ============================================
// Component
// ============================================

export function EmployeesListPage({ canCreateUser }: EmployeesListPageProps): React.JSX.Element {
  const searchParams = useSearchParams()
  const initialSearchText = searchParams.get('search')

  // Navigation history hook for forward/back/refresh functionality
  const { canGoForward, goBack, goForward, refresh, isRefreshing } = useNavigationHistory()

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)

  return (
    <>
      <PageShell
        showSearch={false}
        headerSize='compact'
        inlineTabs
        defaultTab='employees'
        tabUrlParam='activeTab'
        onBack={goBack}
        onForward={goForward}
        onRefresh={refresh}
        isRefreshing={isRefreshing}
        canGoForward={canGoForward}
        actions={
          canCreateUser && (
            <Button onClick={() => setIsCreateModalOpen(true)} size='sm'>
              <Plus className='size-4 mr-2' />
              Neuer Mitarbeiter
            </Button>
          )
        }
        renderTabs={() => [
          {
            id: 'employees',
            label: 'Mitarbeiter',
            icon: Users,
            children: <EmployeesTab initialSearchText={initialSearchText} />
          },
          {
            id: 'history',
            label: 'Änderungsverlauf',
            icon: History,
            neededResource: 'UserChangeHistory',
            children: <EmployeeChangeHistoryTab initialSearchText={initialSearchText} />
          }
        ]}
      />

      <CreateEmployeeModal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} />
    </>
  )
}
