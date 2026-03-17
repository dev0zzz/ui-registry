/**
 * AppSidebar Organism
 *
 * Main application sidebar using shadcn Sidebar components.
 * Combines all sidebar molecules into a cohesive navigation experience.
 *
 * Features:
 * - Collapsible (icon mode on desktop)
 * - Mobile sheet overlay
 * - Keyboard shortcut (⌘B / Ctrl+B)
 * - Cookie-based state persistence
 * - Permission-based navigation
 *
 * @example
 * ```tsx
 * // In layout.tsx
 * <SidebarProvider>
 *   <AppSidebar navigation={navigation} />
 *   <SidebarInset>
 *     <main>{children}</main>
 *   </SidebarInset>
 * </SidebarProvider>
 * ```
 */

'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarSeparator,
  useSidebar
} from '@/components/atomic/organisms/Sidebar'
import { ScrollArea } from '@/components/atomic/atoms/ScrollArea'

// Molecules
import { SidebarLogo } from '@/components/atomic/molecules/SidebarLogo'
import { ThemeToggle } from '@/components/atomic/molecules/ThemeToggle'
import { RestrictedModeToggle } from '@/components/atomic/molecules/RestrictedModeToggle'
import { ShowAllDataToggle } from '@/components/atomic/molecules/ShowAllDataToggle'
import { UserMenu, type User as UserMenuUser } from '@/components/atomic/molecules/UserMenu'
import { HealthCheck, type HealthCheckProps } from '@/components/atomic/organisms/HealthCheck'
import {
  NotificationBell,
  type NotificationGroup,
  type Notification
} from '@/components/atomic/molecules/NotificationBell'

// Sub-components
import { ZoomControls } from '@/components/atomic/molecules/ZoomControls'
import { SidebarSearch } from './SidebarSearch'
import { SidebarNavigation } from './SidebarNavigation'

// Types
import type { NavigationItem } from '@/config/routes'
import type { SearchResult } from '@/components/atomic/organisms/UnifiedSearch/config/types'

// ============================================
// Variants
// ============================================

const appSidebarVariants = cva('', {
  variants: {
    appVariant: {
      default: '',
      minimal: ''
    }
  },
  defaultVariants: {
    appVariant: 'default'
  }
})

// ============================================
// Types
// ============================================

export interface AppSidebarProps
  extends Omit<React.ComponentProps<typeof Sidebar>, 'ref'>,
    VariantProps<typeof appSidebarVariants> {
  /** Ref to the sidebar element */
  ref?: React.Ref<HTMLDivElement>
  /** Navigation items from routes.tsx */
  navigation: NavigationItem[]
  /** Current user data */
  user?: UserMenuUser
  /** Function to check resource access */
  checkAccess?: (resource: string) => boolean
  /** Environment badge (DEV/STAGING) */
  environment?: 'PRODUCTION' | 'STAGING' | 'DEV' | null
  /** Whether to show health check */
  showHealthCheck?: boolean
  /** Health check data (for presentational mode) */
  healthData?: HealthCheckProps['healthData']
  /** Health check loading state */
  healthLoading?: boolean
  /** Health check error */
  healthError?: Error | null
  /** Whether to show user switch option */
  showUserSwitch?: boolean
  /** Whether restricted mode is enabled */
  isRestrictedModeEnabled?: boolean
  /** Callback when restricted mode is toggled */
  onRestrictedModeToggle?: () => void
  /** Whether "show all data" mode is enabled */
  isShowAllDataEnabled?: boolean
  /** Callback when "show all data" is toggled */
  onShowAllDataToggle?: () => void
  /** RS2 Kürzel of the current user (shown in toggle tooltip) */
  userIdentity?: string
  /** Notification groups */
  notificationGroups?: NotificationGroup[]
  /** New customer notifications (displayed as separate group with Building2 icon) */
  newCustomerNotifications?: Notification[]
  /** Unread notification count */
  unreadNotificationCount?: number
  /** Callbacks */
  onLogout?: () => void
  onNotificationClick?: (notification: unknown) => void
  onMarkAllRead?: () => void
  onUserSwitchClick?: () => void
  /** Callback to clear alternate identity and return to original user */
  onClearAlternateIdentity?: () => void
  /** Search: Callback when an entity is selected (required - parent handles navigation) */
  onSearchSelect: (result: SearchResult) => void
}

// ============================================
// Component
// ============================================

