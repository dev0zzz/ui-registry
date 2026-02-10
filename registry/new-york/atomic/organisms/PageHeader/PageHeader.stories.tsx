import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { Home, Package, ShoppingCart, Truck } from 'lucide-react'
import { PageHeader } from './PageHeader'

const meta = {
  title: 'Organisms/PageHeader',
  component: PageHeader,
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
} satisfies Meta<typeof PageHeader>

export default meta
type Story = StoryObj<typeof meta>

export const WithTitle: Story = {
  args: {
    title: 'Dashboard',
  },
}

export const WithBreadcrumbs: Story = {
  args: {
    breadcrumbs: [
      { label: 'Home', href: '/', icon: Home },
      { label: 'Products', href: '/products' },
      { label: 'Widget ABC-123' },
    ],
  },
}

export const ManyBreadcrumbs: Story = {
  args: {
    breadcrumbs: [
      { label: 'Home', href: '/' },
      { label: 'Catalog', href: '/catalog' },
      { label: 'Products', href: '/products' },
      { label: 'Category A', href: '/products/cat-a' },
      { label: 'Widget ABC-123' },
    ],
  },
}

export const WithSearchSlot: Story = {
  args: {
    breadcrumbs: [
      { label: 'Home', href: '/' },
      { label: 'Products' },
    ],
    searchSlot: (
      <input
        type="text"
        placeholder="Search products..."
        className="h-8 w-full rounded-md border border-input bg-background px-3 text-sm"
      />
    ),
  },
}

export const WithSidebarTrigger: Story = {
  args: {
    title: 'Dashboard',
    sidebarTrigger: (
      <button className="h-8 w-8 rounded-md border flex items-center justify-center text-muted-foreground hover:bg-accent">
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
      </button>
    ),
  },
}

export const WithInlineTabs: Story = {
  args: {
    breadcrumbs: [
      { label: 'Home', href: '/' },
      { label: 'Products' },
    ],
    inlineTabs: [
      { id: 'products', label: 'Products', icon: Package },
      { id: 'orders', label: 'Orders', icon: ShoppingCart },
      { id: 'suppliers', label: 'Suppliers', icon: Truck },
    ],
    activeTab: 'products',
  },
}

export const Compact: Story = {
  args: {
    title: 'Compact Header',
    size: 'compact',
  },
}

export const NoNavigation: Story = {
  args: {
    title: 'No Navigation Controls',
    hideNavigation: true,
  },
}

export const WithHeaderContent: Story = {
  args: {
    breadcrumbs: [
      { label: 'Home', href: '/' },
      { label: 'Dashboard' },
    ],
    headerContent: (
      <span className="ml-2 rounded-full bg-success/10 px-2 py-0.5 text-xs text-success font-medium">
        Online
      </span>
    ),
  },
}
