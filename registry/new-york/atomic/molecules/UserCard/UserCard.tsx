'use client'

import { cva, type VariantProps } from 'class-variance-authority'
import { Phone } from 'lucide-react'

import { Card, CardContent } from '@/components/atomic/atoms/Card'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/atomic/atoms/Avatar'
import { cn } from '@/lib/utils'
import type { SpiralUserDto } from '@/api/dtos/spiralUserDto'

// ============================================
// Variants
// ============================================

const userCardVariants = cva('overflow-hidden transition-shadow hover:shadow-md', {
  variants: {
    size: {
      sm: 'p-3',
      md: 'p-4',
      lg: 'p-6'
    }
  },
  defaultVariants: {
    size: 'md'
  }
})

const avatarSizeVariants = cva('', {
  variants: {
    size: {
      sm: 'h-10 w-10',
      md: 'h-12 w-12',
      lg: 'h-16 w-16'
    }
  },
  defaultVariants: {
    size: 'md'
  }
})

// ============================================
// Types
// ============================================

export interface UserCardProps extends VariantProps<typeof userCardVariants> {
  /** User data from SpiralUserDto */
  user: SpiralUserDto
  /** Optional CSS classes */
  className?: string
  /** Optional ref */
  ref?: React.Ref<HTMLDivElement>
}

// ============================================
// Helper Functions
// ============================================

/**
 * Get initials from display name
 */
function getInitials(displayName: string): string {
  const parts = displayName.split(' ')
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
  }
  return displayName.slice(0, 2).toUpperCase()
}

/**
 * Format phone number for display
 */
function formatPhone(phone?: string): string | null {
  if (!phone) return null
  return phone
}

// ============================================
// Component
// ============================================

/**
 * UserCard - Displays user information in a card format
 *
 * Used for displaying team members, contacts, or any user profile.
 * Supports three sizes: sm, md, lg
 */
export function UserCard({ user, size = 'md', className, ref }: UserCardProps) {
  const phone = formatPhone(user.tel) || formatPhone(user.mobil)

  return (
    <Card ref={ref} className={cn(userCardVariants({ size }), className)}>
      <CardContent className={cn('flex items-center gap-4', size === 'sm' ? 'p-0' : 'p-0')}>
        {/* Avatar */}
        <Avatar className={avatarSizeVariants({ size })}>
          {user.imgUrl && <AvatarImage src={user.imgUrl} alt={user.displayName} />}
          <AvatarFallback className='bg-primary/10 text-primary font-medium'>
            {getInitials(user.displayName)}
          </AvatarFallback>
        </Avatar>

        {/* User Info */}
        <div className='flex flex-col min-w-0 flex-1'>
          {/* Name */}
          <span className={cn('text-foreground truncate', size === 'lg' ? 'heading-2' : 'heading-3')}>
            {user.displayName}
          </span>

          {/* User Code / Department */}
          {(user.userCd || user.department) && (
            <span className='text-sm text-muted-foreground truncate'>
              {user.userCd && <span className='font-medium'>{user.userCd}</span>}
              {user.userCd && user.department && ' · '}
              {user.department}
            </span>
          )}

          {/* Email (Principal Name) */}
          {size !== 'sm' && user.userPrincipalName && (
            <a href={`mailto:${user.userPrincipalName}`} className='text-sm text-primary hover:underline truncate'>
              {user.userPrincipalName}
            </a>
          )}

          {/* Phone */}
          {size !== 'sm' && phone && (
            <a
              href={`tel:${phone}`}
              className='text-sm text-muted-foreground hover:text-primary flex items-center gap-1'
            >
              <Phone className='h-3 w-3' />
              {phone}
            </a>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

// Export variants for external use
export { userCardVariants }
