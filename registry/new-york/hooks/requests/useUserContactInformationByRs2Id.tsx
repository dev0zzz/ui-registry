import { UserContactInformationDto, userService } from '@/api/services/employee/users.service'
import { useQuery } from '@tanstack/react-query'

export const useUserContactInformationByRs2Id = (
  rs2Id: string
): {
  info: UserContactInformationDto | undefined
  isLoading: boolean
  error: Error | null
} => {
  const {
    data: info,
    isLoading,
    error
  } = useQuery<UserContactInformationDto | null>({
    queryKey: ['userContactInfoByRs2Id', rs2Id],
    queryFn: async () => {
      const response = await userService.rs2Id.getContactInformation(rs2Id)
      return response.data.data ?? null
    },
    enabled: !!rs2Id && rs2Id != '00',
    staleTime: 1000 * 60 * 5
  })

  return {
    info: info ?? undefined,
    isLoading,
    error
  }
}
