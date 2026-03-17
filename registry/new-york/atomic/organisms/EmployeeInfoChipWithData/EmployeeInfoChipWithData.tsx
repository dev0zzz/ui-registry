'use client'

import * as React from 'react'
import type { VariantProps } from 'class-variance-authority'
import { EmployeeInfoChip, employeeInfoChipVariants } from '@/components/atomic/molecules/EmployeeInfoChip'
import { useUserContactInformationByRs2Id } from '@/hooks/requests/useUserContactInformationByRs2Id'
import { useAuthContext } from '@/contexts/AuthContext'
import { canReadPermissions } from '@/models/permissionType'
import type { SearchEntityType } from '@/types/entities'

// ============================================
// Types
// ============================================

export interface EmployeeInfoChipWithDataProps extends VariantProps<typeof employeeInfoChipVariants> {
  /** Label prefix (e.g., "ADM", "IDM", "PVA") */
  label: string
  /** RS2 ID of the employee */
  id: string
  /** Custom display value shown on chip instead of id (e.g., full name from product.besteller) */
  displayValue?: string
  /** Entity type for automatic icon resolution (e.g., 'adm', 'idm') */
  entityType?: SearchEntityType
  /** Hide the "Profil anzeigen" link */
  hideProfileLink?: boolean
  /** Whether user can view profile (optional - falls back to internal check if not provided) */
  canViewProfile?: boolean
  /** Additional className */
  className?: string
}

// ============================================
// Component
// ============================================

/**
 * EmployeeInfoChipWithData - Connected employee info chip with data fetching
 *
 * An organism that wraps the presentational EmployeeInfoChip molecule,
 * handling data fetching via useQuery and permission checks via useAuthContext.
 *
 * Perfect for compact display of employee info in headers, badges, etc.
 *
 * @example
 * ```tsx
 * // ADM chip
 * <EmployeeInfoChipWithData label="ADM" id="MM" />
 *
 * // IDM chip
 * <EmployeeInfoChipWithData label="IDM" id="HW" />
 *
 * // In entity header badges
 * <SmartGrid
 *   entityHeader={{
 *     badges: (
 *       <>
 *         <EmployeeInfoChipWithData label="ADM" id={customer.adm} />
 *         <EmployeeInfoChipWithData label="IDM" id={customer.idm} />
 *       </>
 *     ),
 *   }}
 * />
 * ```
 */
function EmployeeInfoChipWithData({
  label,
  id,
  displayValue,
  entityType,
  hideProfileLink = false,
  canViewProfile: canViewProfileProp,
  variant,
  size,
  className
}: EmployeeInfoChipWithDataProps): React.JSX.Element {
  const { info, isLoading, error } = useUserContactInformationByRs2Id(id)
  const { haveAccess } = useAuthContext()
  // Use prop if provided, otherwise fall back to internal check
  const canViewProfile = canViewProfileProp ?? haveAccess('UserPersonalInfo', canReadPermissions)

  return (
    <EmployeeInfoChip
      label={label}
      employeeId={id}
      displayValue={displayValue}
      entityType={entityType}
      info={info}
      isLoading={isLoading}
      error={error}
      canViewProfile={canViewProfile}
      hideProfileLink={hideProfileLink}
      variant={variant}
      size={size}
      className={className}
    />
  )
}

EmployeeInfoChipWithData.displayName = 'EmployeeInfoChipWithData'

export { EmployeeInfoChipWithData }
