import { useAuthContext } from '@/contexts/AuthContext'

export function useRestrictedMode() {
  const { isRestrictedModeEnabled } = useAuthContext()
  return isRestrictedModeEnabled
}

export const RESTRICTED_HIDDEN_COLUMNS = [
  'roa',
  'aRoa',
  'last12MonthMargin',
  'est',
  'costPrice',
  'purchaseCostPrice',
  'estPreisbeimVerkauf',
  'discounted',
] as const
