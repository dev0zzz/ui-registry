'use client'

import * as React from 'react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'
import { X } from 'lucide-react'
import { toast } from 'react-toastify'

import type { UserDtoSimple } from '@/api/dtos'
import { Button } from '@/components/atomic/atoms/Button'
import { Avatar } from '@/components/atomic/atoms/Avatar'
import { Select } from '@/components/atomic/atoms/Select'
import { Combobox, type ComboboxOption } from '@/components/atomic/atoms/Combobox'
import { Label } from '@/components/atomic/atoms/Label'
import { useUserFilter } from '@/components/atomic/molecules/UserAutocomplete'

// ============================================
// Types
// ============================================

export interface EmployeeAutocompleteWithRs2IdProps {
  /** Users data (provided by parent) */
  users?: UserDtoSimple[]
  /** Loading state (controlled externally) */
  isLoading?: boolean
  /** Field label */
  label?: string
}

// ============================================
// Component
// ============================================

/**
 * Employee Autocomplete with RS2 Identity selection.
 * Used for managing workgroup members with specific RS2 identities.
 *
 * Pure presentational molecule that receives users data as props.
 * Data fetching should be done by parent component.
 *
 * Features:
 * - User search with RS2 identity selection
 * - Add/remove members
 * - Shows selected members with their RS2 identities
 *
 * @example
 * ```tsx
 * <FormProvider {...form}>
 *   <EmployeeAutocompleteWithRs2Id
 *     users={usersData}
 *     isLoading={isLoadingUsers}
 *     label="Mitglied hinzufügen"
 *   />
 * </FormProvider>
 * ```
 */
