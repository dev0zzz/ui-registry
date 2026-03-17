'use client'

import * as React from 'react'

import { SmartGrid } from '@/components/atomic/organisms/SmartGrid'

export function MonthlyWorkSummaryTab(): React.JSX.Element {
  return (
    <div className='flex flex-col h-full'>
      <SmartGrid
        preset='monthlyWorkSummary'
        gridId='monthly-work-summary'
        conditionalFetch={{
          canFetch: (filters) => !!filters.persNr,
          emptyMessage: 'Bitte Mitarbeiter auswählen'
        }}
      />
    </div>
  )
}
