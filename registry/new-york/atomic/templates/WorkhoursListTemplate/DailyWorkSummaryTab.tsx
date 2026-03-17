'use client'

import * as React from 'react'

import { SmartGrid } from '@/components/atomic/organisms/SmartGrid'

export function DailyWorkSummaryTab(): React.JSX.Element {
  return (
    <div className='flex flex-col h-full'>
      <SmartGrid preset='dailyWorkSummary' gridId='daily-work-summary' />
    </div>
  )
}
