'use client'

import type { JSX } from 'react'

import { cn } from '@/lib/utils'
import type { CustomerDto } from '@/api/dtos/customerDto'
import type { SKlktDto } from '@/api/dtos/sKlktDto'
import type { CompanyGroupDto } from '@/api/dtos/companyGroupDto'
import type { UserContactInformationDto } from '@/api/services/employee/users.service'

// Atomic components
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/atomic/atoms/Accordion'
import { CopyableText } from '@/components/atomic/atoms/CopyableText'
import { ConfirmableSwitch } from '@/components/atomic/molecules/ConfirmableSwitch'
import { LabelBoolean } from '@/components/atomic/molecules/LabelBoolean'
import { LinkWithIcon } from '@/components/atomic/molecules/LinkWithIcon'
import { EmployeeInfoCard } from '@/components/atomic/molecules/EmployeeInfoCard'
import { CustomerGroupCard } from '@/components/atomic/molecules/CustomerGroupCard'
import { PaymentInfoCard } from '@/components/atomic/molecules/PaymentInfoCard'

// ============================================
// Types
// ============================================

/** Props for presentational CustomerHeading (no data fetching) */
export interface CustomerHeadingProps {
  /** Customer data to display */
  customer: CustomerDto
  /** Additional class name */
  className?: string
  /** ADM employee data */
  admEmployee?: UserContactInformationDto | null
  /** ADM loading state */
  admLoading?: boolean
  /** IDM employee data */
  idmEmployee?: UserContactInformationDto | null
  /** IDM loading state */
  idmLoading?: boolean
  /** Payment data */
  paymentData?: SKlktDto | null
  /** Payment loading state */
  paymentLoading?: boolean
  /** Company group data */
  groupData?: CompanyGroupDto | null
  /** Group loading state */
  groupLoading?: boolean
  /** Whether customer has Welcome10 coupon */
  hasWelcome10?: boolean
  /** Callback when company flyer toggle is changed */
  onToggleCompanyFlyer?: () => Promise<void>
  /** Callback when company bonus toggle is changed */
  onToggleCompanyBonus?: () => Promise<void>
}

// ============================================
// Component
// ============================================

/**
 * CustomerHeading - Expandable customer header with key information
 *
 * Displays customer name, address, and key settings in a collapsible accordion.
 * Expanded view shows:
 * - ADM and IDM employee cards
 * - Company group information
 * - Payment details
 *
 * This is a presentational component. Data fetching should happen at the Page level.
 *
 * Features:
 * - Toggle switches for company-wide flyer and bonus settings
 * - Welcome10 coupon status indicator
 * - Link to unfulfilled positions
 *
 * @example
 * ```tsx
 * // Presentational (data from parent)
 * <CustomerHeading
 *   customer={customer}
 *   admEmployee={admData}
 *   paymentData={paymentData}
 *   onToggleCompanyFlyer={handleFlyer}
 * />
 *
 * // Self-fetching
 * <CustomerHeadingWithData customer={customer} />
 * ```
 */
export function CustomerHeading({
  customer,
  className,
  admEmployee,
  admLoading = false,
  idmEmployee,
  idmLoading = false,
  paymentData,
  paymentLoading = false,
  groupData,
  groupLoading = false,
  hasWelcome10 = false,
  onToggleCompanyFlyer,
  onToggleCompanyBonus
}: CustomerHeadingProps): JSX.Element {
  // Build address string
  const addressParts = [customer.street, customer.postalCode, customer.city].filter(Boolean)
  const addressString = addressParts.join(', ')

  return (
    <div className={cn('flex flex-col justify-between items-start', className)}>
      <Accordion type='single' collapsible className='w-full'>
        <AccordionItem value='customer-info' className='border-0'>
          <AccordionTrigger
            className={cn(
              'py-3 px-4 rounded-lg border border-border w-full',
              'hover:bg-muted/50 transition-colors duration-200',
              '[&[data-state=open]]:rounded-b-none'
            )}
          >
            <div className='flex gap-4 justify-between items-end flex-wrap flex-1 text-left'>
              {/* Left: Customer Info */}
              <div className='flex flex-col gap-3'>
                {/* Name */}
                <h1 className='text-2xl font-semibold'>{customer.customerName}</h1>

                {/* ID & Address */}
                <div>
                  <p className='text-lg'>
                    <CopyableText className='font-medium'>{customer.id}</CopyableText>
                    {addressString && (
                      <>
                        {' | '}
                        {addressString}
                      </>
                    )}
                  </p>
                </div>

                {/* Toggles & Status */}
                <div className='flex gap-6 flex-wrap'>
                  {onToggleCompanyFlyer && (
                    <ConfirmableSwitch
                      label='Aussender firmenweit'
                      checked={customer.settings.isFlyerEnabled}
                      onCheckedChange={onToggleCompanyFlyer}
                      needConfirmation
                    />
                  )}
                  {onToggleCompanyBonus && (
                    <ConfirmableSwitch
                      label='3% Shop Rückvergütung'
                      checked={customer.settings.newBonus}
                      onCheckedChange={onToggleCompanyBonus}
                      needConfirmation
                    />
                  )}
                  <LabelBoolean label='Welcome10 Gutschein' value={hasWelcome10} />
                </div>
              </div>

              {/* Right: Link to unfulfilled positions */}
              <div>
                <LinkWithIcon
                  href={`/contracts?activeTab=positions&status=Nicht+Fakturiert&customerId=${customer.id}`}
                  variant='default'
                >
                  Nicht fakturierte Positionen
                </LinkWithIcon>
              </div>
            </div>
          </AccordionTrigger>
          <AccordionContent className='pt-4 pb-0 px-0'>
            {/* Expanded Content: Info Cards Grid */}
            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
              <EmployeeInfoCard id={customer.adm} type='ADM' employee={admEmployee} isLoading={admLoading} />
              <EmployeeInfoCard id={customer.idm} type='IDM' employee={idmEmployee} isLoading={idmLoading} />
              <CustomerGroupCard group={groupData} isLoading={groupLoading} />
              <PaymentInfoCard
                paymentData={paymentData}
                priceListNr={customer.priceListNr}
                isLoading={paymentLoading}
              />
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  )
}
