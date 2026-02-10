import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { Package, ShoppingCart, Truck, Layers } from 'lucide-react'
import { PageSubheader } from './PageSubheader'

const meta = {
  title: 'Organisms/PageSubheader',
  component: PageSubheader,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['default', 'compact'],
    },
  },
} satisfies Meta<typeof PageSubheader>

export default meta
type Story = StoryObj<typeof meta>

const sampleTabs = [
  { id: 'products', label: 'Products', icon: Package },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'suppliers', label: 'Suppliers', icon: Truck },
  { id: 'families', label: 'Families', icon: Layers },
]

export const Default: Story = {
  args: {
    tabs: sampleTabs,
    activeTab: 'products',
  },
}

export const WithToolbar: Story = {
  args: {
    tabs: sampleTabs,
    activeTab: 'products',
    toolbar: (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <span>42 items</span>
        <span>|</span>
        <button className="text-primary hover:underline">Export</button>
      </div>
    ),
  },
}

export const WithActions: Story = {
  args: {
    tabs: sampleTabs,
    activeTab: 'orders',
    actions: (
      <div className="flex gap-2">
        <button className="px-3 py-1 text-sm rounded-md border hover:bg-accent">Filter</button>
        <button className="px-3 py-1 text-sm rounded-md bg-primary text-primary-foreground hover:bg-primary/90">Add New</button>
      </div>
    ),
  },
}

export const Compact: Story = {
  args: {
    tabs: sampleTabs,
    activeTab: 'products',
    size: 'compact',
  },
}

export const IconOnly: Story = {
  args: {
    tabs: sampleTabs,
    activeTab: 'products',
    iconOnlyTabs: true,
  },
}

export const NoTabs: Story = {
  args: {
    hideTabs: true,
    toolbar: <span className="text-sm text-muted-foreground">Showing all results</span>,
    actions: (
      <button className="px-3 py-1 text-sm rounded-md border hover:bg-accent">Settings</button>
    ),
  },
}
