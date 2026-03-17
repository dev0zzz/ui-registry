'use client'

import type { JSX } from 'react'
import { CreditCard } from 'lucide-react'
import { InfoChip, type InfoChipProps } from '@/components/atomic/molecules/InfoChip'

// ============================================
// Types
// ============================================

/**
 * Payment conditions data structure
 * Matches the common pattern used in Contract and Offer details
 */
export interface PaymentConditions {
  /** Rechnungsart (invoice type) */
  type?: string
  /** Zahlungsbedingung (payment condition) - main display value */
  condition?: string
  /** Zahlungsart (payment method) */
  paymentType?: string
}

export interface PaymentConditionsChipProps
  extends Omit<InfoChipProps, 'label' | 'value' | 'icon' | 'showInfoIcon' | 'popoverContent'> {
  /** Payment conditions data */
  payment: PaymentConditions
  /** Label displayed in the chip (default: "Zahlung") */
  label?: string
}

// ============================================
// Component
// ============================================

/**
 * PaymentConditionsChip - Displays payment conditions as a compact InfoChip
 *
 * Encapsulates the common pattern of displaying payment conditions with:
 * - CreditCard icon
 * - Condition as main value
 * - Popover with full details (type, condition, paymentType)
 *
 * @example
 * ```tsx
 * <PaymentConditionsChip
 *   payment={{
 *     type: "Sammelrechnung",
 *     condition: "30T Netto",
 *     paymentType: "Banküberweisung"
 *   }}
 * />
 * ```
 */
function PaymentConditionsChip({
  payment,
  label = 'Zahlung',
  variant = 'outline',
  ...props
}: PaymentConditionsChipProps): JSX.Element | null {
  if (!payment.condition) {
    return null
  }

  const hasPopoverData = !!(payment.type || payment.paymentType)

  // Popover content with payment details
  const popoverContent = hasPopoverData ? (
    <div className='px-2 py-2 flex flex-col gap-1 text-xs'>
      {payment.type && (
        <p>
          <span className='text-muted-foreground'>Rechnungsart:</span>{' '}
          <span className='font-semibold'>{payment.type}</span>
        </p>
      )}
      <p>
        <span className='text-muted-foreground'>Bedingung:</span>{' '}
        <span className='font-semibold'>{payment.condition}</span>
      </p>
      {payment.paymentType && (
        <p>
          <span className='text-muted-foreground'>Zahlungsart:</span>{' '}
          <span className='font-semibold'>{payment.paymentType}</span>
        </p>
      )}
    </div>
  ) : undefined

  return (
    <InfoChip
      label={label}
      value={payment.condition}
      icon={CreditCard}
      variant={variant}
      showInfoIcon={hasPopoverData}
      popoverContent={popoverContent}
      {...props}
    />
  )
}

PaymentConditionsChip.displayName = 'PaymentConditionsChip'

export { PaymentConditionsChip }
