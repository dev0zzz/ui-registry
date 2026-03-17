'use client'

import * as React from 'react'
import Link from 'next/link'
import { Building2 } from 'lucide-react'

// API & Types
import type { UserDtoV2 } from '@/api/dtos/userDto'
import type { WorkGroupDto } from '@/api/dtos/workGroupDto'

// Atomic Components
import { Card, CardContent, CardHeader, CardTitle } from '@/components/atomic/atoms/Card'
import { Badge } from '@/components/atomic/atoms/Badge'
import { SpiralSpinner } from '@/components/atomic/atoms/SpiralSpinner'

// ============================================
// Types
// ============================================

// WebShop Info type (from useWebShopInfo hook)
export interface WebShopInfoData {
  jobTitle?: string
  region?: string
  department?: string
  phone?: string
}

export interface EmployeeInfoTabProps {
  /** User data object */
  user: UserDtoV2
  /** Work groups data (optional - provided by parent if available) */
  workGroups?: WorkGroupDto[]
  isLoadingWorkGroups?: boolean
  /** WebShop info data (optional - provided by parent if available) */
  webShopInfo?: WebShopInfoData | null
  isLoadingWebShopInfo?: boolean
}

// ============================================
// Helper Components
// ============================================

interface LabelValueProps {
  label: string
  value?: string | number | boolean | null | React.ReactNode
  /** For boolean display */
  booleanLabels?: { true: string; false: string }
}

function LabelValue({ label, value, booleanLabels }: LabelValueProps) {
  let displayValue: React.ReactNode = '–'

  if (value !== undefined && value !== null && value !== '') {
    if (typeof value === 'boolean') {
      displayValue = booleanLabels ? (value ? booleanLabels.true : booleanLabels.false) : value ? 'Ja' : 'Nein'
    } else if (React.isValidElement(value)) {
      displayValue = value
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
// Employee Info Card
// ============================================

function EmployeeInfoCard({ user }: { user: UserDtoV2 }) {
  return (
    <Card>
      <CardHeader className='pb-2'>
        <CardTitle className='text-xs font-medium uppercase tracking-wider text-muted-foreground'>
          Mitarbeiter Info
        </CardTitle>
      </CardHeader>
      <CardContent className='space-y-1'>
        <LabelValue label='Azure ID' value={user.azureObjectId} />
        <LabelValue label='Position' value={user.jobTitle} />
        <LabelValue label='Braucht E-Mail' value={user.needMail} />
        <LabelValue label='E-Mail' value={user.mail} />
        <LabelValue
          label='Status'
          value={
            <Badge variant={user.isActive ? 'success' : 'secondary'} size='sm'>
              {user.isActive ? 'Aktiv' : 'Inaktiv'}
            </Badge>
          }
        />
        <LabelValue label='Buchhaltung' value={user.accounting} />
        <LabelValue label='Vorgesetzter' value={user.manager?.mail || user.manager?.fullName} />
        <LabelValue
          label='Abteilung'
          value={
            user.department?.id ? (
              <Link
                href={`/departments/${user.department.id}`}
                prefetch={false}
                className='text-primary hover:underline text-sm inline-flex items-center gap-1'
              >
                <Building2 className='h-3 w-3' />
                <span>{user.department.name}</span>
              </Link>
            ) : undefined
          }
        />
        <LabelValue label='Telefon (geschäftlich)' value={user.businessPhone} />
        <LabelValue label='Fax' value={user.fax} />
        <LabelValue label='Mobil' value={user.mobilePhone} />
        <LabelValue
          label='Arbeitszeit'
          value={user.workingHours !== undefined ? `${user.workingHours.toFixed(1)} h` : undefined}
        />
      </CardContent>
    </Card>
  )
}

// ============================================
// Work Groups Card
// ============================================

interface WorkGroupsCardProps {
  workGroups: WorkGroupDto[]
  isLoading: boolean
}

function WorkGroupsCard({ workGroups, isLoading }: WorkGroupsCardProps) {
  if (isLoading) {
    return (
      <Card className='min-h-48'>
        <div className='flex items-center justify-center h-full min-h-48'>
          <SpiralSpinner size='lg' />
        </div>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className='pb-2'>
        <CardTitle className='text-xs font-medium uppercase tracking-wider text-muted-foreground'>
          Arbeitsgruppen
        </CardTitle>
      </CardHeader>
      <CardContent>
        {workGroups.length > 0 ? (
          <div className='flex flex-wrap gap-2'>
            {workGroups.map((group) => (
              <Badge key={group.id} variant='default' size='sm'>
                {group.name}
              </Badge>
            ))}
          </div>
        ) : (
          <p className='text-sm text-muted-foreground'>Keine Arbeitsgruppen zugewiesen</p>
        )}
      </CardContent>
    </Card>
  )
}

// ============================================
// WebShop Info Card
// ============================================

interface WebShopInfoCardProps {
  info: WebShopInfoData | null
  isLoading: boolean
}

function WebShopInfoCard({ info, isLoading }: WebShopInfoCardProps) {
  if (isLoading) {
    return (
      <Card className='min-h-48'>
        <div className='flex items-center justify-center h-full min-h-48'>
          <SpiralSpinner size='lg' />
        </div>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className='pb-2'>
        <CardTitle className='text-xs font-medium uppercase tracking-wider text-muted-foreground'>
          Webshop Daten
        </CardTitle>
      </CardHeader>
      <CardContent className='space-y-1'>
        <LabelValue label='Jobtitel' value={info?.jobTitle} />
        <LabelValue label='Region' value={info?.region} />
        <LabelValue label='Abteilung' value={info?.department} />
        <LabelValue label='Rufnummer' value={info?.phone} />
      </CardContent>
    </Card>
  )
}

// ============================================
// RS2 IDs Card
// ============================================

function Rs2IdsCard({ user }: { user: UserDtoV2 }) {
  const rs2Identities = user.rs2Identities ?? []

  return (
    <Card>
      <CardHeader className='pb-2'>
        <CardTitle className='text-xs font-medium uppercase tracking-wider text-muted-foreground'>RS2 IDs</CardTitle>
      </CardHeader>
      <CardContent>
        {rs2Identities.length > 0 ? (
          <div className='flex flex-wrap gap-2'>
            {rs2Identities.map((identity) => (
              <Badge key={identity.id} variant='secondary' size='sm'>
                {identity.rs2Id}
              </Badge>
            ))}
          </div>
        ) : (
          <p className='text-sm text-muted-foreground'>Keine RS2 IDs zugewiesen</p>
        )}
      </CardContent>
    </Card>
  )
}

// ============================================
// Main Component
// ============================================

export function EmployeeInfoTab({
  user,
  workGroups = [],
  isLoadingWorkGroups = false,
  webShopInfo = null,
  isLoadingWebShopInfo = false
}: EmployeeInfoTabProps): React.JSX.Element {
  return (
    <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-3 p-1'>
      <EmployeeInfoCard user={user} />
      <WorkGroupsCard workGroups={workGroups} isLoading={isLoadingWorkGroups} />
      <WebShopInfoCard info={webShopInfo} isLoading={isLoadingWebShopInfo} />
      <Rs2IdsCard user={user} />
    </div>
  )
}
