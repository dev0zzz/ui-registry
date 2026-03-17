'use client'

import type { JSX } from 'react'
import { Controller, useFormContext } from 'react-hook-form'
import { Check, X } from 'lucide-react'

import { Switch } from '@/components/atomic/atoms/Switch'
import { Label } from '@/components/atomic/atoms/Label'
import { cn } from '@/lib/utils'

// ============================================
// Types
// ============================================

export interface SwitchFormFieldProps {
  /** Label text */
  label: string
  /** Form field key */
  name: string
  /** Whether the switch is disabled */
  disabled?: boolean
  /** Additional class name */
  className?: string
}

// ============================================
// Component
// ============================================

/**
 * SwitchFormField - Toggle switch integrated with React Hook Form
 *
 * Uses atomic Switch and Label components.
 */
export function SwitchFormField({ label, name, disabled, className }: SwitchFormFieldProps): JSX.Element {
  const { control } = useFormContext()

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <div className={cn('flex items-center gap-2', className)}>
          <Switch
            id={name}
            checked={field.value ?? false}
            onCheckedChange={field.onChange}
            disabled={disabled}
            aria-label={label + ' toggle'}
          />
          <Label htmlFor={name} className='cursor-pointer'>
            {label}
          </Label>
          <div
            className={cn(
              'flex items-center justify-center rounded-full w-5 h-5 border',
              field.value ? 'border-success text-success' : 'border-destructive text-destructive'
            )}
          >
            {field.value ? <Check className='h-3 w-3' strokeWidth={3} /> : <X className='h-3 w-3' strokeWidth={3} />}
          </div>
        </div>
      )}
    />
  )
}
