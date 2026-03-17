'use client'

import type { JSX } from 'react'

import { InfoCard } from '@/components/atomic/molecules/InfoCard'
import { LabelValue } from '@/components/atomic/molecules/LabelValue'
import { cn } from '@/lib/utils'
import type { SKlktDto } from '@/api/dtos/sKlktDto'

// ============================================
// Types
// ============================================

export interface PaymentInfoCardProps {
  /** Payment data to display */
  paymentData: SKlktDto | null | undefined
  /** Optional price list number */
  priceListNr?: string
  /** Whether data is currently loading */
  isLoading?: boolean
  /** Additional class name */
  className?: string
}

export interface PaymentInfoContentProps {
  /** Payment data */
  paymentData: SKlktDto
  /** Optional price list number */
  priceListNr?: string
  /** Additional class name */
  className?: string
}

// ============================================
// Helper Functions
// ============================================

/**
 * Renders the payment terms string
 */
function formatPaymentTerms(data: SKlktDto): string {
  const { klktTage1, klktSkonto1, klktTage2, klktSkonto2, klktTagenetto } = data

  // First discount option
  if (klktTage1 && klktTage1 !== 0 && klktSkonto1 && klktSkonto1 !== 0) {
    return `${klktTage1} Tage ${klktSkonto1}% ${klktTagenetto} Tage Netto`
  }

  // Second discount option
  if (klktTage2 && klktTage2 !== 0 && klktSkonto2 && klktSkonto2 !== 0) {
    return `${klktTage2} Tage ${klktSkonto2}% ${klktTagenetto} Tage Netto`
  }

  // Default: just net days
  return `${klktTagenetto} Tage Netto`
}

/**
 * Formats the credit limit
 */
function formatCreditLimit(data: SKlktDto): string {
  if (!data.klktKredlim) return '–'
  return `${data.klktKredlim.toLocaleString('de-AT')} Netto`
}

// ============================================
// PaymentInfoContent - Pure Display Component
// ============================================

/**
 * PaymentInfoContent - Displays payment information
 *
 * Pure display component that renders payment data without data fetching.
 *
 * @example
 * ```tsx
 * <PaymentInfoContent paymentData={data} priceListNr="A1" />
 * ```
 */
export function PaymentInfoContent({ paymentData, priceListNr, className }: PaymentInfoContentProps): JSX.Element {
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <LabelValue label='Zahlung' value={formatPaymentTerms(paymentData)} />
      <LabelValue label='Kreditlimit' value={formatCreditLimit(paymentData)} />
      {priceListNr && <LabelValue label='Preisliste' value={priceListNr} />}
    </div>
  )
}

// ============================================
// PaymentInfoCard - Presentational Component
// ============================================

/**
 * PaymentInfoCard - Displays payment info in a card
 *
 * Pure presentational component that displays payment data in an InfoCard.
 * Data fetching should happen in the parent component (page.tsx or organism).
 *
 * @example
 * ```tsx
 * // In a page or organism that fetches the data:
 * const { data: paymentData, isLoading } = usePaymentData(customerId)
 *
 * <PaymentInfoCard
 *   paymentData={paymentData}
 *   priceListNr="A1"
 *   isLoading={isLoading}
 * />
 * ```
 */
export function PaymentInfoCard({
  paymentData,
  priceListNr,
  isLoading = false,
  className
}: PaymentInfoCardProps): JSX.Element {
  return (
    <InfoCard header='Zahlungsdetails' headerStyle='filled' className={className} loading={isLoading}>
      {paymentData ? (
        <PaymentInfoContent paymentData={paymentData} priceListNr={priceListNr} />
      ) : (
        <div className='text-sm text-muted-foreground'>Keine Zahlungsinformationen gefunden</div>
      )}
    </InfoCard>
  )
}
