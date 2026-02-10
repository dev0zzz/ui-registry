'use client'

import * as React from 'react'
import type { VariantProps } from 'class-variance-authority'
import { Toggle as BaseToggle, toggleVariants } from '@/components/ui/toggle'

export interface ToggleProps
  extends React.ComponentProps<typeof BaseToggle>,
    VariantProps<typeof toggleVariants> {
  ref?: React.Ref<HTMLButtonElement>
}

function Toggle({ ref, ...props }: ToggleProps): React.JSX.Element {
  return <BaseToggle ref={ref} {...props} />
}

export { Toggle, toggleVariants }
