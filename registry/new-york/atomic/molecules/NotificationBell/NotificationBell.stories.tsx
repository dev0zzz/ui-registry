import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { NotificationBell } from './NotificationBell'

const meta = {
  title: 'Molecules/NotificationBell',
  component: NotificationBell,
  tags: ['autodocs'],
} satisfies Meta<typeof NotificationBell>

export default meta
type Story = StoryObj<typeof meta>

const sampleGroups = [
  {
    label: 'Today',
    notifications: [
      {
        id: '1',
        title: 'New order received',
        message: 'Order #12345 from Customer ABC',
        timestamp: new Date(),
        sender: { name: 'System', initials: 'SY' },
        isRead: false,
      },
      {
        id: '2',
        title: 'Invoice approved',
        message: 'Invoice INV-2024-001 has been approved',
        timestamp: new Date(),
        sender: { name: 'John Doe', initials: 'JD' },
        isRead: true,
      },
    ],
  },
  {
    label: 'Last 7 Days',
    notifications: [
      {
        id: '3',
        title: 'Stock alert',
        message: 'Product XYZ is running low on stock',
        timestamp: new Date(Date.now() - 86400000 * 3),
        sender: { name: 'Inventory', initials: 'IN' },
        isRead: true,
      },
    ],
  },
]

export const Default: Story = {
  args: {
    unreadCount: 2,
    groups: sampleGroups,
  },
}

export const NoUnread: Story = {
  args: {
    unreadCount: 0,
    groups: sampleGroups,
  },
}

export const Empty: Story = {
  args: {
    unreadCount: 0,
    groups: [],
  },
}

export const Loading: Story = {
  args: {
    isLoading: true,
    unreadCount: 5,
  },
}

export const ManyUnread: Story = {
  args: {
    unreadCount: 142,
    groups: sampleGroups,
  },
}
