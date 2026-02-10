'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import type { DayPicker } from 'react-day-picker'
import { Button } from '@/components/ui/button'
import { Calendar as BaseCalendar } from '@/components/ui/calendar'
import { cn } from '@/lib/utils'

const calendarVariants = cva('', {
  variants: {
    size: {
      sm: '[--cell-size:1.75rem] text-xs',
      default: '',
      lg: '[--cell-size:2.5rem] text-base',
    },
  },
  defaultVariants: {
    size: 'default',
  },
})

type CalendarProps = React.ComponentProps<typeof DayPicker> &
  VariantProps<typeof calendarVariants> & {
    buttonVariant?: React.ComponentProps<typeof Button>['variant']
  }

function Calendar({ className, size, ...props }: CalendarProps): React.JSX.Element {
  return (
    <BaseCalendar
      className={cn(calendarVariants({ size }), className)}
      {...props}
    />
  )
}

export { Calendar, calendarVariants, type CalendarProps }
