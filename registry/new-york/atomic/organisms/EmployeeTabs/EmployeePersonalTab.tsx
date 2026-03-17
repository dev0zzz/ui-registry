'use client'

import * as React from 'react'

// Hooks
import {
  usePersonalInfo,
  useEmployeeBankInfo,
  useEmployeeMiscInfo,
  useEmployeeAddressInfo,
  useEmployeeFamilyInfo
} from '@/hooks/employees'

// Atomic Components
import { Card, CardContent, CardHeader, CardTitle } from '@/components/atomic/atoms/Card'
import { Spinner } from '@/components/atomic/atoms/Spinner'

// Utilities
import { formatDate } from '@/utilities/date'

// ============================================
// Types
// ============================================

export interface EmployeePersonalTabProps {
  /** Employee ID */
  employeeId: string
}

// ============================================
// Helper Components
// ============================================

interface LabelValueProps {
  label: string
  value?: string | number | boolean | null
  /** For boolean display */
  booleanLabels?: { true: string; false: string }
}

function LabelValue({ label, value, booleanLabels }: LabelValueProps) {
  let displayValue: React.ReactNode = '–'

  if (value !== undefined && value !== null && value !== '') {
    if (typeof value === 'boolean') {
      displayValue = booleanLabels ? (value ? booleanLabels.true : booleanLabels.false) : value ? 'Ja' : 'Nein'
    } else {
      displayValue = String(value)
    }
  }

  return (
    <div className='flex gap-2 text-sm py-1'>
      <span className='font-medium text-muted-foreground min-w-32 shrink-0'>{label}:</span>
      <span className='break-words'>{displayValue}</span>
    </div>
  )
}

// ============================================
// Personal Card
// ============================================

