'use client'

import * as React from 'react'
import { useSearchParams } from 'next/navigation'
import { Building2 } from 'lucide-react'

import { PageShell } from '@/components/atomic/templates/PageShell'
import { useNavigationHistory } from '@/hooks/useNavigationHistory'
import { DepartmentsTab } from './DepartmentsTab'

export function DepartmentsListPage(): React.JSX.Element {
  const searchParams = useSearchParams()
  const initialSearchText = searchParams.get('search')

  // Navigation history hook for forward/back/refresh functionality
  const { canGoForward, goBack, goForward, refresh, isRefreshing } = useNavigationHistory()

  return (
    <PageShell
      showSearch={false}
      headerSize='compact'
      inlineTabs
      defaultTab='departments'
      tabUrlParam='activeTab'
      onBack={goBack}
      onForward={goForward}
      onRefresh={refresh}
      isRefreshing={isRefreshing}
      canGoForward={canGoForward}
      renderTabs={() => [
        {
          id: 'departments',
          label: 'Abteilungen',
          icon: Building2,
          children: <DepartmentsTab initialSearchText={initialSearchText} />
        }
      ]}
    />
  )
}
