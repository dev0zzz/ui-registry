'use client'

import { useEffect, useMemo, useState, type JSX } from 'react'
import { ExternalLink, Heart, Mail, Phone, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ContactDetailDto, SupplierContactDto } from '@/api/dtos/supplierContactDto'
import { formatDate } from '@/utilities/date'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/atomic/atoms/Card'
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

export interface SupplierContactsCardProps {
  /** Supplier contacts data to display */
  contacts?: SupplierContactDto[] | null
  /** Loading state (controlled externally) */
  isLoading?: boolean
  /** Additional class name */
  className?: string
  /** Compact display mode */
  compact?: boolean
}

function getIcon(type: string): LucideIcon {
  const lowerType = type.toLowerCase()
  if (lowerType.includes('mail')) return Mail
  if (lowerType.includes('tel') || lowerType.includes('fax')) return Phone
  return ExternalLink
}

function getHref(detail: ContactDetailDto): string {
  const type = detail.type.toLowerCase()
  if (type.includes('tel') || type.includes('fax')) {
    return `tel:${detail.value}`
  }
  if (type.includes('mail')) {
    return `mailto:${detail.value}`
  }
  return detail.value.startsWith('http') ? detail.value : `https://${detail.value}`
}

interface ContactDetailsProps {
  contact: SupplierContactDto
}

function ContactDetails({ contact }: ContactDetailsProps): JSX.Element {
  const lastUpdatedAt = useMemo(() => {
    const lastUpdated = contact.lastUpdatedAt
    const detailLastUpdated = contact.detailLastUpdatedAt
    if (!lastUpdated && !detailLastUpdated) return null
    if (lastUpdated && detailLastUpdated) {
      return lastUpdated > detailLastUpdated ? lastUpdated : detailLastUpdated
    }
    return lastUpdated ?? detailLastUpdated
  }, [contact])

  return (
    <div className='flex flex-col gap-2 text-sm'>
      <div className='flex items-center gap-2'>
        <span className='text-muted-foreground'>Name:</span>
        <span className='font-semibold flex items-center gap-1'>
          {contact.name}
          {contact.isMainContactPerson && <Heart className='h-4 w-4 text-primary fill-primary' />}
        </span>
      </div>

      <div className='flex items-center gap-2'>
        <span className='text-muted-foreground'>Funktion:</span>
        <span className='font-semibold'>{contact.department || '–'}</span>
      </div>

      {contact.contactDetails.map((detail) => {
        const Icon = getIcon(detail.type)
        return (
          <div key={detail.type} className='flex items-center gap-2'>
            <span className='text-muted-foreground'>{detail.type}:</span>
            <a
              href={getHref(detail)}
              target='_blank'
              rel='noopener noreferrer'
              className='font-semibold text-primary hover:underline inline-flex items-center gap-1'
            >
              {detail.value}
              <Icon className='h-4 w-4' />
            </a>
          </div>
        )
      })}

      {/* Timestamps */}
      <div className='flex gap-4 mt-3 pt-2 border-t border-border text-xs text-muted-foreground'>
        {contact.createdAt && <span>Angelegt am: {formatDate(contact.createdAt)}</span>}
        {lastUpdatedAt && <span>Geändert am: {formatDate(lastUpdatedAt)}</span>}
      </div>
    </div>
  )
}

/**
 * SupplierContactsCard - Displays supplier contact information
 *
 * Pure presentational molecule that receives contact data as props.
 * Data fetching should be done in the parent component.
 *
 * @example
 * ```tsx
 * <SupplierContactsCard
 *   contacts={contactsData}
 *   isLoading={isLoadingContacts}
 * />
 * ```
 */
export function SupplierContactsCard({
  contacts,
  isLoading = false,
  className,
  compact = false
}: SupplierContactsCardProps): JSX.Element {
  const [selectedContactId, setSelectedContactId] = useState<string>('')

  useEffect(() => {
    if (contacts && contacts.length > 0 && !selectedContactId) {
      const mainContact = contacts.find((c) => c.isMainContactPerson)
      // eslint-disable-next-line react-hooks/set-state-in-effect -- initializing selection from async contacts data
      setSelectedContactId((mainContact ?? contacts[0]).id)
    }
  }, [contacts, selectedContactId])

  const selectedContact = useMemo(() => {
    return contacts?.find((c) => c.id === selectedContactId)
  }, [contacts, selectedContactId])

  if (isLoading) {
    return (
      <Card className={cn(compact ? 'h-32' : 'min-h-64', className)}>
        <div className={cn('flex items-center justify-center h-full', compact ? 'h-32' : 'min-h-64')}>
          <Spinner size='lg' />
        </div>
      </Card>
    )
  }

  if (!contacts || contacts.length === 0) {
    return (
      <Card className={cn(compact ? '' : 'min-h-64', className)}>
        <CardHeader className='pb-2'>
          <CardTitle className='text-xs font-medium uppercase tracking-wider text-muted-foreground'>
            Kontaktinformation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <span className='text-sm text-muted-foreground'>Keine Kontaktdaten gefunden</span>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={cn(compact ? '' : 'min-h-64', className)}>
      <CardHeader className='pb-2'>
        <CardTitle className='text-xs font-medium uppercase tracking-wider text-muted-foreground'>
          Kontaktinformation
        </CardTitle>
      </CardHeader>
      <CardContent className='flex flex-col gap-3'>
        {contacts.length > 1 && (
          <Select value={selectedContactId} onValueChange={setSelectedContactId}>
            <SelectTrigger className='w-full'>
              <SelectValue placeholder='Kontaktperson auswählen' />
            </SelectTrigger>
            <SelectContent>
              {contacts.map((contact) => (
                <SelectItem key={contact.id} value={contact.id}>
                  <span className='flex items-center gap-2'>
                    {contact.name}
                    {contact.isMainContactPerson && <Heart className='h-3 w-3 text-primary fill-primary' />}
                    {contact.department && (
                      <span className='text-muted-foreground text-xs'>({contact.department})</span>
                    )}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {selectedContact && <ContactDetails contact={selectedContact} />}
      </CardContent>
    </Card>
  )
}
