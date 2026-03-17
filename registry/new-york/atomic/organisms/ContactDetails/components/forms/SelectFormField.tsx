'use client'

import type { JSX } from 'react'
import { useFormContext } from 'react-hook-form'

import { FormField } from '@/components/atomic/molecules/FormField'
import { Select } from '@/components/atomic/atoms/Select'
import type { BaseFormValues } from '../../config/baseConfig'
import type { AddressFormValues } from '../../config/addressConfig'

// ============================================
// Types
// ============================================

export interface SelectFormFieldProps {
  /** Label text */
  label: string
  /** Form field key */
  name: keyof BaseFormValues | keyof AddressFormValues
  /** Select options */
  items: { key: string; value: string }[]
  /** Whether the field is required */
  required?: boolean
}

// ============================================
// Component
// ============================================

/**
 * SelectFormField - Select dropdown integrated with React Hook Form
 *
 * Uses atomic FormField and Select components.
 */
export function SelectFormField({ label, name, items, required }: SelectFormFieldProps): JSX.Element {
  const {
    setValue,
    getValues,
    formState: { errors }
  } = useFormContext()

  const value = getValues(name) as string
  const error = errors?.[name]?.message?.toString()

  const options = items.map((item) => ({
    value: item.key,
    label: item.value
  }))

  return (
    <FormField label={label} htmlFor={name} required={required} error={error}>
      <Select
        options={options}
        defaultValue={value || items[0]?.key}
        onValueChange={(newValue) => setValue(name, newValue)}
        size='lg'
        error={!!error}
      />
    </FormField>
  )
}
