'use client'

import * as React from 'react'

import { SmartGrid } from '@/components/atomic/organisms/SmartGrid'

export function NonWorkingDaysTab(): React.JSX.Element {
  return (
    <div className='flex flex-col h-full'>
      <SmartGrid preset='nonWorkingDays' gridId='non-working-days' />
    </div>
  )
}
