import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { Stack } from './Stack'

const meta = {
  title: 'Atoms/Stack',
  component: Stack,
  tags: ['autodocs'],
  argTypes: {
    gap: {
      control: 'select',
      options: ['none', 'xs', 'sm', 'md', 'lg', 'xl'],
    },
    align: {
      control: 'select',
      options: ['start', 'center', 'end', 'stretch'],
    },
  },
} satisfies Meta<typeof Stack>

export default meta
type Story = StoryObj<typeof meta>

const Box = ({ children }: { children: React.ReactNode }) => (
  <div className="bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm">{children}</div>
)

export const Default: Story = {
  render: () => (
    <Stack>
      <Box>Item 1</Box>
      <Box>Item 2</Box>
      <Box>Item 3</Box>
    </Stack>
  ),
}

export const SmallGap: Story = {
  render: () => (
    <Stack gap="sm">
      <Box>Item 1</Box>
      <Box>Item 2</Box>
      <Box>Item 3</Box>
    </Stack>
  ),
}

export const CenterAligned: Story = {
  render: () => (
    <Stack align="center" gap="md">
      <Box>Short</Box>
      <Box>Medium Length</Box>
      <Box>A Longer Item</Box>
    </Stack>
  ),
}

export const AllGaps: Story = {
  render: () => (
    <div className="flex gap-8 flex-wrap">
      {(['none', 'xs', 'sm', 'md', 'lg', 'xl'] as const).map((gap) => (
        <div key={gap}>
          <p className="text-sm text-muted-foreground mb-2">gap=&quot;{gap}&quot;</p>
          <Stack gap={gap}>
            <Box>A</Box>
            <Box>B</Box>
            <Box>C</Box>
          </Stack>
        </div>
      ))}
    </div>
  ),
}
