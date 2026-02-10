import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { Home, Package, ShoppingCart, Truck, Users } from 'lucide-react'
import { PageShell } from './PageShell'

const meta = {
  title: 'Templates/PageShell',
  component: PageShell,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof PageShell>

export default meta
type Story = StoryObj<typeof meta>

const sampleBreadcrumbs = [
  { label: 'Home', href: '/', icon: Home },
  { label: 'Products', href: '/products' },
  { label: 'Details' },
]

const sampleTabs = [
  { id: 'products', label: 'Products', icon: Package },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'suppliers', label: 'Suppliers', icon: Truck },
  { id: 'customers', label: 'Customers', icon: Users },
]

export const StaticTabs: Story = {
  args: {
    breadcrumbs: sampleBreadcrumbs,
    tabs: sampleTabs,
    activeTab: 'products',
    children: (
      <div className="p-6">
        <h2 className="text-lg font-semibold mb-4">Products Content</h2>
        <p className="text-muted-foreground">Content area for the active tab</p>
      </div>
    ),
  },
}

export const WithToolbar: Story = {
  args: {
    breadcrumbs: sampleBreadcrumbs,
    tabs: sampleTabs,
    activeTab: 'products',
    toolbar: (
      <div className="flex items-center gap-2 text-sm">
        <span className="text-muted-foreground">142 items</span>
        <button className="text-primary hover:underline">Export</button>
      </div>
    ),
    children: (
      <div className="p-6">
        <p className="text-muted-foreground">Content with toolbar above</p>
      </div>
    ),
  },
}

export const WithSearchSlot: Story = {
  args: {
    title: 'Dashboard',
    searchSlot: (
      <input
        type="text"
        placeholder="Search..."
        className="h-8 w-full rounded-md border border-input bg-background px-3 text-sm"
      />
    ),
    children: (
      <div className="p-6">
        <p className="text-muted-foreground">Page with search slot in header</p>
      </div>
    ),
  },
}

export const InlineTabs: Story = {
  args: {
    breadcrumbs: [
      { label: 'Home', href: '/' },
      { label: 'Overview' },
    ],
    tabs: sampleTabs,
    activeTab: 'products',
    inlineTabs: true,
    children: (
      <div className="p-6">
        <p className="text-muted-foreground">Tabs rendered inline in the header row</p>
      </div>
    ),
  },
}

export const NoSubheader: Story = {
  args: {
    title: 'Simple Page',
    hideSubheader: true,
    children: (
      <div className="p-6">
        <h2 className="text-lg font-semibold mb-4">Simple Layout</h2>
        <p className="text-muted-foreground">No subheader, just header + content</p>
      </div>
    ),
  },
}

export const RenderTabsPattern: Story = {
  args: {
    breadcrumbs: sampleBreadcrumbs,
    renderTabs: ({ registerToolbar, activeTab: _activeTab }) => [
      {
        id: 'products',
        label: 'Products',
        icon: Package,
        children: (
          <div className="p-6">
            <h3 className="font-semibold">Products Tab</h3>
            <p className="text-muted-foreground mt-2">Dynamic tab with toolbar registration</p>
          </div>
        ),
      },
      {
        id: 'orders',
        label: 'Orders',
        icon: ShoppingCart,
        children: (
          <div className="p-6">
            <h3 className="font-semibold">Orders Tab</h3>
            <p className="text-muted-foreground mt-2">Another dynamic tab</p>
          </div>
        ),
      },
    ],
  },
}
