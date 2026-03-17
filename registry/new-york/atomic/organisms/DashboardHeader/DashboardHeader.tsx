'use client'

import { useMemo, type JSX } from 'react'
import { format } from 'date-fns'
import { de } from 'date-fns/locale'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { SidebarTrigger } from '@/components/atomic/organisms/Sidebar'
import { Separator } from '@/components/atomic/atoms/Separator'
import {
  NotificationBell,
  type NotificationGroup,
  type Notification
} from '@/components/atomic/molecules/NotificationBell'
import { NavigationControls } from '@/components/atomic/molecules/NavigationControls'

const dashboardHeaderVariants = cva('flex items-center justify-between gap-4 bg-background px-4 shrink-0', {
  variants: {
    size: {
      default: 'h-14',
      compact: 'h-12'
    }
  },
  defaultVariants: {
    size: 'default'
  }
})

export interface DashboardHeaderProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'size'>,
    VariantProps<typeof dashboardHeaderVariants> {
  /** Ref to the wrapper element (React 19: ref as prop) */
  ref?: React.Ref<HTMLDivElement>

  // === User Info ===
  /** User's display name */
  userName: string
  /** User's short ID (e.g., RS2 Kürzel) - shown in parentheses */
  userId?: string
  /** User's department */
  department?: string
  /** Date to display (defaults to today) */
  date?: Date

  // === Notifications ===
  /** Grouped notifications for the drawer */
  notificationGroups?: NotificationGroup[]
  /** New customer notifications (displayed as separate group with Building2 icon) */
  newCustomerNotifications?: Notification[]
  /** Number of unread notifications */
  unreadNotificationCount?: number
  /** Callback when notification is clicked */
  onNotificationClick?: (notification: Notification) => void
  /** Callback when "Mark all read" is clicked */
  onMarkAllRead?: () => void

  // === Navigation ===
  /** Callback when back button is clicked */
  onBack?: () => void
  /** Callback when forward button is clicked */
  onForward?: () => void
  /** Callback when refresh button is clicked */
  onRefresh?: () => void
  /** Whether back navigation is available */
  canGoBack?: boolean
  /** Whether forward navigation is available */
  canGoForward?: boolean
  /** Shows loading spinner on refresh button */
  isRefreshing?: boolean
  /** Hide navigation controls */
  hideNavigation?: boolean

  // === Actions ===
  /** Additional action buttons (Release Notes, PWA Install, etc.) */
  actions?: React.ReactNode

  // === Layout ===
  /** Hide the sidebar trigger */
  hideSidebarTrigger?: boolean
}

function DashboardHeader({
  ref,
  className,
  size,
  // User Info
  userName,
  userId,
  department,
  date = new Date(),
  // Notifications
  notificationGroups,
  newCustomerNotifications,
  unreadNotificationCount = 0,
  onNotificationClick,
  onMarkAllRead,
  // Navigation
  onBack,
  onForward,
  onRefresh,
  canGoBack = true,
  canGoForward = false,
  isRefreshing = false,
  hideNavigation = false,
  // Actions
  actions,
  // Layout
  hideSidebarTrigger = false,
  ...props
}: DashboardHeaderProps): JSX.Element {
  const formattedDate = useMemo(() => format(date, 'EEEE, d. MMMM yyyy', { locale: de }), [date])

  return (
    <header ref={ref} className={cn(dashboardHeaderVariants({ size, className }))} {...props}>
      {/* Left Section: Sidebar Trigger + Navigation + User Info */}
      <div className='flex items-center gap-2 min-w-0'>
        {!hideSidebarTrigger && <SidebarTrigger className='-ml-1' />}

        {!hideNavigation && (
          <NavigationControls
            size={size === 'compact' ? 'sm' : 'default'}
            onBack={onBack}
            onForward={onForward}
            onRefresh={onRefresh}
            canGoBack={canGoBack}
            canGoForward={canGoForward}
            isRefreshing={isRefreshing}
            hideRefresh={!onRefresh}
          />
        )}

        <Separator orientation='vertical' className='h-6 mx-1' />

        <div className='flex flex-col gap-1 min-w-0'>
          {/* User Name + ID */}
          <div className='text-sm font-medium truncate'>
            {userName}
            {userId && <span className='text-muted-foreground font-normal'> ({userId})</span>}
          </div>

          {/* Date + Department */}
          <div className='flex items-center gap-2 text-xs text-muted-foreground'>
            <span>{formattedDate}</span>
            {department && (
              <>
                <span>•</span>
                <span className='truncate'>{department}</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Right Section: Notifications + Actions */}
      <div className='flex items-center gap-2 shrink-0'>
        <NotificationBell
          groups={notificationGroups}
          newCustomerNotifications={newCustomerNotifications}
          unreadCount={unreadNotificationCount}
          onNotificationClick={onNotificationClick}
          onMarkAllRead={onMarkAllRead}
        />

        {actions && <div className='flex items-center gap-2'>{actions}</div>}
      </div>
    </header>
  )
}

DashboardHeader.displayName = 'DashboardHeader'

export { DashboardHeader, dashboardHeaderVariants }
