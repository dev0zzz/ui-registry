'use client'

import * as React from 'react'
import { EmployeesTab } from '@/components/atomic/templates/EmployeesListTemplate'
import type { SmartGridEntityHeader } from '@/components/atomic/organisms/SmartGrid'

export interface DepartmentEmployeesTabProps {
  /** Department name for filtering (UsersGrid expects NAME, not ID) */
  departmentName: string
  /** Entity header data for SmartGrid (shown when Hero is hidden) */
  entityHeader?: SmartGridEntityHeader
}

/**
 * Employees tab for Department detail page.
 * Reuses EmployeesTab with a locked department filter.
 */
export function DepartmentEmployeesTab({
  departmentName,
  entityHeader
}: DepartmentEmployeesTabProps): React.JSX.Element {
  return <EmployeesTab departmentName={departmentName} entityHeader={entityHeader} />
}
