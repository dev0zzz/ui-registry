'use client'

import type { VariantProps } from 'class-variance-authority'
import { EmployeePopover, triggerVariants } from '@/components/atomic/molecules/EmployeePopover'
import { useUserContactInformationByRs2Id } from '@/hooks/requests/useUserContactInformationByRs2Id'
import { useAuthContext } from '@/contexts/AuthContext'
import { canReadPermissions } from '@/models/permissionType'

// ============================================
// Types
// ============================================

export interface EmployeePopoverWithDataProps extends VariantProps<typeof triggerVariants> {
  /** RS2 ID of the employee */
  id: string
  /** Display text (defaults to ID if not provided) */
  displayText?: string
  /** Show info icon after text */
  showInfoIcon?: boolean
  /** Hide the "Profil anzeigen" link */
  hideProfileLink?: boolean
  /** Whether user can view profile (optional - falls back to internal check if not provided) */
  canViewProfile?: boolean
  /** Additional className for trigger */
  className?: string
}

// ============================================
// Component
// ============================================

/**
 * EmployeePopoverWithData - Connected employee popover with data fetching
 *
 * An organism that wraps the presentational EmployeePopover molecule,
 * handling data fetching via useQuery and permission checks via useAuthContext.
 *
 * @example
 * ```tsx
 * // Basic usage with RS2 ID
 * <EmployeePopoverWithData id="MM" />
 *
 * // With custom display text
 * <EmployeePopoverWithData id="MM" displayText="Max Mustermann" />
 *
 * // Without info icon
 * <EmployeePopoverWithData id="MM" showInfoIcon={false} />
 *
 * // In QuickInfoCell
 * <QuickInfoCell header="PVA">
 *   {product.pvaId ? (
 *     <EmployeePopoverWithData id={product.pvaId} />
 *   ) : (
 *     <Dash />
 *   )}
 * </QuickInfoCell>
 * ```
 */
function EmployeePopoverWithData({
  id,
  displayText,
  showInfoIcon = true,
  hideProfileLink = false,
  canViewProfile: canViewProfileProp,
  variant,
  size,
  className
}: EmployeePopoverWithDataProps) {
  const { info, isLoading, error } = useUserContactInformationByRs2Id(id)
  const { haveAccess } = useAuthContext()
  // Use prop if provided, otherwise fall back to internal check
  const canViewProfile = canViewProfileProp ?? haveAccess('UserPersonalInfo', canReadPermissions)

  return (
    <EmployeePopover
      id={id}
      info={info}
      isLoading={isLoading}
      error={error}
      canViewProfile={canViewProfile}
      displayText={displayText}
      showInfoIcon={showInfoIcon}
      hideProfileLink={hideProfileLink}
      variant={variant}
      size={size}
      className={className}
    />
  )
}

EmployeePopoverWithData.displayName = 'EmployeePopoverWithData'

// ============================================
// Exports
// ============================================

export { EmployeePopoverWithData }
