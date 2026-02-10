import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { PhoneInput } from './PhoneInput'

const meta = {
  title: 'Molecules/PhoneInput',
  component: PhoneInput,
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'select', options: ['sm', 'default', 'lg'] },
  },
} satisfies Meta<typeof PhoneInput>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    label: 'Phone Number',
    placeholder: '123 456 789',
  },
}

export const WithError: Story = {
  args: {
    label: 'Mobile',
    value: '123',
    error: 'Invalid phone number',
  },
}

export const Small: Story = {
  args: {
    label: 'Phone',
    size: 'sm',
    placeholder: '123 456 789',
  },
}

export const Large: Story = {
  args: {
    label: 'Phone',
    size: 'lg',
    placeholder: '123 456 789',
  },
}

export const Disabled: Story = {
  args: {
    label: 'Phone',
    value: '660 1234567',
    disabled: true,
  },
}
