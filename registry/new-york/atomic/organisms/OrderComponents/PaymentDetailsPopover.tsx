'use client'

import * as React from 'react'
import { Info } from 'lucide-react'

// Atomic Components
import { Button } from '@/components/atomic/atoms/Button'
import { PopoverRoot as Popover, PopoverContent, PopoverTrigger } from '@/components/atomic/atoms/Popover'

// ============================================
// Types
// ============================================

interface PaymentDetailItem {
  label: string
  value?: string | number | null
}

export interface PaymentDetailsPopoverProps {
  title?: string
  items: PaymentDetailItem[]
}

// ============================================
// Component
// ============================================

export function PaymentDetailsPopover({ title, items }: PaymentDetailsPopoverProps): React.JSX.Element {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant='ghost' size='sm' className='h-5 w-5 p-0 min-w-0'>
          <Info className='h-4 w-4 text-primary' />
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-64' align='start'>
        <div className='flex flex-col gap-1'>
          {/* Title */}
          {title && <p className='font-semibold text-sm mb-1'>{title}</p>}

          {/* Items */}
          {items.map((item) => (
            <div key={item.label} className='flex justify-between gap-2 text-sm'>
              <span className='text-muted-foreground'>{item.label}:</span>
              <span className='font-medium'>{item.value ?? <span className='text-muted-foreground'>–</span>}</span>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}
