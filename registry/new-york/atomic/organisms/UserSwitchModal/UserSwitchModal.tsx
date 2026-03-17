'use client'

import { useCallback, useState, type JSX } from 'react'

import type { UserDtoSimple } from '@/api/dtos'
import { Button } from '@/components/atomic/atoms/Button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/atomic/atoms/Dialog'
import { UserAutocomplete } from '@/components/atomic/molecules/UserAutocomplete'

export interface UserSwitchModalProps {
  isOpen: boolean
  onClose: () => void
  onSwitchUser: (email: string) => void
  isAlternateIdentity?: boolean
  /** Users data (required - fetching at page/template level) */
  users: UserDtoSimple[] | undefined
  /** Loading state for users data */
  isLoadingUsers?: boolean
}

function UserSwitchModal({
  isOpen,
  onClose,
  onSwitchUser,
  isAlternateIdentity = false,
  users,
  isLoadingUsers = false
}: UserSwitchModalProps): JSX.Element {
  const [selectedKey, setSelectedKey] = useState<string | undefined>(undefined)

  const handleConfirm = useCallback(() => {
    if (selectedKey) {
      onSwitchUser(selectedKey)
      setSelectedKey(undefined)
    }
  }, [selectedKey, onSwitchUser])

  const handleClose = useCallback(() => {
    setSelectedKey(undefined)
    onClose()
  }, [onClose])

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className='max-w-md bg-card'>
        <DialogHeader className='border-b border-border pb-4'>
          <DialogTitle className='heading-2'>
            {isAlternateIdentity ? 'Benutzer zurücksetzen' : 'User wechseln'}
          </DialogTitle>
        </DialogHeader>
        <div className='py-6'>
          <UserAutocomplete
            users={users}
            isLoading={isLoadingUsers}
            onSelectionChange={setSelectedKey}
            keyValue='mail'
            value={selectedKey}
          />
        </div>
        <DialogFooter>
          <Button variant='ghost' onClick={handleClose}>
            Abbrechen
          </Button>
          <Button onClick={handleConfirm} disabled={!selectedKey}>
            Wechseln
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

UserSwitchModal.displayName = 'UserSwitchModal'

export { UserSwitchModal }
