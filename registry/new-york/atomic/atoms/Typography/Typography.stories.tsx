import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { Typography } from './Typography'

const meta = {
  title: 'Atoms/Typography',
  component: Typography,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['h1', 'h2', 'h3', 'h4', 'p', 'lead', 'large', 'small', 'muted', 'blockquote'],
    },
  },
} satisfies Meta<typeof Typography>

export default meta
type Story = StoryObj<typeof meta>

export const Heading1: Story = {
  args: { variant: 'h1', children: 'Heading 1' },
}

export const Heading2: Story = {
  args: { variant: 'h2', children: 'Heading 2' },
}

export const Heading3: Story = {
  args: { variant: 'h3', children: 'Heading 3' },
}

export const Heading4: Story = {
  args: { variant: 'h4', children: 'Heading 4' },
}

export const Paragraph: Story = {
  args: { variant: 'p', children: 'This is a paragraph of text that demonstrates the default body copy styling.' },
}

export const Lead: Story = {
  args: { variant: 'lead', children: 'A lead paragraph with larger, lighter text for introductions.' },
}

export const Large: Story = {
  args: { variant: 'large', children: 'Large text for emphasis.' },
}

export const Small: Story = {
  args: { variant: 'small', children: 'Small text for fine print.' },
}

export const Muted: Story = {
  args: { variant: 'muted', children: 'Muted text for secondary content.' },
}

export const Blockquote: Story = {
  args: { variant: 'blockquote', children: 'This is a blockquote for highlighting important quotes.' },
}

export const AllVariants: Story = {
  render: () => (
    <div className="space-y-4 max-w-2xl">
      <Typography variant="h1">Heading 1</Typography>
      <Typography variant="h2">Heading 2</Typography>
      <Typography variant="h3">Heading 3</Typography>
      <Typography variant="h4">Heading 4</Typography>
      <Typography variant="lead">Lead paragraph text</Typography>
      <Typography variant="p">Regular paragraph text</Typography>
      <Typography variant="large">Large text</Typography>
      <Typography variant="small">Small text</Typography>
      <Typography variant="muted">Muted text</Typography>
      <Typography variant="blockquote">Blockquote text</Typography>
    </div>
  ),
}

export const CustomElement: Story = {
  args: { variant: 'h2', as: 'span', children: 'h2 style rendered as <span>' },
}
