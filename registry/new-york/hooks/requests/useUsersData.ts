import { useQuery } from '@tanstack/react-query'

import type { UserDtoSimple } from '@/api/dtos'
import { userService } from '@/api/services/employee/users.service'

/**
 * Hook for fetching users data.
 * Use this in pages/templates when you need to provide users to UserAutocomplete.
 *
 * @example
 * ```tsx
 * // In a Page or Template
 * const { users, isLoading } = useUsersData()
 *
 * return <UserAutocomplete users={users} isLoading={isLoading} />
 * ```
 */
export function useUsersData(): {
  users: UserDtoSimple[] | undefined
  isLoading: boolean
} {
  const { data: users, isLoading } = useQuery({
    queryKey: ['usersSimple'],
    queryFn: async () => {
      const resp = await userService.base.getAllSimple()
      if (!resp.data.success) {
        throw new Error('Fehler beim Laden der Mitarbeiter')
      }
      return resp.data.data
    },
    refetchOnWindowFocus: false
  })

  return { users, isLoading }
}
