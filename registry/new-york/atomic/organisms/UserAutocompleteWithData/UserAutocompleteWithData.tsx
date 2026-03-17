'use client'

import * as React from 'react'

import { UserAutocomplete, type UserAutocompleteProps } from '@/components/atomic/molecules/UserAutocomplete'
import { useUsersData } from '@/hooks/requests/useUsersData'

// Re-export hook for backward compatibility
export { useUsersData } from '@/hooks/requests/useUsersData'

// ============================================
// Types
// ============================================

export type UserAutocompleteWithDataProps = Omit<UserAutocompleteProps, 'users' | 'isLoading'>

// ============================================
// Component
// ============================================

/**
 * UserAutocomplete with built-in data fetching.
 *
 * This organism wraps the UserAutocomplete molecule and handles
 * data fetching via TanStack Query.
 *
 * @example
 * ```tsx
 * <UserAutocompleteWithData
 *   label="Benutzer auswählen"
 *   onSelectionChange={(key) => console.log('Selected:', key)}
 * />
 * ```
 */
function UserAutocompleteWithData(props: UserAutocompleteWithDataProps): React.JSX.Element {
  const { users, isLoading } = useUsersData()

  return <UserAutocomplete {...props} users={users} isLoading={isLoading} />
}

UserAutocompleteWithData.displayName = 'UserAutocompleteWithData'

export { UserAutocompleteWithData }
