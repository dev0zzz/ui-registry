'use client'

import { useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import * as signalR from '@microsoft/signalr'
import { toast } from 'sonner'
import { NotificationDto, notificationsService } from '@/api/services/notifications.service'
import { useAuthContext } from '@/contexts/AuthContext'
import type { NewCustomerItem } from '@/components/atomic/organisms/NewCustomersCard'
import type { Notification } from '@/components/atomic/molecules/NotificationBell'

// ============================================
// Types
// ============================================

export interface UseNotificationsResult {
  /** Notifications from today */
  todays: NotificationDto[] | undefined
  /** Notifications from the last 7 days (excluding today) */
  last7days: NotificationDto[] | undefined
  /** Notifications from the last 30 days (excluding last 7 days) */
  last30days: NotificationDto[] | undefined
  /** All notifications */
  allNotifications: NotificationDto[] | undefined
  /** Count of unread notifications */
  unreadCount: number
  /** Loading state */
  isLoading: boolean
  /** Mark a single notification as read */
  markAsRead: (id: string) => void
  /** Mark all notifications as read */
  markAllAsRead: () => void
  /** Delete a single notification */
  deleteNotification: (id: string) => void
  /** Delete all notifications */
  deleteAllNotifications: () => void
  /** Whether a mark as read operation is in progress */
  isMarkingAsRead: boolean
  /** Whether a delete operation is in progress */
  isDeleting: boolean
}

// ============================================
// Date Constants
// ============================================

const today = new Date()
const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate())
const startOf7DaysAgo = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 7)
const startOf30DaysAgo = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 30)
const endOfToday = new Date(startOfToday.getTime() + 24 * 60 * 60 * 1000)

// ============================================
// Helpers
// ============================================

/**
 * Maps new customers to Notification format for display in NotificationBell
 *
 * @param customers - Array of new customer items
 * @returns Array of notifications formatted for the NotificationBell component
 *
 * @example
 * ```tsx
 * const notifications = mapNewCustomersToNotifications(newCustomers)
 * ```
 */
export function mapNewCustomersToNotifications(customers: NewCustomerItem[]): Notification[] {
  return [...customers]
    .sort((a, b) => new Date(b.creationDate).getTime() - new Date(a.creationDate).getTime())
    .map((c) => ({
      id: `new-customer-${c.id}`,
      title: 'Neuer Kunde',
      message: `${c.customerName} (${c.id})`,
      timestamp: new Date(c.creationDate),
      url: `/info/customer/${c.id}`,
      sender: undefined,
      isRead: false // New customers are always "unread" in this group
    }))
}

// ============================================
// Hook
// ============================================

/**
 * Hook for fetching and managing notifications with SignalR real-time updates
 *
 * @returns Notification data grouped by time period and unread count
 *
 * @example
 * ```tsx
 * const { todays, last7days, last30days, unreadCount } = useNotifications()
 * ```
 */
