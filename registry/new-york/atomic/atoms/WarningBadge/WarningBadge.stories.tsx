import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { WarningBadge } from './WarningBadge'

const meta = {
  title: 'Atoms/WarningBadge',
  component: WarningBadge,
  tags: ['autodocs'],
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
} satisfies Meta<typeof WarningBadge>

export default meta
type Story = StoryObj<typeof meta>

export const Shown: Story = {
  args: { show: true },
}

export const Hidden: Story = {
  args: { show: false },
}

export const HiddenNoDash: Story = {
  args: { show: false, showDash: false },
}

export const CustomLabel: Story = {
  args: { show: true, label: 'Attention Required' },
}
