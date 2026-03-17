'use client'

import * as React from 'react'
import { useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Eye } from 'lucide-react'
import { today } from '@internationalized/date'

import { SmartGrid } from '@/components/atomic/organisms/SmartGrid'
import { useRs2Departments } from '@/hooks/requests/useRs2Departments'
import type { DataGridAction } from '@/components/atomic/organisms/DataGrid'
import type { EmployeePresenceGridRow } from '@/components/atomic/organisms/DataGrid/config'

export interface EmployeePresenceTabProps {
  /** Department name for filtering (locked filter from context) */
  departmentName?: string
}

export function EmployeePresenceTab({ departmentName }: EmployeePresenceTabProps): React.JSX.Element {
  const router = useRouter()
  const { departments, isLoading: isDepartmentsLoading } = useRs2Departments()

  // Get today's date for default filter values
  const todayDate = useMemo(() => today('UTC').toString(), [])

  // Actions for each row
  const actions: DataGridAction<EmployeePresenceGridRow>[] = useMemo(
    () => [
      {
        icon: Eye,
        label: 'Details anzeigen',
        onClick: (row) => router.push(`/employees/${row.id}`)
      }
    ],
    [router]
  )

  return (
    <div className='flex flex-col h-full'>
      <SmartGrid
        preset='employeePresences'
        departmentName={departmentName}
        gridId='employee-presences'
        actions={actions}
        // Initialize date filters to today
        initialFilters={{ dateFrom: todayDate, dateTo: todayDate }}
        // Load department options dynamically for filter dropdown
        filterOptionsLoader={[
          {
            filterId: 'department',
            options: departments?.map((d) => ({ value: d.value, label: d.value })),
            isLoading: isDepartmentsLoading
          }
        ]}
        // Hide department filter when locked by context
        hiddenFilters={departmentName ? ['department'] : []}
      />
    </div>
  )
}
