'use client'

import * as React from 'react'
import { ExternalLink } from 'lucide-react'

// API & Types
import type { ShippingInfoDto } from '@/api/dtos/shippingInfoDto'

// Atomic Components
import { Button } from '@/components/atomic/atoms/Button'
import { Spinner } from '@/components/atomic/atoms/Spinner'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/atomic/atoms/Dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/atomic/atoms/Table'

// Utilities
import { formatDateWithTime } from '@/utilities/date'
import { formatPrice } from '@/utilities/format'

// ============================================
// Tracking Info Helper
// ============================================

const getTrackingUrl = (provider: string, trackingNumber: string): string | null => {
  const providerLower = provider?.toLowerCase() || ''

  if (providerLower.includes('dpd')) {
    return `https://tracking.dpd.de/parcelstatus?query=${trackingNumber}&locale=de_AT`
  }
  if (providerLower.includes('post') || providerLower.includes('österreich')) {
    return `https://www.post.at/sv/sendungssuche?snr=${trackingNumber}`
  }
  if (providerLower.includes('gls')) {
    return `https://gls-group.eu/AT/de/paketverfolgung?match=${trackingNumber}`
  }
  if (providerLower.includes('ups')) {
    return `https://www.ups.com/track?loc=de_AT&tracknum=${trackingNumber}`
  }
  if (providerLower.includes('dhl')) {
    return `https://www.dhl.com/at-de/home/tracking/tracking-parcel.html?submit=1&tracking-id=${trackingNumber}`
  }

  return null
}

// ============================================
// Types
// ============================================

export interface ContractShippingModalProps {
  /** Contract ID for display */
  contractId: string
  /** Whether the modal is open */
  open: boolean
  /** Callback when modal open state changes */
  onOpenChange: (open: boolean) => void
  /** Shipping data to display */
  shippingData: ShippingInfoDto[]
  /** Loading state */
  isLoading: boolean
  /** Error state */
  error: Error | null
}

// ============================================
// Component
// ============================================

export function ContractShippingModal({
  contractId,
  open,
  onOpenChange,
  shippingData,
  isLoading,
  error
}: ContractShippingModalProps): React.JSX.Element {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-5xl'>
        <DialogHeader>
          <DialogTitle>Versandinfo</DialogTitle>
          <DialogDescription>Sendungsverfolgung für Auftrag {contractId}</DialogDescription>
        </DialogHeader>

        <div className='min-h-40'>
          {isLoading ? (
            <div className='flex items-center justify-center h-40'>
              <Spinner size='lg' />
            </div>
          ) : error ? (
            <p className='text-destructive'>Fehler beim Laden der Daten</p>
          ) : !shippingData || shippingData.length === 0 ? (
            <p className='text-muted-foreground'>Keine Versanddaten vorhanden</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Lieferschein</TableHead>
                  <TableHead>Versand am</TableHead>
                  <TableHead>Art</TableHead>
                  <TableHead>Verpackung</TableHead>
                  <TableHead className='text-right'>Gewicht (kg)</TableHead>
                  <TableHead className='text-right'>Kosten</TableHead>
                  <TableHead>Sendungsnummer</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {shippingData.map((item) => {
                  const trackingUrl = getTrackingUrl(item.deliveryMethod, item.trackingNumber)

                  return (
                    <TableRow key={item.deliverySlipId}>
                      <TableCell>{item.deliverySlipId}</TableCell>
                      <TableCell>{formatDateWithTime(item.createdAt)}</TableCell>
                      <TableCell>{item.deliveryMethod}</TableCell>
                      <TableCell>{item.packageType}</TableCell>
                      <TableCell className='text-right'>{item.weight.toFixed(2)}</TableCell>
                      <TableCell className='text-right'>{formatPrice(item.costs)}</TableCell>
                      <TableCell>
                        {item.trackingNumber ? (
                          trackingUrl ? (
                            <a
                              href={trackingUrl}
                              target='_blank'
                              rel='noopener noreferrer'
                              className='text-primary hover:underline inline-flex items-center gap-1'
                            >
                              {item.trackingNumber}
                              <ExternalLink className='h-3 w-3' />
                            </a>
                          ) : (
                            <span>{item.trackingNumber}</span>
                          )
                        ) : (
                          <span className='text-muted-foreground'>–</span>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </div>

        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Schließen</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
