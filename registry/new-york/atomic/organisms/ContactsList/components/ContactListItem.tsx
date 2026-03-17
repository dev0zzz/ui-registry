'use client'

import * as React from 'react'

import { Avatar } from '@/components/atomic/atoms/Avatar'
import { cn } from '@/lib/utils'
import type { SpiAnsprechpartnerShortDto } from '@/api/dtos/spiAnsprechPerson'
import { ContactStarToggle } from './ContactStarToggle'

// ============================================
// Types
// ============================================

export interface ContactListItemProps {
  /** Contact data */
  contact: SpiAnsprechpartnerShortDto
  /** Whether this item is selected */
  isSelected?: boolean
  /** Callback when item is clicked */
  onClick?: () => void
  /** Callback when favorite is toggled (parent handles mutation) */
  onFavoriteToggle?: (contactId: string) => void
  /** Whether a favorite toggle is in progress */
  favoriteTogglePending?: boolean
  /** Additional class name */
  className?: string
}

// ============================================
// Component
// ============================================

/**
 * ContactListItem - Renders a single contact in the list
 *
 * Shows avatar, name, function, and favorite toggle on hover.
 */
export function ContactListItem({
  contact,
  isSelected = false,
  onClick,
  onFavoriteToggle,
  favoriteTogglePending,
  className
}: ContactListItemProps): React.JSX.Element {
  const [showStar, setShowStar] = React.useState(false)
  const fullName = `${contact.anspVorname} ${contact.anspNachname}`

  // Show star on mobile devices by default
  React.useEffect(() => {
    const isMobileOrTablet = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      window.navigator.userAgent
    )
    if (isMobileOrTablet) {
      setShowStar(true)
    }
  }, [])

  return (
    <div
      className={cn(
        'flex items-center justify-between gap-2 rounded-md px-2 py-2 cursor-pointer transition-colors',
        isSelected ? 'bg-primary/15 text-primary ring-1 ring-primary/30' : 'hover:bg-muted/50',
        className
      )}
      onClick={onClick}
      onMouseEnter={() => setShowStar(true)}
      onMouseLeave={() => setShowStar(false)}
      role='button'
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onClick?.()
        }
      }}
    >
      {/* Contact Info */}
      <div className='flex items-center gap-2 min-w-0 flex-1'>
        <Avatar name={fullName} size='xs' className='shrink-0' />
        <div className='flex flex-col gap-1 min-w-0'>
          <p className={cn('text-sm font-semibold truncate', isSelected && 'text-primary')}>{fullName}</p>
          <span className='text-xs text-muted-foreground truncate'>{contact.anspFunktion}</span>
        </div>
      </div>

      {/* Star Toggle */}
      <ContactStarToggle
        contact={contact}
        onToggle={onFavoriteToggle ?? (() => {})}
        isPending={favoriteTogglePending}
        visible={showStar || contact.anspIsFavorite}
      />
    </div>
  )
}
