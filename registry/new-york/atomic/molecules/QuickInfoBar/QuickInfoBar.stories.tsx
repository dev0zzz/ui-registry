import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { QuickInfoBar } from './QuickInfoBar'

const meta = {
  title: 'Molecules/QuickInfoBar',
  component: QuickInfoBar,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'highlight', 'success', 'warning', 'muted'],
    },
    layout: {
      control: 'select',
      options: ['horizontal', 'wrap'],
    },
  },
} satisfies Meta<typeof QuickInfoBar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    children: (
      <div className="flex gap-4 p-3">
        <div><span className="text-muted-foreground text-xs">Revenue</span><div className="font-medium">€12,450</div></div>
        <div><span className="text-muted-foreground text-xs">Orders</span><div className="font-medium">42</div></div>
        <div><span className="text-muted-foreground text-xs">Rating</span><div className="font-medium">4.8</div></div>
      </div>
    ),
  },
}

export const Highlight: Story = {
  args: {
    variant: 'highlight',
    children: (
      <div className="flex gap-4 p-3">
        <div><span className="text-xs">Status</span><div className="font-medium">Active</div></div>
        <div><span className="text-xs">Type</span><div className="font-medium">Premium</div></div>
      </div>
    ),
  },
}

export const WithToolbar: Story = {
  args: {
    children: (
      <div className="flex gap-4 p-3">
        <div><span className="text-muted-foreground text-xs">Total</span><div className="font-medium">€54,200</div></div>
      </div>
    ),
    toolbar: <button className="text-xs text-primary hover:underline">View Details</button>,
  },
}

export const Variants: Story = {
  args: { children: 'Variants' },
  render: () => (
    <div className="space-y-4 max-w-md">
      {(['default', 'highlight', 'success', 'warning', 'muted'] as const).map((v) => (
        <QuickInfoBar key={v} variant={v}>
          <div className="p-3 text-sm">{v} variant</div>
        </QuickInfoBar>
      ))}
    </div>
  ),
}
