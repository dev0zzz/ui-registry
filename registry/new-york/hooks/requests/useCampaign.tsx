import { campaignService } from '@/api/services/campaign.service'
import { CampaignDto } from '@/api/dtos/campaignDto'
import { useQuery } from '@tanstack/react-query'
export const useCampaign = (
  id?: string
): {
  campaign?: CampaignDto
  isLoading: boolean
  error: unknown
} => {
  const {
    data: campaign,
    isLoading,
    error
  } = useQuery<CampaignDto>({
    queryKey: ['campaign', id],
    queryFn: async () => {
      const resp = await campaignService.get(id ?? '  ')
      if (!resp.data.success) {
        throw new Error('Kampagne nicht gefunden')
      }
      return resp.data.data
    },
    refetchOnWindowFocus: false,
    retry: 2,
    enabled: !!id
  })
  return { campaign, isLoading, error }
}
