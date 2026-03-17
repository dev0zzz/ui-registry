/**
 * NotificationsTable Organism
 *
 * DataGrid-based table for displaying and managing notifications
 * with filtering, selection, and bulk actions.
 */

'use client'

import * as React from 'react'
import { formatDistanceToNow } from 'date-fns'
import { de } from 'date-fns/locale'
import { Trash2, Check, Bell } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/atomic/atoms/Button'
import { Badge } from '@/components/atomic/atoms/Badge'
import { Checkbox } from '@/components/atomic/atoms/Checkbox'
import { Avatar, AvatarFallback } from '@/components/atomic/atoms/Avatar'
import { Select, type SelectOption } from '@/components/atomic/atoms/Select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/atomic/atoms/Table'
import { Spinner } from '@/components/atomic/atoms/Spinner'
import { Tooltip } from '@/components/atomic/atoms/Tooltip'
import type { NotificationDto } from '@/api/services/notifications.service'

// ============================================
// Types
// ============================================

export type ReadFilter = 'all' | 'unread' | 'read'
export type TimeFilter = 'all' | 'today' | '7days' | '30days'

export interface NotificationsTableProps {
  notifications: NotificationDto[]
  isLoading?: boolean
  onMarkAsRead?: (id: string) => void
  onDelete?: (id: string) => void
  onMarkSelectedAsRead?: (ids: string[]) => void
  onDeleteSelected?: (ids: string[]) => void
  onNotificationClick?: (notification: NotificationDto) => void
}

// ============================================
// Helpers
// ============================================

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length === 0) return '??'
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}

function filterByTime(notifications: NotificationDto[], filter: TimeFilter): NotificationDto[] {
  if (filter === 'all') return notifications

  const now = new Date()
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())

  return notifications.filter((n) => {
    const date = new Date(n.createdAt)
    switch (filter) {
      case 'today':
        return date >= startOfToday
      case '7days':
        return date >= new Date(startOfToday.getTime() - 7 * 24 * 60 * 60 * 1000)
      case '30days':
        return date >= new Date(startOfToday.getTime() - 30 * 24 * 60 * 60 * 1000)
      default:
        return true
    }
  })
}

function filterByReadStatus(notifications: NotificationDto[], filter: ReadFilter): NotificationDto[] {
  switch (filter) {
    case 'unread':
      return notifications.filter((n) => !n.isRead)
    case 'read':
      return notifications.filter((n) => n.isRead)
    default:
      return notifications
  }
}

// ============================================
// Filter Options
// ============================================

const readFilterOptions: SelectOption[] = [
  { value: 'all', label: 'Alle' },
  { value: 'unread', label: 'Ungelesen' },
  { value: 'read', label: 'Gelesen' }
]

const timeFilterOptions: SelectOption[] = [
  { value: 'all', label: 'Alle' },
  { value: 'today', label: 'Heute' },
  { value: '7days', label: 'Letzte 7 Tage' },
  { value: '30days', label: 'Letzte 30 Tage' }
]

// ============================================
// Component
// ============================================

