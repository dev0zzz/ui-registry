import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/models/queryKeyTypes'
import { toast } from 'react-toastify'
import { KeyValue } from '@/utilities/baseFormValues'
import { departmentsService } from '@/api/services/departments.service'

export const useRs2Departments = (): {
  departments: KeyValue[] | undefined
  isLoading: boolean
  error: Error | null
} => {
  const {
    data: departments,
    isLoading,
    error
  } = useQuery({
    queryKey: [QUERY_KEYS.DEPARTMENTS.RS2],
    queryFn: async () => {
      const resp = await departmentsService.getRs2Departments()
      if (!resp.data.success) {
        toast.error('Fehler beim Laden der Abteilungen')
        return
      }
      return resp.data.data
    }
  })
  return { departments, isLoading, error }
}
