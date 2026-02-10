'use client'

import * as React from 'react'
import { Bell, Building2 } from 'lucide-react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { Button } from '@/components/atomic/atoms/Button'
import { Badge } from '@/components/atomic/atoms/Badge'
import { Spinner } from '@/components/atomic/atoms/Spinner'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/atomic/atoms/Avatar'
import { ScrollArea } from '@/components/atomic/atoms/ScrollArea'
import { Separator } from '@/components/atomic/atoms/Separator'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/atomic/atoms/Drawer'
import { Tooltip } from '@/components/atomic/atoms/Tooltip'

// ============================================
// Variants
// ============================================

const notificationBellVariants = cva('relative', {
  variants: {
    size: {
      sm: '',
      default: '',
      lg: '',
    },
  },
  defaultVariants: {
    size: 'default',
  },
})

// ============================================
// Types
// ============================================

export interface Notification {
  id: string
  title: string
  message: string
  timestamp: Date
  url?: string
  sender?: {
    name: string
    avatarUrl?: string
    initials: string
  }
  isRead?: boolean
}

export interface NotificationGroup {
  label: string
  notifications: Notification[]
  icon?: React.ReactNode
  iconClassName?: string
}

export interface NotificationBellProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'size'>,
    VariantProps<typeof notificationBellVariants> {
  ref?: React.Ref<HTMLDivElement>
  collapsed?: boolean
  unreadCount?: number
  groups?: NotificationGroup[]
  onNotificationClick?: (notification: Notification) => void
  onMarkAllRead?: () => void
  isLoading?: boolean
  /** i18n labels */
  labels?: {
    notifications?: string
    currentNotifications?: string
    noNewNotifications?: string
    noNotifications?: string
    markAllAsRead?: string
    close?: string
    unread?: string
  }
}

// ============================================
// Component
// ============================================

function NotificationBell({
  className,
  size = 'default',
  collapsed = false,
  unreadCount = 0,
  groups = [],
  onNotificationClick,
  onMarkAllRead,
  isLoading = false,
  labels,
  ref,
  ...props
}: NotificationBellProps) {
  const [isOpen, setIsOpen] = React.useState(false)

  const l = {
    notifications: labels?.notifications ?? 'Notifications',
    currentNotifications: labels?.currentNotifications ?? 'Your current notifications',
    noNewNotifications: labels?.noNewNotifications ?? 'No new notifications',
    noNotifications: labels?.noNotifications ?? 'No notifications',
    markAllAsRead: labels?.markAllAsRead ?? 'Mark all as read',
    close: labels?.close ?? 'Close',
    unread: labels?.unread ?? 'unread',
  }

  const hasNotifications = groups.some((g) => g.notifications.length > 0)
  const hasUnread = unreadCount > 0

  const handleNotificationClick = (notification: Notification) => {
    onNotificationClick?.(notification)
    if (notification.url) {
      setIsOpen(false)
    }
  }

  const bellButton = (
    <Button
      variant="ghost"
      size="icon"
      className="relative"
      aria-label={`${l.notifications}${hasUnread ? ` (${unreadCount} ${l.unread})` : ''}`}
    >
      <Bell className="h-5 w-5" />
      {hasUnread && (
        <Badge
          variant="destructive"
          size="sm"
          className="absolute -top-1 -right-1 h-5 min-w-5 flex items-center justify-center p-0 text-xs"
        >
          {unreadCount > 99 ? '99+' : unreadCount}
        </Badge>
      )}
    </Button>
  )

  const triggerButton = collapsed ? (
    <Tooltip content={`${l.notifications}${hasUnread ? ` (${unreadCount})` : ''}`} side="right">
      <DrawerTrigger asChild>{bellButton}</DrawerTrigger>
    </Tooltip>
  ) : (
    <DrawerTrigger asChild>{bellButton}</DrawerTrigger>
  )

  return (
    <div ref={ref} className={cn(notificationBellVariants({ size, className }))} {...props}>
      <Drawer open={isOpen} onOpenChange={setIsOpen}>
        {triggerButton}

        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              {l.notifications}
              {hasUnread && (
                <Badge variant="destructive" size="sm">
                  {unreadCount}
                </Badge>
              )}
            </DrawerTitle>
            <DrawerDescription>
              {hasNotifications ? l.currentNotifications : l.noNewNotifications}
            </DrawerDescription>
          </DrawerHeader>

          <ScrollArea className="h-[60vh] px-4">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Spinner size="lg" />
              </div>
            ) : !hasNotifications ? (
              <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                <Bell className="h-12 w-12 mb-4 opacity-50" />
                <p>{l.noNotifications}</p>
              </div>
            ) : (
              <div className="space-y-6">
                {groups.map((group) => {
                  if (group.notifications.length === 0) return null

                  return (
                    <div key={group.label}>
                      <div className="sticky top-0 bg-background py-2 z-10">
                        <h3 className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
                          {group.icon}
                          {group.label}
                          <Badge variant="secondary" size="sm">
                            {group.notifications.length}
                          </Badge>
                        </h3>
                        <Separator className="mt-2" />
                      </div>

                      <div className="space-y-2 mt-2">
                        {group.notifications.map((notification) => (
                          <Button
                            key={notification.id}
                            variant="ghost"
                            onClick={() => handleNotificationClick(notification)}
                            className={cn(
                              'w-full h-auto flex items-start gap-3 p-3 rounded-lg text-left justify-start',
                              notification.url && 'cursor-pointer',
                              !notification.isRead && 'bg-accent/50'
                            )}
                          >
                            <Avatar className="h-8 w-8 flex-shrink-0">
                              <AvatarImage
                                src={notification.sender?.avatarUrl}
                                alt={notification.sender?.name}
                              />
                              <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                                {notification.sender?.initials || 'N'}
                              </AvatarFallback>
                            </Avatar>

                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">
                                {notification.title}
                              </p>
                              <p className="text-xs text-muted-foreground line-clamp-2">
                                {notification.message}
                              </p>
                            </div>

                            {!notification.isRead && (
                              <div className="h-2 w-2 rounded-full bg-primary flex-shrink-0 mt-1" />
                            )}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </ScrollArea>

          <DrawerFooter className="flex-row justify-between">
            {onMarkAllRead && hasUnread && (
              <Button variant="ghost" size="sm" onClick={onMarkAllRead}>
                {l.markAllAsRead}
              </Button>
            )}
            <DrawerClose asChild>
              <Button variant="outline">{l.close}</Button>
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  )
}

NotificationBell.displayName = 'NotificationBell'

export { NotificationBell, notificationBellVariants }
