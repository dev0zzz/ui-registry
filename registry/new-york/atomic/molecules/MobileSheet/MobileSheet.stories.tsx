import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { Search, Menu } from 'lucide-react'
import { MobileSheet } from './MobileSheet'

const meta = {
  title: 'Molecules/MobileSheet',
  component: MobileSheet,
  tags: ['autodocs'],
  argTypes: {
    side: {
      control: 'select',
      options: ['left', 'right', 'top', 'bottom'],
    },
  },
} satisfies Meta<typeof MobileSheet>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    isOpen: true,
    onClose: () => {},
    title: 'Search',
    icon: <Search className="h-5 w-5" />,
    children: (
      <div className="space-y-4">
        <input type="text" placeholder="Search..." className="w-full h-10 rounded-md border px-3" />
        <p className="text-sm text-muted-foreground">Start typing to search...</p>
      </div>
    ),
  },
}

export const WithMenu: Story = {
  args: {
    isOpen: true,
    onClose: () => {},
    title: 'Details',
    icon: <Menu className="h-5 w-5" />,
    side: 'right',
    children: (
      <div className="space-y-3">
        <div className="p-3 rounded-md border"><strong>Name:</strong> Widget ABC</div>
        <div className="p-3 rounded-md border"><strong>Price:</strong> €42.00</div>
        <div className="p-3 rounded-md border"><strong>Stock:</strong> 142 units</div>
      </div>
    ),
  },
}

export const FromLeft: Story = {
  args: {
    isOpen: true,
    onClose: () => {},
    title: 'Navigation',
    side: 'left',
    children: <div className="text-sm">Navigation content here</div>,
  },
}
