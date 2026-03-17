'use client'

import * as React from 'react'
import { Plus } from 'lucide-react'

import { Button } from '@/components/atomic/atoms/Button'
import { cn } from '@/lib/utils'
import {
  CreateContactModal,
  type CreateContactResult
} from '@/components/atomic/organisms/ContactDetails/components/modals/CreateContactModal'
import type { SpiAnsprechpartner } from '@/api/dtos/spiAnsprechPerson'

// Re-export CreateContactResult for convenience
export type { CreateContactResult }

// ============================================
// Types
// ============================================

export interface AddContactButtonProps {
  /** Customer ID to create contact for */
  customerId: string
  /** Callback to create the contact - parent handles the actual API call */
  onCreate: (contact: SpiAnsprechpartner) => Promise<CreateContactResult>
  /** Callback after successful creation */
  onSuccess?: () => void
  /** Size variant */
  size?: 'sm' | 'default' | 'lg'
  /** Icon-only mode */
  iconOnly?: boolean
  /** Additional class name */
  className?: string
}

// ============================================
// Component
// ============================================

/**
 * AddContactButton - Button to add a new contact
 *
 * Opens the CreateContactModal to add a new contact for the given customer.
 * Checks URL for ?create=true to auto-open on mount.
 */
export function AddContactButton({
  customerId,
  onCreate,
  onSuccess,
  size = 'default',
  iconOnly = true,
  className
}: AddContactButtonProps): React.JSX.Element {
  const [isModalOpen, setIsModalOpen] = React.useState(false)

  // Check URL for auto-open
  React.useEffect(() => {
    const query = new URLSearchParams(window.location.search)
    if (query.get('create') === 'true') {
      setIsModalOpen(true)
    }
  }, [])

  return (
    <>
      <Button
        variant='default'
        size={iconOnly ? 'icon' : size}
        className={cn(iconOnly && 'w-10 h-10', className)}
        onClick={() => setIsModalOpen(true)}
        aria-label='Neuen Kontakt anlegen'
      >
        <Plus className='h-5 w-5' />
        {!iconOnly && <span>Neuer Kontakt</span>}
      </Button>

      <CreateContactModal
        customerId={customerId}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreate={onCreate}
        onSuccess={onSuccess}
      />
    </>
  )
}
