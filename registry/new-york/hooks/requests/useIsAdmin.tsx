'use client'
import { useAuthContext } from '@/contexts/AuthContext'
import { AuthService } from '@/api/services/auth.service'
import { useQuery } from '@tanstack/react-query'

interface IUseIsAdmin {
  isAdmin?: boolean
  isLoadingAdmin: boolean
}
export const useIsAdmin = (): IUseIsAdmin => {
  const { alternateIdentity } = useAuthContext()
  const { data: isAdmin, isLoading: isLoadingAdmin } = useQuery({
    queryKey: ['isAdmin', alternateIdentity],
    queryFn: async () => {
      const response = await AuthService.isAdmin()
      return response.data
    },
    // enabled: !!accounts.length,
    staleTime: 1000 * 60 * 60
  })
  return { isAdmin, isLoadingAdmin }
}
