'use client'

import * as React from 'react'
import { useMemo } from 'react'

import type { UserDtoSimple } from '@/api/dtos'
import { Combobox, type ComboboxOption } from '@/components/atomic/atoms/Combobox'
import { Label } from '@/components/atomic/atoms/Label'
import { useUserFilter } from './useUserAutocomplete'

// ============================================
// Types
// ============================================

export interface UserAutocompleteProps {
  /** Users data to display (provided by parent) */
  users?: UserDtoSimple[]
  /** Loading state (controlled externally) */
  isLoading?: boolean
  /** Callback when user is selected */
  onSelectionChange: (key: string | undefined) => void
  /** Label for the autocomplete */
  label?: string
  /** Which field to use as the key value */
  keyValue?: keyof Omit<UserDtoSimple, 'rs2Identities' | 'imgUrl' | 'fullName'>
  /** Placeholder text */
  placeholder?: string
  /** Size variant */
  size?: 'sm' | 'md' | 'lg'
  /** Whether the autocomplete is disabled */
  disabled?: boolean
  /** Additional className */
  className?: string
  /** Current selected value */
  value?: string
}

// ============================================
// Component
// ============================================

/**
 * Autocomplete for searching and selecting users.
 *
 * Pure presentational molecule that receives users data as props.
 * Data fetching should be done by parent component.
 *
 * Features:
 * - Virtualized list for performance
 * - Debounced search
 * - User avatar display
 * - Searches by name, email, and RS2 ID
 *
 * @example
 * ```tsx
 * <UserAutocomplete
 *   users={usersData}
 *   isLoading={isLoading}
 *   label="Benutzer auswählen"
 *   onSelectionChange={(key) => console.log('Selected:', key)}
 *   keyValue="mail"
 * />
 * ```
 */
function UserAutocomplete({
  users,
  isLoading = false,
  onSelectionChange,
  label,
  keyValue,
  placeholder = 'User suchen...',
  size = 'lg',
  disabled = false,
  className,
  value
}: UserAutocompleteProps): React.JSX.Element {
  const { filteredUsers, handleChangeSearchText } = useUserFilter(users)

  // Convert users to ComboboxOptions with keyValue support
  const options: ComboboxOption[] = useMemo(() => {
    return filteredUsers.map((user) => ({
      value: keyValue ? String(user[keyValue]) : user.id,
      label: user.fullName || '',
      description: `${user.jobTitle || ''} - ${user.rs2Identities?.join(', ') ?? ''}`,
      image: `${process.env.NEXT_PUBLIC_API_URL}/api/userPhotos/${user.id}`
    }))
  }, [filteredUsers, keyValue])

  return (
    <div className={className}>
      {label && <Label className='mb-2'>{label}</Label>}
      <Combobox
        options={options}
        value={value}
        onChange={onSelectionChange}
        onSearchChange={handleChangeSearchText}
        placeholder={placeholder}
        searchPlaceholder='User suchen...'
        emptyMessage='Keine User gefunden'
        isLoading={isLoading}
        disabled={disabled}
        size={size === 'lg' ? 'lg' : size === 'sm' ? 'sm' : 'default'}
      />
    </div>
  )
}

UserAutocomplete.displayName = 'UserAutocomplete'

export { UserAutocomplete }
