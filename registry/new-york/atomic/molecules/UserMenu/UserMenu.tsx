'use client'

import { useEffect, useState, type JSX } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Bell, Database, Eye, EyeOff, LogOut, Moon, Settings, Sun, User, UserCheck, Users } from 'lucide-react'
import Link from 'next/link'
import { useTheme } from 'next-themes'
import { cn } from '@/lib/utils'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/atomic/atoms/DropdownMenu'
import { UserInfo, type User as UserType } from '@/components/atomic/molecules/UserInfo'
import { Button } from '@/components/atomic/atoms/Button'

const userMenuVariants = cva('', {
  variants: {
    size: {
      sm: '',
      default: '',
      lg: ''
    }
  },
  defaultVariants: {
    size: 'default'
  }
})

export interface UserMenuProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'size'>,
    VariantProps<typeof userMenuVariants> {
  ref?: React.Ref<HTMLDivElement>
  user: UserType
  collapsed?: boolean
  notificationCount?: number
  isAlternateIdentity?: boolean
  showUserSwitch?: boolean
  /** Whether the menu is displayed on mobile (shows additional actions) */
  isMobile?: boolean
  /** Whether restricted mode (Kundenmodus) is enabled */
  isRestrictedModeEnabled?: boolean
  /** Whether "show all data" mode is enabled */
  isShowAllDataEnabled?: boolean
  /** RS2 Kürzel of the current user */
  userIdentity?: string
  onLogout?: () => void
  onNotificationsClick?: () => void
  onUserSwitchClick?: () => void
  /** Callback to clear alternate identity and return to original user */
  onClearAlternateIdentity?: () => void
  onProfileClick?: () => void
  onSettingsClick?: () => void
  /** Callback when restricted mode is toggled (mobile only) */
  onRestrictedModeToggle?: () => void
  /** Callback when "show all data" is toggled (mobile only) */
  onShowAllDataToggle?: () => void
  side?: 'top' | 'right' | 'bottom' | 'left'
  align?: 'start' | 'center' | 'end'
}

