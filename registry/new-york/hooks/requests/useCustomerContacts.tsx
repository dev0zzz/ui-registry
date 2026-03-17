import { CustomerContactDetailDto } from '@/api/dtos'
import { customerContactsService } from '@/api/services/customerContacts.service'
import { useQuery } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { customerContactsNewService } from '@/api/services/customerContactsNew.service'

export const useCustomerContacts = (
  id?: string,
  type?: 'newCustomer' | 'existingCustomer'
): {
  info: CustomerContactDetailDto[] | undefined
  isLoading: boolean
  error: Error | null
} => {
  const {
    data: info,
    isLoading,
    error
  } = useQuery<CustomerContactDetailDto[] | undefined>({
    queryKey: ['customerContactInfos', id],
    queryFn: async () => {
      if (!id) {
        toast.error('Keine Kunden ID übergeben')
        return []
      }
      const response = await (type === 'existingCustomer'
        ? customerContactsService.getAllContactInfoByCustomerId(id ?? '')
        : customerContactsNewService.getAllContactInfoByCustomerId(id ?? ''))
      return response.data.data
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 5
  })

  return {
    info,
    isLoading,
    error
  }
}
