'use client'

import * as React from 'react'
import { useEffect, useCallback, type JSX } from 'react'
import { Pencil } from 'lucide-react'

import { Button } from '@/components/atomic/atoms/Button'
import { Dialog } from '@/components/atomic/atoms/Dialog'
import { cn } from '@/lib/utils'
import type { SpiAnsprechpartner } from '@/api/dtos/spiAnsprechPerson'
import { EditDataModalContent } from './EditDataModalContent'
import { EditNoteModalContent } from './EditNoteModalContent'
import { EditAddressModalContent } from './EditAddressModalContent'
import { EditCatalogsModalContent } from './EditCatalogsModalContent'

// ============================================
// Types
// ============================================

export type EditTab = 'data' | 'notes' | 'catalogs' | 'address'

export interface EditContactButtonProps {
  /** Which tab to open in the edit modal */
  selectedTab: EditTab
  /** Contact data (required - fetching at parent level) */
  contact: SpiAnsprechpartner | null | undefined
  /** Customer name for address modal default company field */
  customerName?: string
  /** Whether customer has flyer enabled (for catalogs modal) */
  customerHasFlyer?: boolean
  /** Callback to save the contact - parent handles the actual API call */
  onSave: (contact: SpiAnsprechpartner) => Promise<boolean>
  /** Disable the button */
  disabled?: boolean
  /** Auto-open modal on render (for address tab flow) */
  showOnRender?: boolean
  /** Callback when modal is cancelled */
  handleOnCancel?: (onSubmit?: boolean) => void
  /** Callback after successful save */
  onSuccess?: () => void
  /** Additional class name */
  className?: string
}

// ============================================
// Component
// ============================================

/**
 * EditContactButton - Button to open contact edit modal
 *
 * Opens the edit modal for a specific tab (data, notes, catalogs, address).
 * Uses atomic Dialog and modal content components.
 *
 * This is a presentational component. Data fetching should happen at the parent level.
 */
export function EditContactButton({
  selectedTab,
  contact,
  customerName,
  customerHasFlyer,
  onSave,
  disabled = false,
  showOnRender,
  handleOnCancel,
  onSuccess,
  className
}: EditContactButtonProps): JSX.Element | null {
  const [isOpen, setIsOpen] = React.useState(false)

  // Handle modal close
  const handleClose = useCallback(
    (onSubmit?: boolean) => {
      if (showOnRender) {
        handleOnCancel?.(onSubmit)
      }
      setIsOpen(false)
    },
    [showOnRender, handleOnCancel]
  )

  // Auto-open on render if showOnRender is true
  useEffect(() => {
    if (showOnRender && !isOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- opening modal based on external showOnRender prop
      setIsOpen(true)
    }
  }, [showOnRender, isOpen])

  if (!contact) {
    return null
  }

  // Render modal content based on selected tab
  const renderModalContent = (): JSX.Element | null => {
    if (!contact) return null

    switch (selectedTab) {
      case 'notes':
        return (
          <EditNoteModalContent handleClose={handleClose} contact={contact} onSave={onSave} onSuccess={onSuccess} />
        )
      case 'catalogs':
        return (
          <EditCatalogsModalContent
            handleClose={handleClose}
            contact={contact}
            customerHasFlyer={customerHasFlyer}
            onSave={onSave}
            onSuccess={onSuccess}
          />
        )
      case 'address':
        return (
          <EditAddressModalContent
            handleClose={handleClose}
            contact={contact}
            customerName={customerName}
            onSave={onSave}
            onSuccess={onSuccess}
          />
        )
      default:
        return (
          <EditDataModalContent handleClose={handleClose} contact={contact} onSave={onSave} onSuccess={onSuccess} />
        )
    }
  }

  return (
    <div className={cn('shrink-0', className)}>
      <Button
        variant='secondary'
        size='icon'
        disabled={disabled}
        onClick={() => setIsOpen(true)}
        className='sticky top-0'
        aria-label='Bearbeiten'
      >
        <Pencil className='h-4 w-4' />
      </Button>

      <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
        {renderModalContent()}
      </Dialog>
    </div>
  )
}
