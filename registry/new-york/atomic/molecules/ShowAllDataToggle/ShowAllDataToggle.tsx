'use client'

import * as React from 'react'
import { User, Users } from 'lucide-react'

import { Button } from '@/components/atomic/atoms/Button'
import { Tooltip } from '@/components/atomic/atoms/Tooltip'
import { cn } from '@/lib/utils'

export interface ShowAllDataToggleProps {
  /** Whether "show all data" mode is enabled */
  isEnabled?: boolean
  /** Callback when toggle is clicked */
  onToggle?: () => void
  /** RS2 Kürzel of the current user (shown in tooltip) */
  userIdentity?: string
  /** Whether the sidebar is collapsed */
  collapsed?: boolean
  /** Additional class names */
  className?: string
}

function ShowAllDataToggle({
  isEnabled = false,
  onToggle,
  userIdentity,
  collapsed = false,
  className
}: ShowAllDataToggleProps): React.ReactElement {
  const label = isEnabled
    ? `Nur ${userIdentity || 'meine'} Daten anzeigen`
    : 'Alle Daten anzeigen'
  const Icon = isEnabled ? Users : User

  const button = (
    <Button
      variant={isEnabled ? 'default' : 'ghost'}
      size='icon'
      onClick={onToggle}
      aria-label={label}
      className={cn('h-8 w-8', isEnabled && 'bg-primary text-primary-foreground hover:bg-primary/90', className)}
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

ShowAllDataToggle.displayName = 'ShowAllDataToggle'

export { ShowAllDataToggle }
