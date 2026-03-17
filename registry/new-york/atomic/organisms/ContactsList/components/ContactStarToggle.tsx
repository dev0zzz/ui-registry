'use client'

import * as React from 'react'
import { Star } from 'lucide-react'

import { Button } from '@/components/atomic/atoms/Button'
import { cn } from '@/lib/utils'
import type { SpiAnsprechpartnerShortDto } from '@/api/dtos/spiAnsprechPerson'

// ============================================
// Types
// ============================================

export interface ContactStarToggleProps {
  /** Contact data */
  contact: SpiAnsprechpartnerShortDto
  /** Callback when favorite is toggled (parent handles mutation) */
  onToggle: (contactId: string) => void
  /** Whether toggle is in progress */
  isPending?: boolean
  /** Whether to show the star (visible state controlled by parent) */
  visible?: boolean
  /** Additional class name */
  className?: string
}

// ============================================
// Component
// ============================================

/**
 * ContactStarToggle - Toggle favorite status of a contact
 *
 * Shows a star icon that toggles the contact's favorite status when clicked.
 * This is a presentational component - mutation is handled by the parent.
 */
export function ContactStarToggle({
  contact,
  onToggle,
  isPending = false,
  visible = true,
  className
}: ContactStarToggleProps): React.JSX.Element | null {
  if (!visible) {
    return <div className='w-8' /> // Placeholder to maintain layout
  }

  return (
    <Button
      variant='ghost'
      size='icon'
      className={cn('h-8 w-8', className)}
      onClick={(e) => {
        e.stopPropagation()
        onToggle(contact.anspId.toString())
      }}
      disabled={isPending}
      aria-label={contact.anspIsFavorite ? 'Aus Favoriten entfernen' : 'Zu Favoriten hinzufügen'}
    >
      <Star
        className={cn(
          'h-4 w-4 transition-colors',
          contact.anspIsFavorite ? 'fill-warning text-warning' : 'text-muted-foreground'
        )}
      />
    </Button>
  )
}
