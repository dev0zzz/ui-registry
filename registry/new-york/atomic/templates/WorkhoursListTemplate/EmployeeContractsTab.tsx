'use client'

import * as React from 'react'

import { SmartGrid } from '@/components/atomic/organisms/SmartGrid'

export function EmployeeContractsTab(): React.JSX.Element {
  return (
    <div className='flex flex-col h-full'>
      <SmartGrid preset='employeeContracts' gridId='employee-contracts' />
    </div>
  )
}
