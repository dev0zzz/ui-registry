'use client'

import * as React from 'react'
import { format, isValid, parse } from 'date-fns'
import { de } from 'date-fns/locale'
import { Calendar as CalendarIcon } from 'lucide-react'
import { Button } from '@/components/atomic/atoms/Button'
import {
  PopoverContent,
  PopoverRoot as Popover,
  PopoverTrigger,
} from '@/components/atomic/atoms/Popover'
import { Calendar } from '@/components/ui/calendar'
import { cn } from '@/lib/utils'

export interface DatePickerProps {
  value?: string
  onChange?: (value: string | undefined) => void
  placeholder?: string
  disabled?: boolean
  minDate?: string
  maxDate?: string
  size?: 'sm' | 'default' | 'lg'
  className?: string
}

function DatePicker({
  value,
  onChange,
  placeholder = 'Datum wählen...',
  disabled = false,
  minDate,
  maxDate,
  size = 'default',
  className,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false)

  const selectedDate = React.useMemo(() => {
    if (!value) return undefined
    const parsed = parse(value, 'yyyy-MM-dd', new Date())
    return isValid(parsed) ? parsed : undefined
  }, [value])

  const fromDate = React.useMemo(() => {
    if (!minDate) return undefined
    const parsed = parse(minDate, 'yyyy-MM-dd', new Date())
    return isValid(parsed) ? parsed : undefined
  }, [minDate])

  const toDate = React.useMemo(() => {
    if (!maxDate) return undefined
    const parsed = parse(maxDate, 'yyyy-MM-dd', new Date())
    return isValid(parsed) ? parsed : undefined
  }, [maxDate])

  const handleSelect = (date: Date | undefined): void => {
    if (date) {
      onChange?.(format(date, 'yyyy-MM-dd'))
    } else {
      onChange?.(undefined)
    }
    setOpen(false)
  }

  const sizeClasses = {
    sm: 'h-8 text-sm',
    default: 'h-10',
    lg: 'h-11 text-base',
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            'w-full justify-start text-left font-normal',
            sizeClasses[size],
            !selectedDate && 'text-muted-foreground',
            className
          )}
          disabled={disabled}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {selectedDate ? (
            format(selectedDate, 'dd.MM.yyyy', { locale: de })
          ) : (
            <span>{placeholder}</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={handleSelect}
          disabled={(date) => {
            if (fromDate && date < fromDate) return true
            if (toDate && date > toDate) return true
            return false
          }}
          locale={de}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  )
}

export { DatePicker }
