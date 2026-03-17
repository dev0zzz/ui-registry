'use client'

import { useCallback, type JSX } from 'react'

import { cn } from '@/lib/utils'
import type { ContactService, ContactServiceType } from '@/api/dtos/contactService'
import { ServiceInfoRow } from './ServiceInfoRow'

// ============================================
// Constants
// ============================================

const SERVICE_DEFINITIONS: Array<{ type: ContactServiceType; label: string }> = [
  { type: 'Catalog', label: 'Katalog' },
  { type: 'Flyer', label: 'Aussender' },
  { type: 'HebeTech', label: 'Hebezeug' },
  { type: 'Kalibrieren', label: 'Kalibrieren' },
  { type: 'Drehmomentprüfung', label: 'Drehmomentprüfung' },
  { type: 'PSA', label: 'PSA' },
  { type: 'Elektrogeräte', label: 'Elektrogeräte' },
  { type: 'CT', label: 'CHECK+TRACK' },
  { type: 'Automaten', label: 'Automaten' },
  { type: 'WebShop', label: 'Webshop angesprochen' }
]

// ============================================
// Types
// ============================================

export interface ServicesTableProps {
  /** Array of contact services */
  services: ContactService[]
  /** Whether customer has flyer enabled (for warning display) */
  customerHasFlyer?: boolean
  /** Additional class name */
  className?: string
}

// ============================================
// Component
// ============================================

/**
 * ServicesTable - Table showing all services for a contact
 *
 * Displays service status (enabled/disabled) with check/x icons.
 * Shows warning for Flyer service if customer has flyer disabled.
 */
export function ServicesTable({ services, customerHasFlyer = true, className }: ServicesTableProps): JSX.Element {
  // Get service by type
  const getService = useCallback(
    (type: ContactServiceType): ContactService | undefined => {
      return services.find((service) => service.type === type)
    },
    [services]
  )

  return (
    <div className={cn('flex flex-col max-w-72 w-full', className)}>
      <table className='table-fixed'>
        <thead className='z-10'>
          <tr>
            <th className='w-12'></th>
            <th className='text-left font-semibold'>Leistung</th>
          </tr>
        </thead>
        <tbody>
          {SERVICE_DEFINITIONS.map(({ type, label }) => {
            const service = getService(type)
            const showWarning = type === 'Flyer' && !customerHasFlyer && service?.enabled

            return <ServiceInfoRow key={type} label={label} service={service} showWarning={showWarning} />
          })}
        </tbody>
      </table>
    </div>
  )
}
