import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { PageSkeleton } from './PageSkeleton'

const meta = {
  title: 'Atoms/PageSkeleton',
  component: PageSkeleton,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  argTypes: {
    variant: {
      control: 'select',
      options: ['dashboard', 'list', 'detail', 'grid'],
    },
  },
} satisfies Meta<typeof PageSkeleton>

export default meta
type Story = StoryObj<typeof meta>

export const List: Story = {
  args: { variant: 'list' },
}

export const Dashboard: Story = {
  args: { variant: 'dashboard' },
}

export const Detail: Story = {
  args: { variant: 'detail' },
}

export const Grid: Story = {
  args: { variant: 'grid' },
}
