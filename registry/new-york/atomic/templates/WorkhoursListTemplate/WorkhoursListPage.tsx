'use client'

import * as React from 'react'
import dynamic from 'next/dynamic'
import { Clock, CalendarDays, CalendarOff, CalendarRange, FileText, ListChecks, Calendar, Grid3X3 } from 'lucide-react'

import { PageShell } from '@/components/atomic/templates/PageShell'
import { useNavigationHistory } from '@/hooks/useNavigationHistory'
import { WorkhourTrackingTab } from './WorkhourTrackingTab'

const DailyWorkSummaryTab = dynamic(() => import('./DailyWorkSummaryTab').then((m) => m.DailyWorkSummaryTab))
const AbsencesTab = dynamic(() => import('./AbsencesTab').then((m) => m.AbsencesTab))
const MonthlyWorkSummaryTab = dynamic(() => import('./MonthlyWorkSummaryTab').then((m) => m.MonthlyWorkSummaryTab))
const DailyWorkSummaryMatrixTab = dynamic(
  () => import('./DailyWorkSummaryMatrixTab').then((m) => m.DailyWorkSummaryMatrixTab)
)
const TimeTypesTab = dynamic(() => import('./TimeTypesTab').then((m) => m.TimeTypesTab))
const NonWorkingDaysTab = dynamic(() => import('./NonWorkingDaysTab').then((m) => m.NonWorkingDaysTab))
const EmployeeContractsTab = dynamic(() => import('./EmployeeContractsTab').then((m) => m.EmployeeContractsTab))

export function WorkhoursListPage(): React.JSX.Element {
  // Navigation history hook for forward/back/refresh functionality
  const { canGoForward, goBack, goForward, refresh, isRefreshing } = useNavigationHistory()

  return (
    <PageShell
      showSearch={false}
      headerSize='compact'
      inlineTabs
      defaultTab='tracking'
      tabUrlParam='activeTab'
      onBack={goBack}
      onForward={goForward}
      onRefresh={refresh}
      isRefreshing={isRefreshing}
      canGoForward={canGoForward}
      renderTabs={() => [
        {
          id: 'tracking',
          label: 'Zeiterfassung',
          icon: Clock,
          children: <WorkhourTrackingTab />
        },
        {
          id: 'daily',
          label: 'Tagesübersicht',
          icon: CalendarDays,
          children: <DailyWorkSummaryTab />
        },
        {
          id: 'absences',
          label: 'Abwesenheiten',
          icon: CalendarOff,
          children: <AbsencesTab />
        },
        {
          id: 'monthly',
          label: 'Monatsübersicht',
          icon: CalendarRange,
          children: <MonthlyWorkSummaryTab />
        },
        {
          id: 'matrix',
          label: 'Tages-Matrix',
          icon: Grid3X3,
          children: <DailyWorkSummaryMatrixTab />
        },
        {
          id: 'timeTypes',
          label: 'Zeitarten',
          icon: ListChecks,
          children: <TimeTypesTab />
        },
        {
          id: 'holidays',
          label: 'Feiertage',
          icon: Calendar,
          children: <NonWorkingDaysTab />
        },
        {
          id: 'contracts',
          label: 'Arbeitsverträge',
          icon: FileText,
          children: <EmployeeContractsTab />
        }
      ]}
    />
  )
}
