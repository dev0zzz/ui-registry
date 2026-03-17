'use client'

import { Fragment, useEffect, useMemo, useState, type JSX } from 'react'
import { FileText } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/atomic/atoms/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/atomic/atoms/Card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/atomic/atoms/Dialog'
import {
  SelectContent,
  SelectItem,
  SelectRoot as Select,
  SelectTrigger,
  SelectValue
} from '@/components/atomic/atoms/Select'
import { Spinner } from '@/components/atomic/atoms/Spinner'

// ============================================
// Types
// ============================================

export interface AddressItem {
  /** Unique identifier for the address */
  id: string
  /** Optional note text for this address */
  note?: string | null
}

export interface AddressField {
  /** Field key from AddressItem */
  key: string
  /** Display label */
  label: string
  /** Whether to hide when value is empty */
  hideEmpty?: boolean
}

export interface SelectableAddressCardProps<T extends AddressItem> {
  /** Card title */
  title: string
  /** List of addresses to display */
  addresses?: T[]
  /** Loading state */
  isLoading?: boolean
  /** Additional class name */
  className?: string
  /** Compact mode */
  compact?: boolean
  /** Empty state message */
  emptyMessage?: string
  /** Fields to display for each address */
  fields: AddressField[]
  /** Function to get display label for select dropdown */
  getAddressLabel?: (address: T) => string
  /** Default selection strategy: 'first' or 'second' (second if available) */
  defaultSelection?: 'first' | 'second'
  /** Dialog title for note modal */
  noteDialogTitle?: (address: T) => string
  /** Select placeholder */
  selectPlaceholder?: string
}

// ============================================
// Internal Components
// ============================================

interface AddressDisplayProps<T extends AddressItem> {
  address: T
  fields: AddressField[]
}

function AddressDisplay<T extends AddressItem>({ address, fields }: AddressDisplayProps<T>): JSX.Element {
  return (
    <div className='flex flex-col gap-1 text-sm'>
      {fields.map((field) => {
        const value = (address as Record<string, unknown>)[field.key]
        const displayValue = value != null && value !== '' ? String(value) : null

        if (field.hideEmpty && !displayValue) {
          return null
        }

        return (
          <div key={field.key} className='flex gap-2'>
            <span className='font-semibold text-muted-foreground w-16'>{field.label}:</span>
            <span>{displayValue || '—'}</span>
          </div>
        )
      })}
    </div>
  )
}

interface NoteModalProps {
  addressId: string
  note: string
  dialogTitle: string
}

function NoteModal({ addressId, note, dialogTitle }: NoteModalProps): JSX.Element {
  const noteLines = note.split('\n')
  const formattedNote = noteLines.map((line, index) => (
    <Fragment key={index}>
      {line}
      {index < noteLines.length - 1 && <br />}
    </Fragment>
  ))

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant='ghost' size='icon' className='h-6 w-6'>
          <FileText className='h-4 w-4' />
        </Button>
      </DialogTrigger>
      <DialogContent className='max-w-3xl'>
        <DialogHeader>
          <DialogTitle>
            {dialogTitle} - {addressId}
          </DialogTitle>
        </DialogHeader>
        <div className='break-words text-sm'>{formattedNote}</div>
      </DialogContent>
    </Dialog>
  )
}

// ============================================
// Component
// ============================================

/**
 * SelectableAddressCard - Generic card for displaying selectable addresses
 *
 * Displays a list of addresses with a dropdown selector when multiple addresses exist.
 * Supports notes display via modal dialog.
 *
 * @example
 * ```tsx
 * <SelectableAddressCard
 *   title="Warenempfänger"
 *   addresses={deliveryAddresses}
 *   fields={[
 *     { key: 'title', label: 'Firma' },
 *     { key: 'address', label: 'Straße' },
 *     { key: 'postalCode', label: 'PLZ' },
 *     { key: 'city', label: 'Ort' },
 *     { key: 'country', label: 'Land', hideEmpty: true },
 *   ]}
 *   getAddressLabel={(addr) => addr.id}
 *   noteDialogTitle={(addr) => `Empfängernotiz`}
 * />
 * ```
 */
export function SelectableAddressCard<T extends AddressItem>({
  title,
  addresses,
  isLoading = false,
  className,
  compact = false,
  emptyMessage = 'Keine Daten vorhanden',
  fields,
  getAddressLabel = (addr) => addr.id,
  defaultSelection = 'second',
  noteDialogTitle = () => 'Notiz',
  selectPlaceholder = 'Auswählen'
}: SelectableAddressCardProps<T>): JSX.Element {
  const [selectedAddressId, setSelectedAddressId] = useState<string>('')

  const selectedAddress = useMemo(() => {
    return addresses?.find((address) => address.id === selectedAddressId)
  }, [addresses, selectedAddressId])

  useEffect(() => {
    if (addresses && addresses.length > 0) {
      const defaultId =
        defaultSelection === 'second' && addresses.length > 1 ? addresses[1]?.id || addresses[0].id : addresses[0].id
      setSelectedAddressId(defaultId)
    }
  }, [addresses, defaultSelection])

  if (isLoading) {
    return (
      <Card className={cn('flex items-center justify-center', compact ? 'h-32' : 'min-h-64', className)}>
        <Spinner size='sm' />
      </Card>
    )
  }

  return (
    <Card className={cn(compact ? '' : 'min-h-64', className)}>
      <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
        <CardTitle className='text-xs font-medium uppercase tracking-wider text-muted-foreground'>{title}</CardTitle>
        {selectedAddress?.note && (
          <NoteModal
            addressId={selectedAddress.id}
            note={selectedAddress.note}
            dialogTitle={noteDialogTitle(selectedAddress)}
          />
        )}
      </CardHeader>
      <CardContent className='space-y-4'>
        {addresses && addresses.length > 1 && (
          <Select value={selectedAddressId} onValueChange={setSelectedAddressId}>
            <SelectTrigger className='w-full'>
              <SelectValue placeholder={selectPlaceholder} />
            </SelectTrigger>
            <SelectContent>
              {addresses.map((address) => (
                <SelectItem key={address.id} value={address.id}>
                  {getAddressLabel(address)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {selectedAddress ? (
          <AddressDisplay address={selectedAddress} fields={fields} />
        ) : (
          <div className='text-sm text-muted-foreground'>{emptyMessage}</div>
        )}
      </CardContent>
    </Card>
  )
}

SelectableAddressCard.displayName = 'SelectableAddressCard'
