'use client'

import * as React from 'react'
import type { FieldValues } from 'react-hook-form'

import {
  EmployeeAutocomplete,
  EmployeeAutocompleteWithRs2Id,
  type EmployeeAutocompleteProps,
  type EmployeeAutocompleteWithRs2IdProps
} from '@/components/atomic/molecules/EmployeeAutocomplete'
import { useUsersData } from '@/components/atomic/organisms/UserAutocompleteWithData'

// ============================================
// Types
// ============================================

export type EmployeeAutocompleteWithDataProps<T extends FieldValues> = Omit<
  EmployeeAutocompleteProps<T>,
  'users' | 'isLoading'
>

export type EmployeeAutocompleteWithRs2IdWithDataProps = Omit<EmployeeAutocompleteWithRs2IdProps, 'users' | 'isLoading'>

// ============================================
// Component
// ============================================

/**
 * EmployeeAutocomplete with built-in data fetching.
 *
 * This organism wraps the EmployeeAutocomplete molecule and handles
 * data fetching via TanStack Query.
 *
 * @example
 * ```tsx
 * <FormProvider {...form}>
 *   <EmployeeAutocompleteWithData
 *     name="ownerId"
 *     label="Eigentümer"
 *     required
 *   />
 * </FormProvider>
 * ```
 */
function EmployeeAutocompleteWithData<T extends FieldValues>(
  props: EmployeeAutocompleteWithDataProps<T>
): React.JSX.Element {
  const { users, isLoading } = useUsersData()

  return <EmployeeAutocomplete {...props} users={users} isLoading={isLoading} />
}

EmployeeAutocompleteWithData.displayName = 'EmployeeAutocompleteWithData'

/**
 * EmployeeAutocompleteWithRs2Id with built-in data fetching.
 *
 * This organism wraps the EmployeeAutocompleteWithRs2Id molecule and handles
 * data fetching via TanStack Query.
 *
 * @example
 * ```tsx
 * <FormProvider {...form}>
 *   <EmployeeAutocompleteWithRs2IdWithData label="Mitglied hinzufügen" />
 * </FormProvider>
 * ```
 */
function EmployeeAutocompleteWithRs2IdWithData(props: EmployeeAutocompleteWithRs2IdWithDataProps): React.JSX.Element {
  const { users, isLoading } = useUsersData()

  return <EmployeeAutocompleteWithRs2Id {...props} users={users} isLoading={isLoading} />
}

EmployeeAutocompleteWithRs2IdWithData.displayName = 'EmployeeAutocompleteWithRs2IdWithData'

export { EmployeeAutocompleteWithData, EmployeeAutocompleteWithRs2IdWithData }
