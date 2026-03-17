import { useAuthContext } from '@/contexts/AuthContext'

export function useShowAllData() {
  const { isShowAllDataEnabled } = useAuthContext()
  return isShowAllDataEnabled
}
