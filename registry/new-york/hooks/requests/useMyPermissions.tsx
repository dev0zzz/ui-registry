import { RefetchOptions, useQuery, QueryObserverResult } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/models/queryKeyTypes'
import { toast } from 'react-toastify'
import { PermissionDto, permissionsService } from '@/api/services/permissions.service'
import { UserDtoV2 } from '@/api/dtos'

interface UseMyPermissionsResult {
  info: PermissionDto[] | undefined
  isPending: boolean
  isFetching?: boolean
  error: Error | null
  refetch: (options?: RefetchOptions) => Promise<QueryObserverResult<PermissionDto[] | undefined, Error>>
}

/**
 * Fetches the current user's permissions.
 *
 * When called from AuthProvider, pass newUser and alternateIdentity explicitly
 * to avoid reading from the not-yet-initialized context.
 */
export const useMyPermissions = (
  newUser: UserDtoV2 | undefined,
  alternateIdentity: string | undefined
): UseMyPermissionsResult => {
  const queryKey = [QUERY_KEYS.PERMISSIONS.MY, alternateIdentity]
  const { data, isPending, error, refetch, isFetching } = useQuery({
    queryKey,
    queryFn: async () => {
      const response = await permissionsService.getMyPermissions()
      if (!response.data.success) {
        toast.warning('Keine Usererlaubnis Informationen gefunden')
        return
      }
      return response.data.data
    },
    refetchOnWindowFocus: false,
    enabled: !!newUser,
    // refetchInterval: 1000 * 30,
    retry: 3,
    retryDelay: 1000,
    staleTime: 1000 * 60 * 5 // 5 minutes
  })

  return { info: data, isPending, error, refetch, isFetching }
}