export function useNotifications(): UseNotificationsResult {
  const { loggedInNewUser } = useAuthContext()

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['notifications', loggedInNewUser?.id],
    queryFn: async () => {
      if (!loggedInNewUser?.id) return []
      const response = await notificationsService.getNotifications()
      return response.data.data
    },
    refetchOnWindowFocus: false,
    retry: 2,
    enabled: !!loggedInNewUser?.id
  })

  const queryClient = useQueryClient()

  const markAsReadMutation = useMutation({
    mutationFn: async (notificationId: string) => {
      await notificationsService.markAsRead(notificationId)
    },
    onMutate: async (notificationId) => {
      await queryClient.cancelQueries({ queryKey: ['notifications', loggedInNewUser?.id] })
      const previousData = queryClient.getQueryData(['notifications', loggedInNewUser?.id])
      queryClient.setQueryData(['notifications', loggedInNewUser?.id], (old: NotificationDto[] | undefined) =>
        old?.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n))
      )
      return { previousData }
    },
    onError: (_err, _id, context) => {
      queryClient.setQueryData(['notifications', loggedInNewUser?.id], context?.previousData)
      toast.error('Konnte Benachrichtigung nicht als gelesen markieren')
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications', loggedInNewUser?.id] })
    }
  })

  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      await notificationsService.markAllAsRead()
    },
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ['notifications', loggedInNewUser?.id] })
      const previousData = queryClient.getQueryData(['notifications', loggedInNewUser?.id])
      queryClient.setQueryData(['notifications', loggedInNewUser?.id], (old: NotificationDto[] | undefined) =>
        old?.map((n) => ({ ...n, isRead: true }))
      )
      return { previousData }
    },
    onError: (_err, _vars, context) => {
      queryClient.setQueryData(['notifications', loggedInNewUser?.id], context?.previousData)
      toast.error('Konnte Benachrichtigungen nicht als gelesen markieren')
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications', loggedInNewUser?.id] })
    }
  })

  const deleteNotificationMutation = useMutation({
    mutationFn: async (notificationId: string) => {
      await notificationsService.delete(notificationId)
    },
    onMutate: async (notificationId) => {
      await queryClient.cancelQueries({ queryKey: ['notifications', loggedInNewUser?.id] })
      const previousData = queryClient.getQueryData(['notifications', loggedInNewUser?.id])
      queryClient.setQueryData(['notifications', loggedInNewUser?.id], (old: NotificationDto[] | undefined) =>
        old?.filter((n) => n.id !== notificationId)
      )
      return { previousData }
    },
    onError: (_err, _id, context) => {
      queryClient.setQueryData(['notifications', loggedInNewUser?.id], context?.previousData)
      toast.error('Konnte Benachrichtigung nicht löschen')
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications', loggedInNewUser?.id] })
    }
  })

  const deleteAllNotificationsMutation = useMutation({
    mutationFn: async () => {
      await notificationsService.deleteAll()
    },
    onSuccess: () => {
      queryClient.setQueryData(['notifications', loggedInNewUser?.id], [])
      toast.success('Alle Benachrichtigungen gelöscht')
    },
    onError: () => {
      toast.error('Konnte Benachrichtigungen nicht löschen')
    }
  })

  // Filter notifications by time period
  const todays =
    data?.filter((notification) => {
      const notificationDate = new Date(notification.createdAt)
      return notificationDate >= startOfToday && notificationDate < endOfToday
    }) ?? []

  const last7days =
    data?.filter((notification) => {
      const notificationDate = new Date(notification.createdAt)
      return notificationDate >= startOf7DaysAgo && notificationDate < startOfToday
    }) ?? []

  const last30days =
    data?.filter((notification) => {
      const notificationDate = new Date(notification.createdAt)
      return notificationDate >= startOf30DaysAgo && notificationDate < startOf7DaysAgo
    }) ?? []

  const unreadCount = data?.filter((n) => !n.isRead).length || 0

  // Show toast notification
  const showNotificationToast = (notification: NotificationDto): void => {
    toast(notification.title, {
      description: notification.message,
      duration: 7000,
      action: notification.url
        ? {
            label: 'Details',
            onClick: () => {
              window.location.href = notification.url!
            }
          }
        : undefined
    })
  }

  // SignalR connection for real-time updates
  useEffect(() => {
    const connection = new signalR.HubConnectionBuilder()
      .withUrl(process.env.NEXT_PUBLIC_API_URL + '/notificationsHub')
      .build()

    connection
      .start()
      .then(() => {
        // Listen for system-wide notifications
        connection.on('NewSystemNotification', (notification: NotificationDto) => {
          showNotificationToast(notification)
          refetch()
        })

        // Listen for user-specific notifications
        connection.on('NewNotification', (notification: NotificationDto) => {
          if (!loggedInNewUser) return
          if (loggedInNewUser.id === notification.userId) {
            showNotificationToast(notification)
            refetch()
          }
        })
      })
      .catch((err) => {
        // Ignore negotiation errors during startup/restart - will auto-reconnect
        if (err?.message?.includes('negotiation') || err?.message?.includes('stopped during')) {
          return
        }
        console.error('SignalR Connection Error: ', err)
      })

    return (): void => {
      connection.stop()
    }
  }, [loggedInNewUser, refetch])

  return {
    todays,
    last7days,
    last30days,
    allNotifications: data,
    unreadCount,
    isLoading,
    markAsRead: (id: string) => markAsReadMutation.mutate(id),
    markAllAsRead: () => markAllAsReadMutation.mutate(),
    deleteNotification: (id: string) => deleteNotificationMutation.mutate(id),
    deleteAllNotifications: () => deleteAllNotificationsMutation.mutate(),
    isMarkingAsRead: markAsReadMutation.isPending || markAllAsReadMutation.isPending,
    isDeleting: deleteNotificationMutation.isPending || deleteAllNotificationsMutation.isPending
  }
}
