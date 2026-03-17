'use client'

import type { JSX } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'

import { FormField } from '@/components/atomic/molecules/FormField'
import { Input } from '@/components/atomic/atoms/Input'
import type { BaseFormValues } from '../../config/baseConfig'
import type { AddressFormValues } from '../../config/addressConfig'

// ============================================
// Types
// ============================================

export interface TextFormInputProps {
  /** Label text */
  label: string
  /** Form field key */
  name: keyof BaseFormValues | keyof AddressFormValues
  /** Whether the field is required */
  required?: boolean
  /** Max length for the input */
  maxLength?: number
  /** Input type */
  type?: 'text' | 'email'
}

// ============================================
// Component
// ============================================

/**
 * TextFormInput - Text input integrated with React Hook Form
 *
 * Uses atomic FormField and Input components.
 */
export function TextFormInput({ label, name, required, maxLength, type = 'text' }: TextFormInputProps): JSX.Element {
  const {
    control,
    register,
    formState: { errors }
  } = useFormContext()
  const watchedValues = useWatch({ control })
  const error = errors?.[name]?.message?.toString()

  return (
    <FormField label={label} htmlFor={name} required={required} error={error}>
      <Input
        id={name}
        type={type}
        inputSize='lg'
        autoComplete='off'
        defaultValue={watchedValues[name] ?? ''}
        maxLength={maxLength}
        isClearable
        {...register(name)}
      />
    </FormField>
  )
}
