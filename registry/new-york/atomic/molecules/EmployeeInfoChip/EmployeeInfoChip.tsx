'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { User, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { entityIcons, type SearchEntityType } from '@/types/entities'
import { Spinner } from '@/components/atomic/atoms/Spinner'
import { InfoChip } from '@/components/atomic/molecules/InfoChip'
import { EmployeePopoverContent } from '@/components/atomic/molecules/EmployeePopoverContent'

// Types
import type { UserContactInformationDto } from '@/api/services/employee/users.service'

// ============================================
// Variants (for backward compatibility)
// ============================================

const employeeInfoChipVariants = cva(
  'inline-flex items-center gap-1 rounded-md border px-2 py-0 text-xs font-medium transition-colors cursor-pointer',
  {
    variants: {
      variant: {
        default: 'bg-muted border-muted text-muted-foreground hover:bg-muted/80',
        outline: 'bg-transparent border-border text-foreground hover:bg-muted/50',
        /** Warning style for ADM/IDM (Entity-based) */
        warning: 'bg-warning/10 border-warning/30 text-warning hover:bg-warning/20'
      },
      size: {
        sm: 'h-5 px-2 py-0 text-[10px] gap-1',
        default: 'h-6 px-2 py-0 text-xs gap-1'
      }
    },
    defaultVariants: {
      variant: 'warning',
      size: 'default'
    }
  }
)

// ============================================
// Types
// ============================================

export interface EmployeeInfoChipProps
  extends Omit<React.HTMLAttributes<HTMLButtonElement>, 'children' | 'onClick'>,
    VariantProps<typeof employeeInfoChipVariants> {
  /** Ref to the chip element (React 19: ref as prop) */
  ref?: React.Ref<HTMLButtonElement>
  /** Label prefix (e.g., "ADM", "IDM", "PVA") */
  label: string
  /** RS2 ID of the employee */
  employeeId: string
  /** Custom display value shown on chip instead of employeeId (e.g., full name) */
  displayValue?: string
  /** Entity type for automatic icon resolution (e.g., 'adm', 'idm') - preferred over icon prop */
  entityType?: SearchEntityType
  /** Icon to display (default: User) - use entityType instead when possible */
  icon?: LucideIcon
  /** Employee contact information data */
  info?: UserContactInformationDto | null
  /** Whether data is loading */
  isLoading?: boolean
  /** Error that occurred during data fetching */
  error?: Error | null
  /** Whether user can view employee profiles */
  canViewProfile?: boolean
  /** Hide the "Profil anzeigen" link */
  hideProfileLink?: boolean
}

// ============================================
// Helper: Popover Content Wrapper
// ============================================

interface PopoverContentWrapperProps {
  info?: UserContactInformationDto | null
  isLoading?: boolean
  error?: Error | null
  canViewProfile?: boolean
  hideProfileLink?: boolean
}

function PopoverContentWrapper({
  info,
  isLoading,
  error,
  canViewProfile,
  hideProfileLink
}: PopoverContentWrapperProps): React.JSX.Element {
  if (isLoading) {
    return (
      <div className='flex items-center justify-center py-4'>
        <Spinner size='sm' />
      </div>
    )
  }

  if (error) {
    return <div className='text-sm text-destructive'>Fehler beim Laden der Kontaktinformationen</div>
  }

  if (!info) {
    return <div className='text-sm text-muted-foreground'>Niemandem zugewiesen</div>
  }

  return <EmployeePopoverContent info={info} canViewProfile={canViewProfile} hideProfileLink={hideProfileLink} />
}

// ============================================
// Component
// ============================================

/**
 * EmployeeInfoChip - A chip displaying employee info with popover details
 *
 * Combines the compact chip styling with employee popover functionality.
 * Shows label + employee ID, and on click opens a popover with full contact info.
 *
 * This component is a composition of InfoChip + EmployeePopoverContent.
 *
 * @example
 * ```tsx
 * // With data hook (organism pattern)
 * const { info, isLoading, error } = useUserContactInformationByRs2Id(employeeId)
 *
 * <EmployeeInfoChip
 *   label="ADM"
 *   employeeId="MM"
 *   info={info}
 *   isLoading={isLoading}
 *   error={error}
 *   canViewProfile={haveAccess('Employee', canReadPermissions)}
 * />
 * ```
 */
function EmployeeInfoChip({
  className,
  variant,
  size,
  label,
  employeeId,
  displayValue,
  entityType,
  icon: iconProp,
  info,
  isLoading = false,
  error,
  canViewProfile = false,
  hideProfileLink = false,
  ref,
  ...props
}: EmployeeInfoChipProps): React.JSX.Element {
  // Resolve icon: entityType takes precedence, then icon prop, then default User
  const Icon = entityType ? entityIcons[entityType] : (iconProp ?? User)

  // Map variant to InfoChip variant
  const infoChipVariant = variant === 'outline' ? 'outline' : variant === 'default' ? 'default' : 'warning'

  return (
    <InfoChip
      ref={ref}
      label={label}
      value={displayValue ?? employeeId}
      icon={Icon}
      variant={infoChipVariant}
      size={size ?? 'default'}
      showInfoIcon
      popoverContent={
        <PopoverContentWrapper
          info={info}
          isLoading={isLoading}
          error={error}
          canViewProfile={canViewProfile}
          hideProfileLink={hideProfileLink}
        />
      }
      className={cn(className)}
      aria-label={props['aria-label']}
    />
  )
}

EmployeeInfoChip.displayName = 'EmployeeInfoChip'

export { EmployeeInfoChip, employeeInfoChipVariants }
