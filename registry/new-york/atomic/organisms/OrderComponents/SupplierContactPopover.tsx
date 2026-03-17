'use client'

import * as React from 'react'
import { useMemo, useCallback } from 'react'
import { Info, Mail, Phone, ExternalLink, Heart, LucideIcon } from 'lucide-react'

// API Types
import type { SupplierContactDto, ContactDetailDto } from '@/api/dtos/supplierContactDto'

// Atomic Components
import { Button } from '@/components/atomic/atoms/Button'
import { PopoverRoot as Popover, PopoverContent, PopoverTrigger } from '@/components/atomic/atoms/Popover'

// Utilities
import { formatDate } from '@/utilities/date'

// ============================================
// Types
// ============================================

export interface SupplierContactPopoverProps {
  contact: SupplierContactDto
}

// ============================================
// Helper Functions
// ============================================

const getIcon = (type: string): LucideIcon => {
  const lowerType = type.toLowerCase()
  if (lowerType.includes('mail')) return Mail
  if (lowerType.includes('tel') || lowerType.includes('fax')) return Phone
  return ExternalLink
}

const getPrefix = (detail: ContactDetailDto): string => {
  const type = detail.type.toLowerCase()
  if (type.includes('tel') || type.includes('fax')) return 'tel:'
  if (type.includes('mail')) return 'mailto:'
  return 'https://'
}

const formattedUrl = (prefix: string, url: string): string => {
  if (prefix === 'https://') {
    return url.startsWith('http') ? url : prefix + url
  }
  return (prefix + url).replaceAll('https://https://', 'https://').replaceAll('http://https://', 'https://')
}

// ============================================
// Component
// ============================================

export function SupplierContactPopover({ contact }: SupplierContactPopoverProps): React.JSX.Element {
  const renderLink = useCallback((detail: ContactDetailDto) => {
    const prefix = getPrefix(detail)
    const IconComponent = getIcon(detail.type)
    return (
      <a
        href={formattedUrl(prefix, detail.value)}
        target='_blank'
        rel='noopener noreferrer'
        className='text-foreground text-sm inline-flex items-center hover:text-primary transition-colors'
      >
        {detail.value}
        <IconComponent size={14} className='ml-2 text-primary' />
      </a>
    )
  }, [])

  const lastUpdatedAt = useMemo(() => {
    const lastUpdated = contact?.lastUpdatedAt
    const detailLastUpdated = contact?.detailLastUpdatedAt
    if (!lastUpdated && !detailLastUpdated) return ''
    if (!contact) return ''
    if (lastUpdated && detailLastUpdated) {
      return lastUpdated > detailLastUpdated ? lastUpdated : detailLastUpdated
    }
    return lastUpdated ?? detailLastUpdated
  }, [contact])

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant='ghost' size='sm' className='h-5 w-5 p-0 min-w-0'>
          <Info className='h-4 w-4 text-primary' />
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-80' align='start'>
        <div className='flex flex-col gap-2'>
          {/* Name */}
          <div className='flex gap-1 text-sm'>
            <span className='text-muted-foreground'>Name:</span>
            <span className='font-semibold flex items-center gap-1'>
              {contact.name}
              {contact.isMainContactPerson && <Heart size={14} className='text-primary fill-primary' />}
            </span>
          </div>

          {/* Department/Function */}
          <div className='flex gap-1 text-sm'>
            <span className='text-muted-foreground'>Funktion:</span>
            <span className='font-semibold'>
              {contact.department ?? <span className='text-muted-foreground'>–</span>}
            </span>
          </div>

          {/* Contact Details */}
          {contact.contactDetails.map((contactDetail) => (
            <div key={contactDetail.type} className='flex gap-1 text-sm'>
              <span className='text-muted-foreground'>{contactDetail.type}:</span>
              {renderLink(contactDetail)}
            </div>
          ))}

          {/* Timestamps */}
          <div className='flex gap-4 mt-2 text-xs text-muted-foreground border-t pt-2'>
            {contact.createdAt && <span>Angelegt am: {formatDate(contact.createdAt)}</span>}
            {lastUpdatedAt && <span>Geändert am: {formatDate(lastUpdatedAt)}</span>}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
