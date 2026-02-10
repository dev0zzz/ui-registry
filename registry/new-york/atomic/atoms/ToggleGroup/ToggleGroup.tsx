'use client'

import * as React from 'react'
import * as ToggleGroupPrimitive from '@radix-ui/react-toggle-group'
import type { VariantProps } from 'class-variance-authority'
import { toggleVariants } from '@/components/ui/toggle'
import {
  ToggleGroup as BaseToggleGroup,
  ToggleGroupItem as BaseToggleGroupItem,
} from '@/components/ui/toggle-group'

export type ToggleGroupProps = React.ComponentProps<typeof ToggleGroupPrimitive.Root> &
  VariantProps<typeof toggleVariants> & {
    ref?: React.Ref<HTMLDivElement>
  }

export type ToggleGroupItemProps = React.ComponentProps<typeof ToggleGroupPrimitive.Item> &
  VariantProps<typeof toggleVariants> & {
    ref?: React.Ref<HTMLButtonElement>
  }

function ToggleGroup({ ref, ...props }: ToggleGroupProps): React.JSX.Element {
  return <BaseToggleGroup ref={ref} {...props} />
}

function ToggleGroupItem({ ref, ...props }: ToggleGroupItemProps): React.JSX.Element {
  return <BaseToggleGroupItem ref={ref} {...props} />
}

export { ToggleGroup, ToggleGroupItem, toggleVariants }
