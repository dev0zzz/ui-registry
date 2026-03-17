'use client'

import * as React from 'react'
import { useMemo } from 'react'
import { Controller, FieldValues, Path, useFormContext } from 'react-hook-form'

import type { UserDtoSimple } from '@/api/dtos'
import { Combobox, type ComboboxOption } from '@/components/atomic/atoms/Combobox'
import { Label } from '@/components/atomic/atoms/Label'
import { useUserFilter } from '@/components/atomic/molecules/UserAutocomplete'

// ============================================
// Types
// ============================================

export interface EmployeeAutocompleteProps<T extends FieldValues> {
  /** Form field name */
  name: Path<T>
  /** Field label */
  label: string
  /** Users data (provided by parent) */
  users?: UserDtoSimple[]
  /** Loading state (controlled externally) */
  isLoading?: boolean
  /** Whether the field is required */
  required?: boolean
  /** Placeholder text */
  placeholder?: string
  /** Size variant */
  size?: 'sm' | 'md' | 'lg'
  /** Whether the field is disabled */
  disabled?: boolean
}

// ============================================
// Component
// ============================================

/**
 * React Hook Form controlled Employee Autocomplete.
 *
 * Pure presentational molecule that receives users data as props.
 * Data fetching should be done by parent component.
 *
 * Features:
 * - Integrates with React Hook Form
 * - Virtualized list for performance
 * - Debounced search
 * - User avatar display
 *
 * @example
 * ```tsx
 * <FormProvider {...form}>
 *   <EmployeeAutocomplete
 *     name="ownerId"
 *     label="Eigentümer"
 *     users={usersData}
 *     isLoading={isLoadingUsers}
 *     required
 *   />
 * </FormProvider>
 * ```
 */
function EmployeeAutocomplete<T extends FieldValues>({
  name,
  label,
  users,
  isLoading = false,
  required = false,
  placeholder = 'User suchen...',
  size = 'lg',
  disabled = false
}: EmployeeAutocompleteProps<T>): React.JSX.Element {
  const { filteredUsers, handleChangeSearchText } = useUserFilter(users)
  const {
    control,
    formState: { errors }
  } = useFormContext<T>()

  const errorMessage = useMemo(() => {
    const error = errors[name as keyof typeof errors]
    return error?.message as string | undefined
  }, [errors, name])

  // Convert users to ComboboxOptions
  const options: ComboboxOption[] = useMemo(() => {
    return filteredUsers.map((user) => ({
      value: user.id,
      label: user.fullName || '',
      description: `${user.jobTitle || ''} - ${user.rs2Identities?.join(', ') ?? ''}`,
      image: user.imgUrl || `${process.env.NEXT_PUBLIC_API_URL}/api/userPhotos/${user.id}`
    }))
  }, [filteredUsers])

  return (
    <Controller
      control={control}
      name={name}
      rules={{ required: required ? 'Dieses Feld ist erforderlich' : false }}
      render={({ field }) => (
        <div className='flex flex-col gap-2'>
          <Label>
            {label}
            {required && ' *'}
          </Label>
          <Combobox
            options={options}
            value={field.value as string | undefined}
            onChange={(val) => {
              field.onChange(val)
              const user = users?.find((u) => u.id === val)
              if (user) {
                handleChangeSearchText(user.fullName || '')
              }
            }}
            onSearchChange={handleChangeSearchText}
            placeholder={placeholder}
            searchPlaceholder='User suchen...'
            emptyMessage='Keine User gefunden'
            isLoading={isLoading}
            disabled={disabled}
            size={size === 'lg' ? 'lg' : size === 'sm' ? 'sm' : 'default'}
          />
          {errorMessage && <p className='text-sm text-destructive'>{errorMessage}</p>}
        </div>
      )}
    />
  )
}

EmployeeAutocomplete.displayName = 'EmployeeAutocomplete'

export { EmployeeAutocomplete }
