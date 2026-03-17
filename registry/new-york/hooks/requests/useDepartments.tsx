import { useQuery } from '@tanstack/react-query'
import { QUERY_KEYS } from '@/models/queryKeyTypes'
import { userService } from '@/api/services/employee/users.service'
import { toast } from 'react-toastify'
import { KeyValue } from '@/utilities/baseFormValues'

export const useDepartments = (): {
  departments: KeyValue[] | undefined
  isLoading: boolean
  error: Error | null
} => {
  const {
    data: departments,
    isLoading,
    error
  } = useQuery({
    queryKey: [QUERY_KEYS.USERS.DEPARTMENTS],
    queryFn: async () => {
      const resp = await userService.getDepartments()
      if (!resp.data.success) {
        toast.error('Fehler beim Laden der Abteilungen')
        return
      }
      return resp.data.data
    }
  })
  return { departments, isLoading, error }
}
