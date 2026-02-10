import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { YoyChangeBadge } from './YoyChangeBadge'

const meta = {
  title: 'Atoms/YoyChangeBadge',
  component: YoyChangeBadge,
  tags: ['autodocs'],
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'default', 'lg'],
    },
  },
} satisfies Meta<typeof YoyChangeBadge>

export default meta
type Story = StoryObj<typeof meta>

export const Positive: Story = {
  args: { value: 12.5 },
}

export const Negative: Story = {
  args: { value: -8.3 },
}

export const Neutral: Story = {
  args: { value: 0 },
}

export const PositiveIsBad: Story = {
  args: { value: 15.2, positiveIsBad: true },
}

export const WithSign: Story = {
  args: { value: 12.5, showSign: true },
}

export const CustomSuffix: Story = {
  args: { value: 3.2, suffix: ' pts' },
}

export const NeutralThreshold: Story = {
  args: { value: 0.3, neutralThreshold: 0.5 },
}

export const Showcase: Story = {
  render: () => (
    <div className="flex gap-4 items-center">
      <YoyChangeBadge value={25.3} />
      <YoyChangeBadge value={-12.1} />
      <YoyChangeBadge value={0} />
      <YoyChangeBadge value={8.5} positiveIsBad />
      <YoyChangeBadge value={0.2} neutralThreshold={0.5} />
    </div>
  ),
}
