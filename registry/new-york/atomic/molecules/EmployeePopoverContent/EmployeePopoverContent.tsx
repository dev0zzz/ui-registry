'use client'

import * as React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Mail, Phone, Smartphone } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/atomic/atoms/Button'
import { Avatar, AvatarFallback, AvatarImage, getInitials } from '@/components/atomic/atoms/Avatar'

// Types
import type { UserContactInformationDto } from '@/api/services/employee/users.service'

// ============================================
// Types
// ============================================

export interface EmployeePopoverContentProps {
  /** Employee contact information data */
  info: UserContactInformationDto
  /** Whether user can view employee profiles */
  canViewProfile?: boolean
  /** Hide the "Profil anzeigen" link */
  hideProfileLink?: boolean
  /** Additional class name */
  className?: string
}

// ============================================
// Component
// ============================================

/**
 * EmployeePopoverContent - Displays employee contact information in a popover
 *
 * Extracted from EmployeeInfoChip for reusability. Shows avatar, name, department,
 * contact links (email, phone, mobile, Teams), and optional profile link.
 *
 * @example
 * ```tsx
 * // In a popover
 * <PopoverContent>
 *   <EmployeePopoverContent
 *     info={userContactInfo}
 *     canViewProfile={haveAccess('Employee', canReadPermissions)}
 *   />
 * </PopoverContent>
 *
 * // With InfoChip
 * <InfoChip
 *   label="ADM"
 *   value="MM"
 *   showInfoIcon
 *   popoverContent={<EmployeePopoverContent info={info} />}
 * />
 * ```
 */
function EmployeePopoverContent({
  info,
  canViewProfile = false,
  hideProfileLink = false,
  className
}: EmployeePopoverContentProps): React.JSX.Element {
  const TEAMS_BASE_URL = process.env.NEXT_PUBLIC_TEAMS_URL || 'https://teams.microsoft.com/l/chat/0/0?users='

  return (
    <div className={cn('flex gap-3', className)}>
      {/* Avatar */}
      <Avatar className='h-12 w-12 shrink-0'>
        <AvatarImage src={`/api/userPhotos/${info.id}`} alt={info.fullName} />
        <AvatarFallback className='text-sm'>{getInitials(info.fullName)}</AvatarFallback>
      </Avatar>

      {/* Content */}
      <div className='flex flex-col gap-2 min-w-0'>
        {/* Name & Department */}
        <div className='flex flex-col'>
          <span className='heading-3 truncate'>{info.fullName}</span>
          <span className='text-sm text-muted-foreground truncate'>
            {info.department}
            {info.rs2Ids && ` · ${info.rs2Ids}`}
          </span>
        </div>

        {/* Contact Links */}
        <div className='flex flex-col gap-1'>
          {info.mail && (
            <a
              href={`mailto:${info.mail}`}
              className='inline-flex items-center gap-2 text-sm hover:text-primary transition-colors'
            >
              <Mail className='h-4 w-4 text-primary shrink-0' />
              <span className='truncate'>{info.mail}</span>
            </a>
          )}
          {info.businessPhone && (
            <a
              href={`tel:${info.businessPhone}`}
              className='inline-flex items-center gap-2 text-sm hover:text-primary transition-colors'
            >
              <Phone className='h-4 w-4 text-primary shrink-0' />
              <span>{info.businessPhone}</span>
            </a>
          )}
          {info.mobilePhone && (
            <a
              href={`tel:${info.mobilePhone}`}
              className='inline-flex items-center gap-2 text-sm hover:text-primary transition-colors'
            >
              <Smartphone className='h-4 w-4 text-primary shrink-0' />
              <span>{info.mobilePhone}</span>
            </a>
          )}
          {info.mail && (
            <a
              href={`${TEAMS_BASE_URL}${info.mail}`}
              target='_blank'
              rel='noopener noreferrer'
              className='inline-flex items-center gap-2 text-sm hover:text-primary transition-colors'
            >
              <Image
                width={14}
                height={14}
                src='https://img.icons8.com/color/48/microsoft-teams.png'
                alt='Teams'
                className='shrink-0'
              />
              <span>Chat starten</span>
            </a>
          )}
        </div>

        {/* Profile Link */}
        {canViewProfile && !hideProfileLink && (
          <Button variant='default' size='sm' className='mt-1 w-fit' asChild>
            <Link href={`/employees/${info.id}`} prefetch={false}>Profil anzeigen</Link>
          </Button>
        )}
      </div>
    </div>
  )
}

EmployeePopoverContent.displayName = 'EmployeePopoverContent'

export { EmployeePopoverContent }
