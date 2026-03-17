'use client'

import type { JSX, ReactNode } from 'react'
import { InfoCard } from '@/components/atomic/molecules/InfoCard'

// ============================================
// Types
// ============================================

export interface EntityInfoCardProps<T> {
  /** Entity data to display */
  entity?: T | null
  /** Header title - can be static string or function of entity */
  title: string | ((entity: T | null | undefined) => string)
  /** Whether data is currently loading */
  isLoading?: boolean
  /** Additional class name */
  className?: string
  /** Header style for InfoCard */
  headerStyle?: 'filled' | 'transparent' | 'subtle'
  /** Message shown when entity is null/undefined */
  emptyMessage?: string
  /** Message shown when loading failed (entity undefined after loading) */
  noDataMessage?: string
  /** Render function for entity content */
  children: (entity: T) => ReactNode
  /** Optional condition to check if entity should be considered "unassigned" vs "no data" */
  isUnassigned?: (entity: T | null | undefined) => boolean
}

// ============================================
// Component
// ============================================

/**
 * EntityInfoCard - Generic card for displaying entity information
 *
 * Provides a consistent pattern for entity display cards with:
 * - Loading state handling
 * - Empty/unassigned state handling
 * - Flexible header title
 * - Custom content rendering via children function
 *
 * @example
 * ```tsx
 * <EntityInfoCard
 *   entity={employee}
 *   title={(e) => `ADM / ${e?.id || '-'}`}
 *   isLoading={isLoading}
 *   emptyMessage="Nicht zugewiesen"
 *   noDataMessage="Keine Daten verfügbar"
 * >
 *   {(employee) => <EmployeeInfoContent employee={employee} />}
 * </EntityInfoCard>
 * ```
 */
export function EntityInfoCard<T>({
  entity,
  title,
  isLoading = false,
  className,
  headerStyle = 'filled',
  emptyMessage = 'Nicht zugewiesen',
  noDataMessage = 'Keine Daten verfügbar',
  children,
  isUnassigned
}: EntityInfoCardProps<T>): JSX.Element {
  const headerTitle = typeof title === 'function' ? title(entity) : title

  // Determine which empty message to show
  const showUnassigned = isUnassigned ? isUnassigned(entity) : !entity
  const displayEmptyMessage = showUnassigned ? emptyMessage : noDataMessage

  return (
    <InfoCard header={headerTitle} headerStyle={headerStyle} className={className} loading={isLoading}>
      {!isLoading && entity ? (
        children(entity)
      ) : !isLoading ? (
        <div className='text-sm text-muted-foreground'>{displayEmptyMessage}</div>
      ) : null}
    </InfoCard>
  )
}

EntityInfoCard.displayName = 'EntityInfoCard'