function UserMenu({
  className,
  size = 'default',
  user,
  collapsed = false,
  notificationCount = 0,
  isAlternateIdentity = false,
  showUserSwitch = false,
  isMobile = false,
  isRestrictedModeEnabled = false,
  isShowAllDataEnabled = false,
  userIdentity,
  onLogout,
  onNotificationsClick,
  onUserSwitchClick,
  onClearAlternateIdentity,
  onProfileClick,
  onSettingsClick,
  onRestrictedModeToggle,
  onShowAllDataToggle,
  side = 'top',
  align = 'end',
  ref,
  ...props
}: UserMenuProps): JSX.Element {
  const { setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tracking client-side mount state for SSR hydration safety
    setMounted(true)
  }, [])

  const isDark = mounted && resolvedTheme === 'dark'

  function toggleTheme(): void {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
  }

  return (
    <div
      ref={ref}
      className={cn(userMenuVariants({ size, className }), !collapsed && 'w-full overflow-hidden')}
      {...props}
    >
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant='ghost'
            className={cn(
              'flex items-center rounded-lg h-auto',
              collapsed ? 'p-0 justify-center w-full' : 'p-2 w-full'
            )}
          >
            <UserInfo
              user={user}
              collapsed={collapsed}
              notificationCount={notificationCount}
              isAlternateIdentity={isAlternateIdentity}
            />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent side={side} align={align} className='w-56'>
          {/* User Info Header */}
          <DropdownMenuLabel className='font-normal'>
            <div className='flex flex-col space-y-1'>
              <p className='text-sm font-medium leading-none'>{user.name}</p>
              {user.email && <p className='text-xs leading-none text-muted-foreground'>{user.email}</p>}
            </div>
          </DropdownMenuLabel>

          <DropdownMenuSeparator />

          {(onProfileClick || onNotificationsClick || onSettingsClick) && (
            <>
              <DropdownMenuGroup>
                {onProfileClick && (
                  <DropdownMenuItem onClick={onProfileClick}>
                    <User className='mr-2 h-4 w-4' />
                    <span>Profil</span>
                  </DropdownMenuItem>
                )}

                {onNotificationsClick && (
                  <DropdownMenuItem onClick={onNotificationsClick}>
                    <Bell className='mr-2 h-4 w-4' />
                    <span>Benachrichtigungen</span>
                    {notificationCount > 0 && (
                      <span className='ml-auto text-xs bg-destructive text-destructive-foreground rounded-full px-2 py-1'>
                        {notificationCount > 99 ? '99+' : notificationCount}
                      </span>
                    )}
                  </DropdownMenuItem>
                )}

                {onSettingsClick && (
                  <DropdownMenuItem onClick={onSettingsClick}>
                    <Settings className='mr-2 h-4 w-4' />
                    <span>Einstellungen</span>
                  </DropdownMenuItem>
                )}
              </DropdownMenuGroup>

              <DropdownMenuSeparator />
            </>
          )}
          <DropdownMenuGroup>
            <DropdownMenuItem asChild>
              <Link href='/team' prefetch={false}>
                <Users className='mr-2 h-4 w-4' />
                <span>Mein Team</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href='/workgroups' prefetch={false}>
                <UserCheck className='mr-2 h-4 w-4' />
                <span>Meine Gruppen</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href='/reports' prefetch={false}>
                <Database className='mr-2 h-4 w-4' />
                <span>Reports</span>
              </Link>
            </DropdownMenuItem>
          </DropdownMenuGroup>

          {/* Mobile-only: Restricted Mode + Theme Toggle (NotificationBell is shown separately) */}
          {isMobile && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                {onShowAllDataToggle && (
                  <DropdownMenuItem onClick={onShowAllDataToggle}>
                    {isShowAllDataEnabled ? <Users className='mr-2 h-4 w-4' /> : <User className='mr-2 h-4 w-4' />}
                    <span>{isShowAllDataEnabled ? `Nur ${userIdentity || 'meine'} Daten` : 'Alle Daten anzeigen'}</span>
                  </DropdownMenuItem>
                )}
                {onRestrictedModeToggle && (
                  <DropdownMenuItem onClick={onRestrictedModeToggle}>
                    {isRestrictedModeEnabled ? <EyeOff className='mr-2 h-4 w-4' /> : <Eye className='mr-2 h-4 w-4' />}
                    <span>{isRestrictedModeEnabled ? 'Kundenmodus aus' : 'Kundenmodus an'}</span>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={toggleTheme}>
                  {isDark ? <Sun className='mr-2 h-4 w-4' /> : <Moon className='mr-2 h-4 w-4' />}
                  <span>{isDark ? 'Helles Design' : 'Dunkles Design'}</span>
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </>
          )}

          {(showUserSwitch && onUserSwitchClick) || onLogout ? (
            <>
              <DropdownMenuSeparator />
              {showUserSwitch && isAlternateIdentity && onClearAlternateIdentity && (
                <DropdownMenuItem onClick={onClearAlternateIdentity}>
                  <User className='mr-2 h-4 w-4' />
                  <span>Zurück zu mir</span>
                </DropdownMenuItem>
              )}
              {showUserSwitch && onUserSwitchClick && (
                <DropdownMenuItem onClick={onUserSwitchClick}>
                  <Users className='mr-2 h-4 w-4' />
                  <span>User wechseln</span>
                </DropdownMenuItem>
              )}
              {onLogout && (
                <DropdownMenuItem onClick={onLogout} className='text-destructive focus:text-destructive'>
                  <LogOut className='mr-2 h-4 w-4' />
                  <span>Abmelden</span>
                </DropdownMenuItem>
              )}
            </>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

UserMenu.displayName = 'UserMenu'

export { UserMenu, userMenuVariants }
