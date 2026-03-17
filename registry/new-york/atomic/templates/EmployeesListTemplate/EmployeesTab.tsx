'use client'

import * as React from 'react'
import { useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Eye } from 'lucide-react'

import { SmartGrid } from '@/components/atomic/organisms/SmartGrid'
import type { SmartGridEntityHeader } from '@/components/atomic/organisms/SmartGrid'
import { useDepartments } from '@/hooks/requests/useDepartments'
import type { DataGridAction } from '@/components/atomic/organisms/DataGrid'
import type { EmployeeGridRow } from '@/components/atomic/organisms/DataGrid/config'

export interface EmployeesTabProps {
  /** Initial search text from URL params */
  initialSearchText?: string | null
  /** Department name for filtering (locked filter from context) - UsersGrid expects NAME, not ID */
  departmentName?: string
  /** Entity header data for SmartGrid (shown when Hero is hidden) */
  entityHeader?: SmartGridEntityHeader
}

export function EmployeesTab({
  initialSearchText,
  departmentName,
  entityHeader
}: EmployeesTabProps): React.JSX.Element {
  const router = useRouter()

  // Load departments for filter dropdown
  const { departments, isLoading: isDepartmentsLoading } = useDepartments()

  // Actions for each row
  const actions: DataGridAction<EmployeeGridRow>[] = useMemo(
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
        preset='employees'
        departmentName={departmentName}
        gridId='employees-list'
        actions={actions}
        initialFilters={initialSearchText ? { searchText: initialSearchText } : undefined}
        // Load department options dynamically for filter dropdown
        filterOptionsLoader={[
          {
            filterId: 'department',
            options: departments?.map((d) => ({ value: d.value, label: d.value })),
            isLoading: isDepartmentsLoading
          }
        ]}
        // Hide department filter when locked by context (e.g., on DepartmentDetailPage)
        hiddenFilters={departmentName ? ['department'] : []}
        entityHeader={entityHeader}
      />
    </div>
  )
}
