import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { Container } from './Container'

const meta = {
  title: 'Atoms/Container',
  component: Container,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'xl', '2xl', '7xl', 'full'],
    },
  },
} satisfies Meta<typeof Container>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    children: (
      <div className="bg-muted p-6 rounded-lg text-center">
        <p className="text-muted-foreground">Container (lg - default)</p>
      </div>
    ),
  },
}

export const Small: Story = {
  args: {
    size: 'sm',
    children: (
      <div className="bg-muted p-6 rounded-lg text-center">
        <p className="text-muted-foreground">Container (sm)</p>
      </div>
    ),
  },
}

export const AllSizes: Story = {
  render: () => (
    <div className="space-y-4 py-8">
      {(['sm', 'md', 'lg', 'xl', '2xl', '7xl', 'full'] as const).map((size) => (
        <Container key={size} size={size}>
          <div className="bg-muted p-4 rounded-lg text-center">
            <p className="text-sm text-muted-foreground">size=&quot;{size}&quot;</p>
          </div>
        </Container>
      ))}
    </div>
  ),
}
