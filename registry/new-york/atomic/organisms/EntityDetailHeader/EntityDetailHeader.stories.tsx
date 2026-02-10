import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { EntityDetailHeader } from './EntityDetailHeader'

const meta = {
  title: 'Organisms/EntityDetailHeader',
  component: EntityDetailHeader,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'highlight', 'muted', 'borderless'],
    },
    size: {
      control: 'select',
      options: ['sm', 'default', 'lg'],
    },
  },
} satisfies Meta<typeof EntityDetailHeader>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    title: 'Spiral Reihs & Co. KG',
    subtitle: 'Premium industrial supplier since 1965',
    image: {
      src: 'https://placehold.co/200x200/008CFF/FFF?text=SR',
      alt: 'Company Logo',
    },
  },
}

export const WithActions: Story = {
  args: {
    title: 'Product ABC-12345',
    subtitle: 'High-performance widget',
    image: {
      src: 'https://placehold.co/200x200/6ABF40/FFF?text=P',
      alt: 'Product Image',
    },
    actions: (
      <div className="flex gap-1">
        <button className="h-8 w-8 rounded-md border flex items-center justify-center text-xs">H</button>
        <button className="h-8 w-8 rounded-md border flex items-center justify-center text-xs">N</button>
      </div>
    ),
    status: (
      <span className="inline-flex items-center rounded-full px-2 py-1 text-xs font-medium bg-green-100 text-green-800">
        Active
      </span>
    ),
  },
}

export const Compact: Story = {
  args: {
    title: 'Compact Header',
    subtitle: 'Reduced size for secondary tabs',
    image: {
      src: 'https://placehold.co/200x200/F59E0B/FFF?text=C',
      alt: 'Compact',
    },
    compact: true,
    children: <div className="text-sm text-muted-foreground">This content is hidden in compact mode</div>,
  },
}

export const Highlight: Story = {
  args: {
    title: 'Highlighted Entity',
    subtitle: 'Important entity with highlight variant',
    variant: 'highlight',
    image: {
      src: 'https://placehold.co/200x200/008CFF/FFF?text=HL',
      alt: 'Highlighted',
    },
  },
}

export const WithCustomImageSlot: Story = {
  args: {
    title: 'Custom Image Slot',
    subtitle: 'Using imageSlot prop for custom rendering',
    imageSlot: (
      <div className="flex h-20 w-20 items-center justify-center rounded-md bg-primary/10 text-primary text-2xl font-bold">
        AB
      </div>
    ),
  },
}

export const WithChildren: Story = {
  args: {
    title: 'Entity with QuickInfo',
    subtitle: 'Shows content below the title area',
    image: {
      src: 'https://placehold.co/200x200/008CFF/FFF?text=QI',
      alt: 'QuickInfo',
    },
    children: (
      <div className="flex gap-4 text-sm">
        <div><span className="text-muted-foreground">Revenue:</span> €12,450</div>
        <div><span className="text-muted-foreground">Orders:</span> 42</div>
        <div><span className="text-muted-foreground">Rating:</span> 4.8</div>
      </div>
    ),
  },
}

export const WithTitleSlot: Story = {
  args: {
    title: 'Ignored Title',
    titleSlot: (
      <div className="flex items-center gap-2">
        <span className="text-lg font-bold">Custom Title</span>
        <span className="rounded bg-primary/10 px-2 py-0.5 text-xs text-primary">AB1</span>
        <span className="rounded bg-success/10 px-2 py-0.5 text-xs text-success">AB2</span>
      </div>
    ),
    image: {
      src: 'https://placehold.co/200x200/008CFF/FFF?text=TS',
      alt: 'Title Slot',
    },
  },
}

export const HiddenTitle: Story = {
  args: {
    title: 'Hidden Title',
    hideTitle: true,
    image: {
      src: 'https://placehold.co/200x200/9E9E9E/FFF?text=HT',
      alt: 'Hidden Title',
    },
    children: (
      <div className="text-sm">
        Title is hidden - content area shows instead
      </div>
    ),
  },
}

export const Sizes: Story = {
  args: { title: 'Sizes' },
  render: () => (
    <div className="space-y-4 max-w-2xl">
      <EntityDetailHeader
        title="Small Header"
        subtitle="Size: sm"
        size="sm"
        image={{ src: 'https://placehold.co/200x200/008CFF/FFF?text=SM', alt: 'Small' }}
      />
      <EntityDetailHeader
        title="Default Header"
        subtitle="Size: default"
        size="default"
        image={{ src: 'https://placehold.co/200x200/008CFF/FFF?text=MD', alt: 'Default' }}
      />
      <EntityDetailHeader
        title="Large Header"
        subtitle="Size: lg"
        size="lg"
        image={{ src: 'https://placehold.co/200x200/008CFF/FFF?text=LG', alt: 'Large' }}
      />
    </div>
  ),
}

export const Variants: Story = {
  args: { title: 'Variants' },
  render: () => (
    <div className="space-y-4 max-w-2xl">
      <EntityDetailHeader title="Default" subtitle="variant: default" variant="default" />
      <EntityDetailHeader title="Highlight" subtitle="variant: highlight" variant="highlight" />
      <EntityDetailHeader title="Muted" subtitle="variant: muted" variant="muted" />
      <EntityDetailHeader title="Borderless" subtitle="variant: borderless" variant="borderless" />
    </div>
  ),
}