function AppSidebar({
  ref,
  className,
  appVariant = 'default',
  variant = 'inset',
  navigation,
  user,
  checkAccess,
  environment,
  showHealthCheck = true,
  healthData,
  healthLoading = false,
  healthError = null,
  showUserSwitch = false,
  isRestrictedModeEnabled = false,
  onRestrictedModeToggle,
  isShowAllDataEnabled = false,
  onShowAllDataToggle,
  userIdentity,
  notificationGroups = [],
  newCustomerNotifications = [],
  unreadNotificationCount = 0,
  onLogout,
  onNotificationClick,
  onMarkAllRead,
  onUserSwitchClick,
  onClearAlternateIdentity,
  onSearchSelect,
  ...props
}: AppSidebarProps) {
  const { state, isMobile } = useSidebar()
  // On mobile, always show expanded view (full names, etc.) even if desktop state is collapsed
  const isCollapsed = !isMobile && state === 'collapsed'

  return (
    <Sidebar
      ref={ref}
      collapsible='icon'
      variant={variant}
      className={cn(appSidebarVariants({ appVariant, className }))}
      {...props}
    >
      {/* Header: Logo */}
      <SidebarHeader className={cn('p-3', isCollapsed && 'flex justify-center')}>
        <SidebarLogo collapsed={isCollapsed} environment={environment} />
      </SidebarHeader>

      {/* Content: Search + Navigation */}
      <SidebarContent className='gap-0'>
        {/* Search */}
        <div className={cn('pt-3 pb-2', isCollapsed ? 'flex justify-center' : 'px-3')}>
          <SidebarSearch onSelect={onSearchSelect} />
        </div>

        <SidebarSeparator className='mx-3' />

        {/* Navigation */}
        <ScrollArea className='flex-1 pt-2'>
          <SidebarNavigation items={navigation} checkAccess={checkAccess} />
        </ScrollArea>
      </SidebarContent>

      {/* Footer: Actions + User */}
      <SidebarFooter className='gap-0 p-0'>
        <SidebarSeparator className='mx-3' />

        {/* Action Buttons Row - Hidden on mobile, actions move to UserMenu */}
        {!isMobile && (
          <>
            <div
              className={cn(
                'flex items-center gap-1 py-2',
                isCollapsed ? 'flex-col justify-center' : 'flex-row justify-between px-3'
              )}
            >
              {/* Left: Health + Notifications */}
              <div className={cn('flex items-center gap-1', isCollapsed && 'flex-col')}>
                {showHealthCheck && (
                  <HealthCheck
                    collapsed={isCollapsed}
                    healthData={healthData}
                    isLoading={healthLoading}
                    error={healthError}
                  />
                )}
                <NotificationBell
                  collapsed={isCollapsed}
                  unreadCount={unreadNotificationCount}
                  groups={notificationGroups}
                  newCustomerNotifications={newCustomerNotifications}
                  onNotificationClick={onNotificationClick}
                  onMarkAllRead={onMarkAllRead}
                />
              </div>

              {/* Right: Show All Data + Restricted Mode + Theme Toggle */}
              <div className={cn('flex items-center gap-1', isCollapsed && 'flex-col')}>
                {onShowAllDataToggle && (
                  <ShowAllDataToggle
                    isEnabled={isShowAllDataEnabled}
                    onToggle={onShowAllDataToggle}
                    userIdentity={userIdentity}
                    collapsed={isCollapsed}
                  />
                )}
                {onRestrictedModeToggle && (
                  <RestrictedModeToggle
                    isEnabled={isRestrictedModeEnabled}
                    onToggle={onRestrictedModeToggle}
                    collapsed={isCollapsed}
                  />
                )}
                <ThemeToggle collapsed={isCollapsed} />
              </div>
            </div>

            {/* Zoom Controls Row */}
            <div className={cn('flex items-center py-1', isCollapsed ? 'justify-center' : 'justify-center px-3')}>
              <ZoomControls collapsed={isCollapsed} />
            </div>

            <SidebarSeparator className='mx-3' />
          </>
        )}

        {/* User Menu */}
        {user && (
          <div className={cn('pt-2 pb-3 overflow-hidden', isCollapsed ? 'flex justify-center' : 'px-3')}>
            <div
              className={cn(
                'flex items-center',
                isMobile ? 'justify-between gap-2' : 'w-full',
                isCollapsed && !isMobile && 'justify-center'
              )}
            >
              <UserMenu
                user={user}
                collapsed={isCollapsed}
                showUserSwitch={showUserSwitch}
                isAlternateIdentity={!!onClearAlternateIdentity}
                isMobile={isMobile}
                notificationCount={unreadNotificationCount}
                isRestrictedModeEnabled={isRestrictedModeEnabled}
                isShowAllDataEnabled={isShowAllDataEnabled}
                userIdentity={userIdentity}
                onLogout={onLogout}
                onUserSwitchClick={onUserSwitchClick}
                onClearAlternateIdentity={onClearAlternateIdentity}
                onRestrictedModeToggle={onRestrictedModeToggle}
                onShowAllDataToggle={onShowAllDataToggle}
              />
              {/* Mobile: Show NotificationBell next to user */}
              {isMobile && (
                <NotificationBell
                  collapsed={false}
                  unreadCount={unreadNotificationCount}
                  groups={notificationGroups}
                  newCustomerNotifications={newCustomerNotifications}
                  onNotificationClick={onNotificationClick}
                  onMarkAllRead={onMarkAllRead}
                />
              )}
            </div>
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  )
}

AppSidebar.displayName = 'AppSidebar'

export { AppSidebar, appSidebarVariants }
