import { UserContactInformationDto, userService } from '@/api/services/employee/users.service'
import { useQuery } from '@tanstack/react-query'

export const useUserContactInformation = (
  id: string,
  enabled: boolean
): {
  info: UserContactInformationDto | undefined
  isLoading: boolean
  error: Error | null
} => {
  const {
    data: info,
    isLoading,
    error
  } = useQuery<UserContactInformationDto>({
    queryKey: ['userContactInfo', id],
    queryFn: async () => {
      const response = await userService.base.getContactInformation(id as string)
      return response.data.data
    },
    enabled: !!id && id != '00' && enabled,
    staleTime: 1000 * 60
  })

  return {
    info,
    isLoading,
    error
  }
}
