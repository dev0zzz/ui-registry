import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { AppLayout } from './AppLayout'

const meta = {
  title: 'Templates/AppLayout',
  component: AppLayout,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof AppLayout>

export default meta
type Story = StoryObj<typeof meta>

const MockSidebar = () => (
  <div className="w-64 h-full bg-card border-r border-border p-4">
    <h2 className="font-semibold mb-4">Sidebar</h2>
    <nav className="space-y-2">
      <div className="px-3 py-2 rounded-md bg-primary/10 text-primary text-sm">Dashboard</div>
      <div className="px-3 py-2 rounded-md text-sm text-muted-foreground hover:bg-accent">Products</div>
      <div className="px-3 py-2 rounded-md text-sm text-muted-foreground hover:bg-accent">Customers</div>
      <div className="px-3 py-2 rounded-md text-sm text-muted-foreground hover:bg-accent">Orders</div>
    </nav>
  </div>
)

export const Default: Story = {
  args: {
    sidebar: <MockSidebar />,
    children: (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4">Dashboard</h1>
        <p className="text-muted-foreground">Main content area</p>
      </div>
    ),
  },
}

export const WithPageContent: Story = {
  args: {
    sidebar: <MockSidebar />,
    children: (
      <div className="flex flex-col h-full">
        <div className="flex items-center h-12 px-4 border-b bg-background">
          <span className="text-sm font-medium">Page Header</span>
        </div>
        <div className="flex-1 p-6 overflow-auto bg-muted/30">
          <div className="grid grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-32 rounded-lg border bg-card p-4">
                <p className="text-sm font-medium">Card {i}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
  },
}
