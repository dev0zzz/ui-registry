'use client'

import type { JSX } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/atomic/atoms/Avatar'
import { Badge } from '@/components/atomic/atoms/Badge'

const userInfoVariants = cva('flex items-center transition-all duration-200', {
  variants: {
    size: {
      sm: 'gap-2',
      default: 'gap-3',
      lg: 'gap-4'
    }
  },
  defaultVariants: {
    size: 'default'
  }
})

export interface User {
  id: string
  name: string
  email?: string
  avatarUrl?: string
  initials: string
}

export interface UserInfoProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'size'>,
    VariantProps<typeof userInfoVariants> {
  ref?: React.Ref<HTMLDivElement>
  user: User
  collapsed?: boolean
  notificationCount?: number
  isAlternateIdentity?: boolean
  avatarSize?: 'sm' | 'default' | 'lg'
  showEmail?: boolean
  truncate?: boolean
}

const avatarSizeMap = {
  sm: 'h-8 w-8',
  default: 'h-10 w-10',
  lg: 'h-12 w-12'
} as const

function UserInfo({
  className,
  size = 'default',
  user,
  collapsed = false,
  notificationCount = 0,
  isAlternateIdentity = false,
  avatarSize = 'default',
  showEmail = true,
  truncate = true,
  ref,
  ...props
}: UserInfoProps): JSX.Element {
  const avatarSizeClass = collapsed ? 'h-7 w-7' : avatarSizeMap[avatarSize]
  const hasNotifications = notificationCount > 0

  const avatarContent = (
    <div className='relative'>
      <Avatar
        className={cn(
          avatarSizeClass,
          'ring-2 ring-background',
          isAlternateIdentity && 'ring-warning ring-offset-2 ring-offset-warning'
        )}
      >
        <AvatarImage src={user.avatarUrl} alt={user.name} />
        <AvatarFallback className='bg-primary text-primary-foreground font-semibold uppercase'>
          {user.initials}
        </AvatarFallback>
      </Avatar>

      {/* Notification Badge */}
      {hasNotifications && (
        <Badge
          variant='destructive'
          size='sm'
          className='absolute -top-1 -right-1 h-5 min-w-5 flex items-center justify-center p-0 text-xs'
        >
          {notificationCount > 99 ? '99+' : notificationCount}
        </Badge>
      )}
    </div>
  )

  if (collapsed) {
    return (
      <div ref={ref} className={cn('flex items-center justify-center', className)} {...props}>
        {avatarContent}
      </div>
    )
  }

  return (
    <div ref={ref} className={cn(userInfoVariants({ size, className }), 'w-full min-w-0')} {...props}>
      {avatarContent}

      <div className={cn('flex-1 flex flex-col min-w-0 text-left', truncate && 'overflow-hidden')}>
        <span className={cn('text-sm font-medium text-foreground', truncate && 'truncate')}>{user.name}</span>
        {showEmail && user.email && (
          <span className={cn('text-xs text-muted-foreground', truncate && 'truncate')}>{user.email}</span>
        )}
      </div>
    </div>
  )
}

UserInfo.displayName = 'UserInfo'

export { UserInfo, userInfoVariants }
