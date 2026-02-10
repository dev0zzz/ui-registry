import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { StatusBadgeGroup } from './StatusBadgeGroup'

const meta = {
  title: 'Molecules/StatusBadgeGroup',
  component: StatusBadgeGroup,
  tags: ['autodocs'],
} satisfies Meta<typeof StatusBadgeGroup>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    badges: [
      { id: 'active', label: 'Active', variant: 'success', condition: true },
      { id: 'verified', label: 'Verified', variant: 'info', condition: true },
    ],
  },
}

export const WithLinks: Story = {
  args: {
    badges: [
      { id: 'blocked', label: 'Blocked', variant: 'destructive', condition: true },
    ],
    links: [
      { id: 'predecessor', label: 'Predecessor', href: '#', entityId: '12345', condition: true },
    ],
  },
}

export const Compact: Story = {
  args: {
    badges: [
      { id: 'active', label: 'Active', variant: 'success', condition: true },
      { id: 'extra', label: 'Extra Info', variant: 'info', condition: true, hideInCompact: true },
    ],
    compact: true,
  },
}

export const MixedConditions: Story = {
  args: {
    badges: [
      { id: 'active', label: 'Active', variant: 'success', condition: true },
      { id: 'deleted', label: 'Deleted', variant: 'destructive', condition: false },
      { id: 'warning', label: 'Low Stock', variant: 'warning', condition: true },
    ],
  },
}
