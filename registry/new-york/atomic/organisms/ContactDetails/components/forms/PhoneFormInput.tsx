'use client'

import type { JSX } from 'react'
import { Controller, useFormContext, useFormState } from 'react-hook-form'

import { FormField } from '@/components/atomic/molecules/FormField'
import { Input } from '@/components/atomic/atoms/Input'
import { Avatar } from '@/components/atomic/atoms/Avatar'
import { SelectRoot, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/components/atomic/atoms/Select'
import { COUNTRIES } from '@/utilities/constants/countries'
import type { BaseFormValues } from '../../config/baseConfig'

// ============================================
// Types
// ============================================

export interface PhoneFormInputProps {
  /** Label text */
  label: string
  /** Phone number field key */
  name: keyof BaseFormValues
  /** Country code field key */
  codeName: keyof BaseFormValues
  /** Whether the field is required */
  required?: boolean
}

// ============================================
// Component
// ============================================

/**
 * PhoneFormInput - Phone input with country code selector
 *
 * Combines Atomic Select for country codes with atomic Input for phone number.
 */
export function PhoneFormInput({ label, name, codeName, required }: PhoneFormInputProps): JSX.Element {
  const { control } = useFormContext()
  const { errors } = useFormState({ control })
  const error = errors?.[name]?.message?.toString()

  return (
    <div className='flex flex-col gap-1'>
      <div className='flex gap-2'>
        {/* Country Code Selector */}
        <Controller
          name={codeName}
          control={control}
          defaultValue={COUNTRIES[0].code}
          render={({ field }) => {
            const selectedCountry = COUNTRIES.find((c) => c.code === field.value)
            return (
              <SelectRoot value={field.value ?? COUNTRIES[0].code} onValueChange={field.onChange}>
                <SelectTrigger className='max-w-24 h-11' aria-label='Country code'>
                  <SelectValue>
                    <div className='flex items-center gap-1'>
                      <Avatar src={selectedCountry?.icon} alt={selectedCountry?.country} className='w-4 h-4' />+
                      {field.value ?? COUNTRIES[0].code}
                    </div>
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className='max-w-32'>
                  {COUNTRIES.map((item) => (
                    <SelectItem key={item.code} value={item.code}>
                      <div className='flex items-center gap-2'>
                        <Avatar src={item.icon} alt={item.country} className='w-4 h-4' />+{item.code}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </SelectRoot>
            )
          }}
        />

        {/* Phone Number Input */}
        <Controller
          name={name}
          control={control}
          render={({ field, fieldState: { error: fieldError } }) => (
            <FormField label={label} htmlFor={name} required={required}>
              <Input
                id={name}
                inputSize='lg'
                autoComplete='off'
                variant={fieldError ? 'error' : 'default'}
                value={field.value ?? ''}
                onChange={field.onChange}
                onBlur={field.onBlur}
                isClearable
                onClear={() => field.onChange('')}
              />
            </FormField>
          )}
        />
      </div>

      {/* Error Message */}
      {error && <p className='text-xs text-destructive mb-1'>{error}</p>}
    </div>
  )
}
