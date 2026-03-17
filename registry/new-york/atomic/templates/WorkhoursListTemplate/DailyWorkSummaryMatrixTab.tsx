'use client'

import * as React from 'react'

import { SmartGrid } from '@/components/atomic/organisms/SmartGrid'

export function DailyWorkSummaryMatrixTab(): React.JSX.Element {
  return (
    <div className='flex flex-col h-full'>
      <SmartGrid preset='dailyWorkSummaryMatrix' gridId='daily-work-summary-matrix' />
    </div>
  )
}
