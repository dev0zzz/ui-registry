'use client'

import * as React from 'react'
import type { DepartmentDto } from '@/api/data-contracts'

export interface DepartmentSecurityTabProps {
  department: DepartmentDto
}

/**
 * Security tab for Department detail page.
 * TODO: Implement full permission tier management
 */
export function DepartmentSecurityTab({ department }: DepartmentSecurityTabProps): React.JSX.Element {
  return (
    <div className='flex flex-col gap-3'>
      <h2 className='heading-2'>Sicherheitseinstellungen</h2>
      <p className='text-muted-foreground'>
        Berechtigungsebenen für Abteilung: <strong>{department.name}</strong>
      </p>
      <div className='text-sm text-muted-foreground'>
        {department.departmentPermissionTiers?.length ?? 0} Berechtigungsebenen konfiguriert
      </div>
    </div>
  )
}
