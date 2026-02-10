import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { EditableNoteCard } from './EditableNoteCard'

const meta = {
  title: 'Molecules/EditableNoteCard',
  component: EditableNoteCard,
  tags: ['autodocs'],
} satisfies Meta<typeof EditableNoteCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    title: 'Customer Note',
    note: 'Important customer - always provide priority support.\nPrefers email contact.',
  },
}

export const Empty: Story = {
  args: {
    title: 'Supplier Note',
    note: null,
  },
}

export const Editable: Story = {
  args: {
    title: 'Product Note',
    note: 'This product requires special packaging.',
    editable: true,
    onSave: async (note) => {
      await new Promise((r) => setTimeout(r, 1000))
      console.log('Saved:', note)
    },
  },
}

export const Loading: Story = {
  args: {
    title: 'Loading Note',
    isLoading: true,
  },
}

export const Compact: Story = {
  args: {
    title: 'Compact Note',
    note: 'Short note content',
    compact: true,
  },
}