function PersonalCard({ employeeId }: { employeeId: string }) {
  const { info, isLoading } = usePersonalInfo(employeeId)

  if (isLoading) {
    return (
      <Card className='min-h-64'>
        <div className='flex items-center justify-center h-full min-h-64'>
          <Spinner size='lg' />
        </div>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className='pb-2'>
        <CardTitle className='text-xs font-medium uppercase tracking-wider text-muted-foreground'>
          Persönliche Daten
        </CardTitle>
      </CardHeader>
      <CardContent className='space-y-1'>
        <LabelValue label='Titel' value={info?.title} />
        <LabelValue label='Vorname' value={info?.firstName} />
        <LabelValue label='Nachname' value={info?.lastName} />
        <LabelValue label='Geschlecht' value={info?.gender} />
        <LabelValue label='Geburtsdatum' value={info?.birthDate ? formatDate(info.birthDate) : undefined} />
        <LabelValue label='Personal E-Mail' value={info?.email} />
        <LabelValue label='Rufnummer' value={info?.phoneNumber} />
        <LabelValue label='Staatsangehörigkeit' value={info?.citizenship} />
        <LabelValue label='Geburtsort' value={info?.cityOfBirth} />
        <LabelValue label='Geburtsland' value={info?.countryOfBirth} />
        <LabelValue label='SVNr' value={info?.svnr} />
        <LabelValue label='Höchste Qualifikation' value={info?.education} />
        <LabelValue label='Religion' value={info?.religion} />
      </CardContent>
    </Card>
  )
}

// ============================================
// Bank Card
// ============================================

function BankCard({ employeeId }: { employeeId: string }) {
  const { info, isLoading } = useEmployeeBankInfo(employeeId)

  if (isLoading) {
    return (
      <Card className='min-h-48'>
        <div className='flex items-center justify-center h-full min-h-48'>
          <Spinner size='lg' />
        </div>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className='pb-2'>
        <CardTitle className='text-xs font-medium uppercase tracking-wider text-muted-foreground'>Bankdaten</CardTitle>
      </CardHeader>
      <CardContent className='space-y-1'>
        <LabelValue label='Bank' value={info?.bankName} />
        <LabelValue label='Kontoinhaber' value={info?.accountHolder} />
        <LabelValue label='IBAN' value={info?.iban} />
        <LabelValue label='BIC' value={info?.bic} />
        <LabelValue label='Gehaltsexekution' value={info?.salaryExecution} />
      </CardContent>
    </Card>
  )
}

// ============================================
// Misc Card
// ============================================

function MiscCard({ employeeId }: { employeeId: string }) {
  const { info, isLoading } = useEmployeeMiscInfo(employeeId)

  if (isLoading) {
    return (
      <Card className='min-h-48'>
        <div className='flex items-center justify-center h-full min-h-48'>
          <Spinner size='lg' />
        </div>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className='pb-2'>
        <CardTitle className='text-xs font-medium uppercase tracking-wider text-muted-foreground'>Sonstiges</CardTitle>
      </CardHeader>
      <CardContent className='space-y-1'>
        <LabelValue label='Arbeiter Monate' value={info?.workerMonths} />
        <LabelValue label='Angestellten Monate' value={info?.employeeMonths} />
        <LabelValue label='Abfertigungsart' value={info?.dispatchType} />
        <LabelValue label='Wehrpflicht' value={info?.armyservice} />
        <LabelValue
          label='Behinderungsgrad'
          value={info?.retardedStatus !== undefined ? `${info.retardedStatus}%` : undefined}
        />
      </CardContent>
    </Card>
  )
}

// ============================================
// Address Card
// ============================================

function AddressCard({ employeeId }: { employeeId: string }) {
  const { info, isLoading } = useEmployeeAddressInfo(employeeId)

  if (isLoading) {
    return (
      <Card className='min-h-48'>
        <div className='flex items-center justify-center h-full min-h-48'>
          <Spinner size='lg' />
        </div>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className='pb-2'>
        <CardTitle className='text-xs font-medium uppercase tracking-wider text-muted-foreground'>Adresse</CardTitle>
      </CardHeader>
      <CardContent className='space-y-1'>
        <LabelValue label='Straße' value={info?.street} />
        <LabelValue label='PLZ' value={info?.zipCode} />
        <LabelValue label='Ort' value={info?.city} />
        <LabelValue label='Bundesland' value={info?.state} />
        <LabelValue label='Land' value={info?.country} />
      </CardContent>
    </Card>
  )
}

// ============================================
// Family Card
// ============================================

function FamilyCard({ employeeId }: { employeeId: string }) {
  const { info, isLoading } = useEmployeeFamilyInfo(employeeId)

  if (isLoading) {
    return (
      <Card className='min-h-48'>
        <div className='flex items-center justify-center h-full min-h-48'>
          <Spinner size='lg' />
        </div>
      </Card>
    )
  }

  const childrenCount = info?.children?.length ?? 0

  return (
    <Card>
      <CardHeader className='pb-2'>
        <CardTitle className='text-xs font-medium uppercase tracking-wider text-muted-foreground'>Familie</CardTitle>
      </CardHeader>
      <CardContent className='space-y-1'>
        <LabelValue label='Familienstand' value={info?.familyStatus} />
        <LabelValue label='Kinder' value={childrenCount > 0 ? childrenCount : undefined} />

        {/* Children list */}
        {info?.children && info.children.length > 0 && (
          <div className='mt-2 pt-2 border-t border-border'>
            {info.children.map((child, index) => (
              <div key={child.id || index} className='text-sm py-1'>
                <span className='font-medium text-muted-foreground'>Kind {index + 1}:</span>{' '}
                <span>
                  {child.firstName} {child.lastName}
                </span>
                {child.birthDate && <span className='text-muted-foreground ml-2'>({formatDate(child.birthDate)})</span>}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// ============================================
// Main Component
// ============================================

export function EmployeePersonalTab({ employeeId }: EmployeePersonalTabProps): React.JSX.Element {
  return (
    <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 p-1'>
      <PersonalCard employeeId={employeeId} />
      <BankCard employeeId={employeeId} />
      <MiscCard employeeId={employeeId} />
      <AddressCard employeeId={employeeId} />
      <FamilyCard employeeId={employeeId} />
    </div>
  )
}
