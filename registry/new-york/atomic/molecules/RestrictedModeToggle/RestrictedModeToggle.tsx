'use client'

import * as React from 'react'
import { Eye, EyeOff } from 'lucide-react'

import { Button } from '@/components/atomic/atoms/Button'
import { Tooltip } from '@/components/atomic/atoms/Tooltip'
import { cn } from '@/lib/utils'

export interface RestrictedModeToggleProps {
  /** Whether restricted mode is enabled */
  isEnabled?: boolean
  /** Callback when toggle is clicked */
  onToggle?: () => void
  /** Whether the sidebar is collapsed */
  collapsed?: boolean
  /** Additional class names */
  className?: string
}

function RestrictedModeToggle({
  isEnabled = false,
  onToggle,
  collapsed = false,
  className
}: RestrictedModeToggleProps): React.ReactElement {
  const label = isEnabled ? 'Kundenmodus deaktivieren' : 'Kundenmodus aktivieren'
  const Icon = isEnabled ? EyeOff : Eye

  const button = (
    <Button
      variant={isEnabled ? 'default' : 'ghost'}
      size='icon'
      onClick={onToggle}
      aria-label={label}
      className={cn('h-8 w-8', isEnabled && 'bg-warning text-warning-foreground hover:bg-warning/90', className)}
    >
      <Icon className='h-4 w-4' />
    </Button>
  )

  return (
    <Tooltip content={label} side={collapsed ? 'right' : 'top'}>
      {button}
    </Tooltip>
  )
}

RestrictedModeToggle.displayName = 'RestrictedModeToggle'

export { RestrictedModeToggle }
