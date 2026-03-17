import { useState, useCallback, useMemo } from 'react'
import { useDebounce } from 'use-debounce'
import type { UserDtoSimple } from '@/api/dtos'

/**
 * Hook for filtering users with debounced search.
 * Pure hook without data fetching - users must be provided externally.
 */
export function useUserFilter(users: UserDtoSimple[] | undefined): {
  filteredUsers: UserDtoSimple[]
  searchText: string
  handleChangeSearchText: (text: string) => void
} {
  const [searchText, setSearchText] = useState<string>('')
  const [debouncedText] = useDebounce(searchText, 300)

  const handleChangeSearchText = useCallback((text: string) => setSearchText(text), [])

  const filteredUsers = useMemo(() => {
    if (!debouncedText) return users || []
    return (
      users?.filter((user) => {
        if (!user.fullName || !user.mail) {
          return false
        }
        const checkIfRs2IdIsSearchText = user.rs2Identities?.some((id) =>
          id.toLowerCase().includes(debouncedText.toLowerCase())
        )
        const checkIfFullnameIsSearchText = user.fullName.toLowerCase().includes(debouncedText.toLowerCase())
        const checkIfEmailIsSearchText = user.mail.toLowerCase().includes(debouncedText.toLowerCase())
        return checkIfFullnameIsSearchText || checkIfRs2IdIsSearchText || checkIfEmailIsSearchText
      }) || []
    )
  }, [debouncedText, users])

  return {
    filteredUsers,
    searchText,
    handleChangeSearchText
  }
}
