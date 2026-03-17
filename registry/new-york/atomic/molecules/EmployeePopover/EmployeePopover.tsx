'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Info, Mail, Phone, Smartphone } from 'lucide-react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { Button } from '@/components/atomic/atoms/Button'
import { Spinner } from '@/components/atomic/atoms/Spinner'
import { Avatar, AvatarFallback, AvatarImage, getInitials } from '@/components/atomic/atoms/Avatar'
import { PopoverRoot, PopoverContent, PopoverTrigger } from '@/components/atomic/atoms/Popover'

// Types
import type { UserContactInformationDto } from '@/api/services/employee/users.service'

// ============================================
// Variants
// ============================================

const triggerVariants = cva('inline-flex items-center gap-1 cursor-pointer transition-colors', {
  variants: {
    variant: {
      default: 'text-foreground hover:text-primary',
      primary: 'text-primary hover:text-primary/80',
      muted: 'text-muted-foreground hover:text-foreground'
    },
    size: {
      sm: 'text-xs',
      default: 'text-sm',
      lg: 'text-base'
    }
  },
  defaultVariants: {
    variant: 'default',
    size: 'default'
  }
})

// ============================================
// Types
// ============================================

export interface EmployeePopoverProps extends VariantProps<typeof triggerVariants> {
  /** RS2 ID of the employee (used as fallback display text) */
  id: string
  /** Employee contact information data */
  info?: UserContactInformationDto | null
  /** Whether data is loading */
  isLoading?: boolean
  /** Error that occurred during data fetching */
  error?: Error | null
  /** Whether user can view employee profiles */
  canViewProfile?: boolean
  /** Display text (defaults to ID if not provided) */
  displayText?: string
  /** Show info icon after text */
  showInfoIcon?: boolean
  /** Hide the "Profil anzeigen" link */
  hideProfileLink?: boolean
  /** Additional className for trigger */
  className?: string
}

// ============================================
// Component
// ============================================

/**
 * EmployeePopover - Presentational employee info popover
 *
 * A trigger that shows employee contact information in a popover.
 * This is a presentational component - data should be passed via props.
 *
 * @example
 * ```tsx
 * // With data (usually from parent that fetches)
 * <EmployeePopover
 *   id="MM"
 *   info={employeeData}
 *   isLoading={isLoading}
 *   canViewProfile={true}
 * />
 *
 * // For connected version with data fetching, use EmployeePopoverWithData
 * import { EmployeePopoverWithData } from '@/components/atomic/organisms/EmployeePopoverWithData'
 * <EmployeePopoverWithData id="MM" />
 * ```
 */
function EmployeePopover({
  id,
  info,
  isLoading = false,
  error,
  canViewProfile = false,
  displayText,
  showInfoIcon = true,
  hideProfileLink = false,
  variant,
  size,
  className
}: EmployeePopoverProps) {
  const TEAMS_BASE_URL = process.env.NEXT_PUBLIC_TEAMS_URL || 'https://teams.microsoft.com/l/chat/0/0?users='

  // Clean up display text (replace long text patterns)
  const cleanDisplayText = (displayText ?? id).replace(/siehe Kundennummer/gi, 'siehe KNR')

  return (
    <PopoverRoot>
      <PopoverTrigger asChild>
        <Button variant='ghost' className={cn(triggerVariants({ variant, size }), 'h-auto p-0', className)}>
          <span className='font-medium'>{cleanDisplayText}</span>
          {showInfoIcon && <Info className='h-3 w-3 text-primary' />}
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-auto min-w-[280px] p-4' align='start'>
        {isLoading && (
          <div className='flex items-center justify-center py-4'>
            <Spinner size='sm' />
          </div>
        )}

        {error && <div className='text-sm text-destructive'>Fehler beim Laden der Kontaktinformationen</div>}

        {!isLoading && !error && !info && <div className='text-sm text-muted-foreground'>Niemandem zugewiesen</div>}

        {info && (
          <div className='flex gap-3'>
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
        )}
      </PopoverContent>
    </PopoverRoot>
  )
}

EmployeePopover.displayName = 'EmployeePopover'

// ============================================
// Exports
// ============================================

export { EmployeePopover, triggerVariants }