export function NotificationsTable({
  notifications,
  isLoading = false,
  onMarkAsRead,
  onDelete,
  onMarkSelectedAsRead,
  onDeleteSelected,
  onNotificationClick
}: NotificationsTableProps) {
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(new Set())
  const [readFilter, setReadFilter] = React.useState<ReadFilter>('all')
  const [timeFilter, setTimeFilter] = React.useState<TimeFilter>('all')

  // Apply filters
  const filteredNotifications = React.useMemo(() => {
    let result = notifications
    result = filterByReadStatus(result, readFilter)
    result = filterByTime(result, timeFilter)
    return result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }, [notifications, readFilter, timeFilter])

  const allSelected = filteredNotifications.length > 0 && filteredNotifications.every((n) => selectedIds.has(n.id))
  const someSelected = selectedIds.size > 0

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(filteredNotifications.map((n) => n.id)))
    }
  }

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const handleMarkSelectedAsRead = () => {
    onMarkSelectedAsRead?.(Array.from(selectedIds))
    setSelectedIds(new Set())
  }

  const handleDeleteSelected = () => {
    onDeleteSelected?.(Array.from(selectedIds))
    setSelectedIds(new Set())
  }

  if (isLoading) {
    return (
      <div className='flex items-center justify-center py-12'>
        <Spinner size='lg' />
      </div>
    )
  }

  return (
    <div className='space-y-4'>
      {/* Filters and Bulk Actions */}
      <div className='flex flex-wrap items-center gap-4'>
        <Select
          value={readFilter}
          onValueChange={(v) => setReadFilter(v as ReadFilter)}
          options={readFilterOptions}
          placeholder='Status'
          className='w-40'
        />

        <Select
          value={timeFilter}
          onValueChange={(v) => setTimeFilter(v as TimeFilter)}
          options={timeFilterOptions}
          placeholder='Zeitraum'
          className='w-40'
        />

        {someSelected && (
          <div className='flex items-center gap-2 ml-auto'>
            <Badge variant='secondary'>{selectedIds.size} ausgewählt</Badge>
            {onMarkSelectedAsRead && (
              <Button variant='outline' size='sm' onClick={handleMarkSelectedAsRead}>
                <Check className='h-4 w-4 mr-1' />
                Als gelesen
              </Button>
            )}
            {onDeleteSelected && (
              <Button variant='destructive' size='sm' onClick={handleDeleteSelected}>
                <Trash2 className='h-4 w-4 mr-1' />
                Löschen
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Table */}
      {filteredNotifications.length === 0 ? (
        <div className='flex flex-col items-center justify-center py-12 text-muted-foreground'>
          <Bell className='h-12 w-12 mb-4 opacity-50' />
          <p>Keine Benachrichtigungen</p>
        </div>
      ) : (
        <div className='rounded-md border'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className='w-12'>
                  <Checkbox checked={allSelected} onCheckedChange={toggleSelectAll} aria-label='Alle auswählen' />
                </TableHead>
                <TableHead className='w-8'></TableHead>
                <TableHead>Titel</TableHead>
                <TableHead className='hidden md:table-cell'>Nachricht</TableHead>
                <TableHead className='w-32'>Datum</TableHead>
                <TableHead className='w-24'>Aktionen</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredNotifications.map((notification) => (
                <TableRow
                  key={notification.id}
                  className={cn('cursor-pointer', !notification.isRead && 'bg-accent/30')}
                  onClick={() => onNotificationClick?.(notification)}
                >
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <Checkbox
                      checked={selectedIds.has(notification.id)}
                      onCheckedChange={() => toggleSelect(notification.id)}
                      aria-label={`${notification.title} auswählen`}
                    />
                  </TableCell>
                  <TableCell>
                    {!notification.isRead && (
                      <div className='h-2 w-2 rounded-full bg-primary' title='Ungelesen' />
                    )}
                  </TableCell>
                  <TableCell>
                    <div className='flex items-center gap-2'>
                      {notification.userFrom && (
                        <Avatar className='h-6 w-6'>
                          <AvatarFallback className='text-xs'>
                            {getInitials(notification.userFrom.fullName ?? '??')}
                          </AvatarFallback>
                        </Avatar>
                      )}
                      <span className='font-medium'>{notification.title}</span>
                    </div>
                  </TableCell>
                  <TableCell className='hidden md:table-cell'>
                    <span className='text-muted-foreground line-clamp-1'>{notification.message}</span>
                  </TableCell>
                  <TableCell>
                    <span className='text-sm text-muted-foreground'>
                      {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true, locale: de })}
                    </span>
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <div className='flex items-center gap-1'>
                      {!notification.isRead && onMarkAsRead && (
                        <Tooltip content='Als gelesen markieren'>
                          <Button
                            variant='ghost'
                            size='icon'
                            className='h-8 w-8'
                            onClick={() => onMarkAsRead(notification.id)}
                          >
                            <Check className='h-4 w-4' />
                          </Button>
                        </Tooltip>
                      )}
                      {onDelete && (
                        <Tooltip content='Löschen'>
                          <Button
                            variant='ghost'
                            size='icon'
                            className='h-8 w-8 text-destructive hover:text-destructive'
                            onClick={() => onDelete(notification.id)}
                          >
                            <Trash2 className='h-4 w-4' />
                          </Button>
                        </Tooltip>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}

NotificationsTable.displayName = 'NotificationsTable'
