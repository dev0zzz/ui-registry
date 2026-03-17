'use client'

import type { JSX } from 'react'
import { Mail, Phone, Smartphone } from 'lucide-react'
import Image from 'next/image'

import { Avatar } from '@/components/atomic/atoms/Avatar'
import { EntityInfoCard } from '@/components/atomic/molecules/EntityInfoCard'
import { cn } from '@/lib/utils'
import type { UserContactInformationDto } from '@/api/services/employee/users.service'

// ============================================
// Types
// ============================================

export interface EmployeeInfoCardProps {
  /** RS2 ID of the employee (e.g., "HW", "GD", "110") - used for title display */
  id?: string
  /** Type label (e.g., "ADM", "IDM") */
  type: string
  /** Employee data to display */
  employee?: UserContactInformationDto | null
  /** Whether data is currently loading */
  isLoading?: boolean
  /** Additional class name */
  className?: string
}

export interface EmployeeInfoContentProps {
  /** Employee contact information */
  employee: UserContactInformationDto
  /** Additional class name */
  className?: string
}

// ============================================
// Helper Components
// ============================================

interface ContactLinkProps {
  href: string
  icon: React.ReactNode
  children: React.ReactNode
  external?: boolean
}

function ContactLink({ href, icon, children, external }: ContactLinkProps) {
  const linkClasses = 'flex items-center gap-2 text-sm hover:text-primary transition-colors'

  if (external) {
    return (
      <a href={href} target='_blank' rel='noopener noreferrer' className={linkClasses}>
        {icon}
        {children}
      </a>
    )
  }

  return (
    <a href={href} className={linkClasses}>
      {icon}
      {children}
    </a>
  )
}

// ============================================
// EmployeeInfoContent - Pure Display Component
// ============================================

/**
 * EmployeeInfoContent - Displays employee contact information
 *
 * Pure display component that renders employee data without data fetching.
 * Use this when you already have the employee data.
 *
 * @example
 * ```tsx
 * <EmployeeInfoContent employee={employeeData} />
 * ```
 */
export function EmployeeInfoContent({ employee, className }: EmployeeInfoContentProps): JSX.Element {
  const TEAMS_BASE_URL = process.env.NEXT_PUBLIC_TEAMS_URL || 'https://teams.microsoft.com/l/chat/0/0?users='

  return (
    <div className={cn('flex flex-row items-start gap-3', className)}>
      {/* Avatar */}
      <Avatar src={`/api/userPhotos/${employee.id}`} name={employee.fullName} size='lg' className='shrink-0' />

      {/* Info */}
      <div className='flex flex-col gap-2 min-w-0'>
        {/* Name & Department */}
        <div className='flex flex-col gap-1'>
          <h3 className='heading-3 truncate'>{employee.fullName}</h3>
          <p className='text-sm text-muted-foreground truncate'>
            {employee.department}
            {employee.rs2Ids && ` - ${employee.rs2Ids}`}
          </p>
        </div>

        {/* Contact Links */}
        <div className='flex flex-col gap-1'>
          {/* Email */}
          <ContactLink href={`mailto:${employee.mail}`} icon={<Mail className='h-4 w-4 text-primary' />}>
            <span className='truncate'>{employee.mail}</span>
          </ContactLink>

          {/* Business Phone */}
          {employee.businessPhone && (
            <ContactLink href={`tel:${employee.businessPhone}`} icon={<Phone className='h-4 w-4 text-primary' />}>
              {employee.businessPhone}
            </ContactLink>
          )}

          {/* Mobile Phone */}
          {employee.mobilePhone && (
            <ContactLink href={`tel:${employee.mobilePhone}`} icon={<Smartphone className='h-4 w-4 text-primary' />}>
              {employee.mobilePhone}
            </ContactLink>
          )}

          {/* Teams Chat */}
          <ContactLink
            href={`${TEAMS_BASE_URL}${employee.mail}`}
            icon={
              <Image
                width={16}
                height={16}
                src='https://img.icons8.com/color/48/microsoft-teams.png'
                alt='Microsoft Teams'
              />
            }
            external
          >
            Chat starten
          </ContactLink>
        </div>
      </div>
    </div>
  )
}

// ============================================
// EmployeeInfoCard - Presentational Component
// ============================================

/**
 * EmployeeInfoCard - Displays employee info in a card
 *
 * Wrapper around EntityInfoCard with employee-specific content rendering.
 *
 * @example
 * ```tsx
 * <EmployeeInfoCard
 *   id="HW"
 *   type="ADM"
 *   employee={employee}
 *   isLoading={isLoading}
 * />
 * ```
 */
export function EmployeeInfoCard({
  id,
  type,
  employee,
  isLoading = false,
  className
}: EmployeeInfoCardProps): JSX.Element {
  // Title: "ADM / HW" or "IDM / -" for empty
  const title = `${type} / ${id && id !== '00' ? id : '-'}`

  return (
    <EntityInfoCard
      entity={employee}
      title={title}
      isLoading={isLoading}
      className={className}
      headerStyle='filled'
      emptyMessage='Nicht zugewiesen'
      noDataMessage='Keine Daten verfügbar'
      isUnassigned={() => !id || id === '00'}
    >
      {(emp) => <EmployeeInfoContent employee={emp} />}
    </EntityInfoCard>
  )
}
