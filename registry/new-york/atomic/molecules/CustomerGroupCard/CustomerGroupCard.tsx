'use client'

import type { JSX } from 'react'
import { EntityInfoCard } from '@/components/atomic/molecules/EntityInfoCard'
import { cn } from '@/lib/utils'
import type { CompanyGroupDto } from '@/api/dtos/companyGroupDto'

// ============================================
// Types
// ============================================

export interface CustomerGroupCardProps {
  /** Company group data to display */
  group?: CompanyGroupDto | null
  /** Loading state (controlled externally) */
  isLoading?: boolean
  /** Additional class name */
  className?: string
}

export interface CustomerGroupContentProps {
  /** Company group data */
  group: CompanyGroupDto
  /** Additional class name */
  className?: string
}

// ============================================
// CustomerGroupContent - Pure Display Component
// ============================================

/**
 * CustomerGroupContent - Displays company group information
 *
 * Pure display component that renders group data without data fetching.
 *
 * @example
 * ```tsx
 * <CustomerGroupContent group={groupData} />
 * ```
 */
export function CustomerGroupContent({ group, className }: CustomerGroupContentProps): JSX.Element {
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <h3 className='font-semibold leading-5'>{group.customerName}</h3>
      {(group.street || group.city) && (
        <p className='text-sm text-muted-foreground'>
          {group.street} {group.city}
        </p>
      )}
      {group.country && <p className='text-sm text-muted-foreground'>{group.country}</p>}
      {group.postalCode && group.postalCode !== '0000' && (
        <p className='text-sm text-muted-foreground'>{group.postalCode}</p>
      )}
    </div>
  )
}

// ============================================
// CustomerGroupCard - Presentational Component
// ============================================

/**
 * CustomerGroupCard - Displays company group info in a card
 *
 * Wrapper around EntityInfoCard with group-specific content rendering.
 *
 * @example
 * ```tsx
 * <CustomerGroupCard group={groupData} isLoading={isLoading} />
 * ```
 */
export function CustomerGroupCard({ group, isLoading = false, className }: CustomerGroupCardProps): JSX.Element {
  return (
    <EntityInfoCard
      entity={group}
      title={(g) => `Konzern / ${g?.id || '-'}`}
      isLoading={isLoading}
      className={className}
      headerStyle='filled'
      emptyMessage='Keinem Konzern zugewiesen'
    >
      {(g) => <CustomerGroupContent group={g} />}
    </EntityInfoCard>
  )
}
