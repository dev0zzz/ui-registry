import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { QuickInfoCell } from './QuickInfoCell'

const meta = {
  title: 'Atoms/QuickInfoCell',
  component: QuickInfoCell,
  tags: ['autodocs'],
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'default', 'lg'],
    },
    headerStyle: {
      control: 'select',
      options: ['subtle', 'filled'],
    },
  },
} satisfies Meta<typeof QuickInfoCell>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    header: 'Revenue',
    children: '€12,450.00',
  },
}

export const Small: Story = {
  args: {
    header: 'Count',
    children: '42',
    size: 'sm',
  },
}

export const Large: Story = {
  args: {
    header: 'Total Sales',
    children: '€1,234,567.89',
    size: 'lg',
  },
}

export const FilledHeader: Story = {
  args: {
    header: 'Status',
    children: 'Active',
    headerStyle: 'filled',
  },
}

export const FixedWidth: Story = {
  args: {
    header: 'ID',
    children: '#12345',
    fixedWidth: 'w-24',
  },
}

export const MultipleInRow: Story = {
  render: () => (
    <div className="flex gap-4">
      <QuickInfoCell header="Customer">Spiral Reihs</QuickInfoCell>
      <QuickInfoCell header="Revenue">€12,450</QuickInfoCell>
      <QuickInfoCell header="Orders">142</QuickInfoCell>
      <QuickInfoCell header="Avg. Order">€87.67</QuickInfoCell>
    </div>
  ),
}