function EmployeeAutocompleteWithRs2Id({
  users,
  isLoading = false,
  label = 'Mitglied suchen'
}: EmployeeAutocompleteWithRs2IdProps): React.JSX.Element {
  const { control, setValue } = useFormContext()
  const values = useWatch({ control })
  const { filteredUsers, handleChangeSearchText } = useUserFilter(users)
  const [selectedUserKey, setSelectedUserKey] = useState<string | null>(null)
  const [selectedRs2Identity, setSelectedRs2Identity] = useState<string | undefined>()

  const handleAddMember = useCallback(
    (rs2Id?: string) => {
      if (!rs2Id) return
      const currentRs2Ids = (values.rs2Ids as string[]) || []
      if (!currentRs2Ids.includes(rs2Id)) {
        setValue('rs2Ids', [...currentRs2Ids, rs2Id])
      } else {
        toast.error('User bereits hinzugefügt')
      }
    },
    [setValue, values]
  )

  const handleRemoveMember = useCallback(
    (rs2Id: string) => {
      const currentRs2Ids = (values.rs2Ids as string[]) || []
      const updatedRs2Ids = currentRs2Ids.filter((id) => id !== rs2Id)
      setValue('rs2Ids', updatedRs2Ids)
    },
    [setValue, values]
  )

  const selectedUser = useMemo(() => {
    if (!users || !selectedUserKey) return null
    return users?.find((user) => user.id === selectedUserKey)
  }, [selectedUserKey, users])

  const rs2Options = useMemo(() => {
    return (
      selectedUser?.rs2Identities?.map((item) => ({
        value: item,
        label: item
      })) || []
    )
  }, [selectedUser])

  const selectedUsersByRs2Id = useMemo(() => {
    if (!users || !values.rs2Ids || values.rs2Ids.length === 0) return []
    return users.filter((u) => u.rs2Identities?.some((id) => values.rs2Ids?.includes(id)))
  }, [values, users])

  const isSelectedRs2IdAlreadyIncluded = useMemo(() => {
    if (!selectedRs2Identity) return false
    return values.rs2Ids?.includes(selectedRs2Identity)
  }, [selectedRs2Identity, values])

  const userHasOtherRs2AlreadyIncluded = useMemo(() => {
    return selectedUser?.rs2Identities?.some((id) => id !== selectedRs2Identity && values.rs2Ids?.includes(id))
  }, [selectedRs2Identity, selectedUser?.rs2Identities, values])

  // Convert users to ComboboxOptions
  const userOptions: ComboboxOption[] = useMemo(() => {
    return filteredUsers.map((user) => ({
      value: user.id,
      label: user.fullName || '',
      description: `${user.jobTitle || ''} - ${user.rs2Identities?.join(', ') ?? ''}`,
      image: `${process.env.NEXT_PUBLIC_API_URL}/api/userPhotos/${user.id}`
    }))
  }, [filteredUsers])

  // Auto-select first RS2 identity when user changes
  useEffect(() => {
    if (rs2Options.length > 0) {
      const isCurrentSelectionValid =
        selectedRs2Identity && rs2Options.some((item) => item.value === selectedRs2Identity)

      if (!isCurrentSelectionValid) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing selection with dynamically loaded RS2 options
        setSelectedRs2Identity(rs2Options[0].value)
      }
    } else {
       
      setSelectedRs2Identity(undefined)
    }
  }, [rs2Options, selectedRs2Identity])

  return (
    <div className='flex flex-col gap-4 items-start justify-center'>
      {/* Selected Members List */}
      <div className='w-full'>
        <h2 className='heading-3 mb-2'>Mitglieder:</h2>
        <div className='flex flex-col gap-2 items-start px-2 w-full'>
          {selectedUsersByRs2Id.map((user) => (
            <div className='flex items-center justify-between w-full' key={user.id}>
              <div className='flex items-center gap-3'>
                <Avatar
                  src={`${process.env.NEXT_PUBLIC_API_URL}/api/userPhotos/${user.id}`}
                  alt={user.fullName || ''}
                  size='sm'
                  fallback={user.fullName?.charAt(0) || 'U'}
                />
                <div className='flex flex-col'>
                  <span className='font-semibold text-sm'>{user.fullName}</span>
                  <span className='text-xs text-muted-foreground'>
                    {user.jobTitle || ''} - {user.rs2Identities?.filter((r) => values.rs2Ids?.includes(r)).join(', ')}
                  </span>
                </div>
              </div>
              <Button
                variant='ghost'
                size='sm'
                onClick={() =>
                  handleRemoveMember(user.rs2Identities?.filter((r) => values.rs2Ids?.includes(r))[0] || '')
                }
                className='text-destructive hover:text-destructive'
              >
                <X className='size-4' />
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* User Search */}
      <div className='w-full flex flex-col gap-2'>
        <Label>{label}</Label>
        <Combobox
          options={userOptions}
          value={selectedUserKey ?? undefined}
          onChange={(val) => {
            setSelectedUserKey(val ?? null)
            const user = users?.find((u) => u.id === val)
            if (user) {
              handleChangeSearchText(user.fullName || '')
            }
          }}
          onSearchChange={handleChangeSearchText}
          placeholder='User suchen...'
          searchPlaceholder='Suchen...'
          emptyMessage='Keine User gefunden'
          isLoading={isLoading}
        />
      </div>

      {/* RS2 Selection */}
      <div className='flex w-full gap-2 items-end'>
        <div className='flex-grow flex flex-col gap-2'>
          <Label>RS2 Identity</Label>
          <Select
            key={selectedUserKey as string}
            options={rs2Options}
            value={selectedRs2Identity}
            onValueChange={setSelectedRs2Identity}
            disabled={!selectedUserKey || rs2Options.length < 2}
            placeholder='RS2 wählen...'
          />
        </div>
        <Button onClick={() => handleAddMember(selectedRs2Identity)} disabled={!selectedRs2Identity} size='lg'>
          Hinzufügen
        </Button>
      </div>

      {/* Warnings */}
      {isSelectedRs2IdAlreadyIncluded && (
        <p className='text-sm text-destructive'>Diese RS2-Identität ist bereits in der Gruppe</p>
      )}
      {userHasOtherRs2AlreadyIncluded && (
        <p className='text-sm text-destructive'>
          {selectedUser?.fullName} ist bereits mit einer anderen RS2-Identität in der Gruppe
        </p>
      )}
    </div>
  )
}

EmployeeAutocompleteWithRs2Id.displayName = 'EmployeeAutocompleteWithRs2Id'

export { EmployeeAutocompleteWithRs2Id }
