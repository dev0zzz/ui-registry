'use client'

import * as React from 'react'
import { CalendarCheck, Palmtree, Thermometer } from 'lucide-react'

import { PageShell } from '@/components/atomic/templates/PageShell'
import { useNavigationHistory } from '@/hooks/useNavigationHistory'
import { EmployeePresenceTab } from './EmployeePresenceTab'

export function EmployeePresenceListPage(): React.JSX.Element {
  // Navigation history hook for forward/back/refresh functionality
  const { canGoForward, goBack, goForward, refresh, isRefreshing } = useNavigationHistory()

  return (
    <PageShell
      showSearch={false}
      headerSize='compact'
      inlineTabs
      defaultTab='presences'
      onBack={goBack}
      onForward={goForward}
      onRefresh={refresh}
      isRefreshing={isRefreshing}
      canGoForward={canGoForward}
      renderTabs={() => [
        {
          id: 'presences',
          label: 'Anwesenheiten',
          icon: CalendarCheck,
          children: <EmployeePresenceTab />
        },
        {
          id: 'holiday',
          label: 'Urlaubshistorie',
          icon: Palmtree,
          children: <div className='flex items-center justify-center h-64 text-muted-foreground'>Urlaubsverwaltung</div>
        },
        {
          id: 'sickLeaves',
          label: 'Krankenstand',
          icon: Thermometer,
          children: <div className='flex items-center justify-center h-64 text-muted-foreground'>Krankenstand</div>
        }
      ]}
    />
  )
}
