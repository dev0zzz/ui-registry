'use client'

import type { JSX } from 'react'
import { Check, X, AlertTriangle, Info } from 'lucide-react'

import { Tooltip } from '@/components/atomic/atoms/Tooltip'
import { cn } from '@/lib/utils'
import { formatDate } from '@/utilities/date'
import type { ContactService } from '@/api/dtos/contactService'

// ============================================
// Types
// ============================================

export interface ServiceInfoRowProps {
  /** Service label to display */
  label: string
  /** Service data */
  service?: ContactService
  /** Show warning icon instead of boolean */
  showWarning?: boolean
  /** Additional class name */
  className?: string
}

// ============================================
// Component
// ============================================

/**
 * ServiceInfoRow - Table row displaying a service with boolean indicator
 *
 * Shows a service name with a check/x icon indicating if it's enabled.
 * Optionally shows a warning icon and last updated info tooltip.
 */
export function ServiceInfoRow({ label, service, showWarning = false, className }: ServiceInfoRowProps): JSX.Element {
  const isActive = service?.enabled ?? false

  return (
    <tr className={cn('h-8', className)}>
      {/* Status Icon */}
      <td className='pt-2 flex items-center justify-center'>
        {showWarning ? (
          <Tooltip content='Aussender Firmenweit deaktiviert'>
            <button className='cursor-pointer text-warning' aria-label='Aussender firmenweit Warnung'>
              <AlertTriangle className='h-5 w-5' />
            </button>
          </Tooltip>
        ) : (
          <div
            className={cn(
              'flex items-center justify-center rounded-full w-5 h-5 border',
              isActive ? 'border-success text-success' : 'border-muted-foreground/30 text-muted-foreground/30'
            )}
          >
            {isActive ? <Check className='h-3 w-3' strokeWidth={3} /> : <X className='h-3 w-3' strokeWidth={3} />}
          </div>
        )}
      </td>

      {/* Label */}
      <td className='align-middle pr-4'>{label}</td>

      {/* Last Updated Info */}
      {service?.lastUpdatedOn && (
        <td>
          <Tooltip
            content={
              <div className='flex flex-col gap-1 text-sm'>
                <span>Geändert am: {formatDate(service.lastUpdatedOn)}</span>
                {service.lastUpdatedBy && <span>von: {service.lastUpdatedBy}</span>}
              </div>
            }
          >
            <button className='cursor-pointer p-1' aria-label='Bearbeitungsinfo'>
              <Info className='h-4 w-4 text-muted-foreground' />
            </button>
          </Tooltip>
        </td>
      )}
    </tr>
  )
}
