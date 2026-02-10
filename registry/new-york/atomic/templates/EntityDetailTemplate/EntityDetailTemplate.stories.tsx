import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { Package, Info, ShoppingCart, BarChart3 } from 'lucide-react'
import { EntityDetailTemplate } from './EntityDetailTemplate'

const meta = {
  title: 'Templates/EntityDetailTemplate',
  component: EntityDetailTemplate,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
  },
  argTypes: {
    padding: {
      control: 'select',
      options: ['none', 'sm', 'default', 'lg'],
    },
  },
} satisfies Meta<typeof EntityDetailTemplate>

export default meta
type Story = StoryObj<typeof meta>

const sampleTabs = [
  { id: 'info', label: 'Info', icon: Info },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
]

export const Default: Story = {
  args: {
    entityId: '12345',
    entityType: 'product',
    entityName: 'Premium Widget ABC',
    entitySubtitle: 'High-performance industrial component',
    imageSlot: (
      <div className="flex h-20 w-20 items-center justify-center rounded-md bg-primary/10 text-primary">
        <Package className="h-10 w-10" />
      </div>
    ),
    tabs: sampleTabs,
    activeTab: 'info',
    statusBadges: (
      <span className="inline-flex items-center rounded-full px-2 py-1 text-xs font-medium bg-green-100 text-green-800">
        Active
      </span>
    ),
    headerActions: (
      <div className="flex gap-1">
        <button className="h-8 w-8 rounded-md border flex items-center justify-center text-xs hover:bg-accent">H</button>
        <button className="h-8 w-8 rounded-md border flex items-center justify-center text-xs hover:bg-accent">N</button>
      </div>
    ),
    quickInfoContent: (
      <div className="flex gap-4 text-sm">
        <div><span className="text-muted-foreground">SKU:</span> ABC-12345</div>
        <div><span className="text-muted-foreground">Price:</span> €42.00</div>
        <div><span className="text-muted-foreground">Stock:</span> 142</div>
      </div>
    ),
    children: (
      <div className="p-6">
        <h3 className="text-lg font-semibold mb-4">Product Information</h3>
        <div className="grid grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="rounded-lg border bg-card p-4">
              <p className="text-sm font-medium">Section {i}</p>
              <p className="text-sm text-muted-foreground mt-1">Content for this section</p>
            </div>
          ))}
        </div>
      </div>
    ),
  },
}

export const CompactHero: Story = {
  args: {
    entityId: '12345',
    entityType: 'product',
    entityName: 'Widget ABC',
    entitySubtitle: 'Compact view',
    tabs: sampleTabs,
    activeTab: 'orders',
    compactHero: true,
    fallbackIcon: (
      <div className="flex h-12 w-12 items-center justify-center rounded-md bg-primary/10">
        <Package className="h-6 w-6 text-primary" />
      </div>
    ),
    children: (
      <div className="p-6">
        <p className="text-muted-foreground">Compact hero for non-info tabs</p>
      </div>
    ),
  },
}

export const WithEntityNavigation: Story = {
  args: {
    entityId: '12345',
    entityType: 'product',
    entityName: 'Product 3 of 10',
    tabs: sampleTabs,
    activeTab: 'info',
    hasPreviousEntity: true,
    hasNextEntity: true,
    searchSlot: (
      <input
        type="text"
        placeholder="Search..."
        className="h-8 w-full rounded-md border border-input bg-background px-3 text-sm"
      />
    ),
    children: (
      <div className="p-6">
        <p className="text-muted-foreground">Entity navigation arrows shown in header</p>
      </div>
    ),
  },
}

export const WithSidebar: Story = {
  args: {
    entityId: '12345',
    entityType: 'product',
    entityName: 'Product with Sidebar',
    tabs: sampleTabs,
    activeTab: 'info',
    sidebarSlot: (
      <div className="space-y-4">
        <div className="rounded-lg border p-4">
          <h4 className="font-medium mb-2">Related Products</h4>
          <ul className="space-y-2 text-sm">
            <li>Product A</li>
            <li>Product B</li>
            <li>Product C</li>
          </ul>
        </div>
      </div>
    ),
    children: (
      <div className="p-6">
        <p className="text-muted-foreground">Click menu icon (mobile) to open sidebar</p>
      </div>
    ),
  },
}

export const HiddenHero: Story = {
  args: {
    entityId: '12345',
    entityType: 'product',
    entityName: 'No Hero',
    hideHero: true,
    tabs: sampleTabs,
    activeTab: 'info',
    children: (
      <div className="p-6">
        <h3 className="text-lg font-semibold mb-4">Content Only</h3>
        <p className="text-muted-foreground">Hero section is hidden</p>
      </div>
    ),
  },
}

export const MinimalSetup: Story = {
  args: {
    entityId: '1',
    entityType: 'customer',
    entityName: 'Customer Inc.',
    children: (
      <div className="p-6">
        <p className="text-muted-foreground">Minimal setup - just entity name and content</p>
      </div>
    ),
  },
}
