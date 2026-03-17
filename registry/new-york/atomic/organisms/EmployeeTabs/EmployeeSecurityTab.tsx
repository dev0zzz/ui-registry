'use client'

import * as React from 'react'
import { useMemo, useCallback, useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { LockOpen, Shield, Lock, ExternalLink } from 'lucide-react'

// API & Services
import type { PermissionDto } from '@/api/services/permissions.service'
import { userService } from '@/api/services/employee/users.service'
import { QUERY_KEYS } from '@/models/queryKeyTypes'

// Hooks & Context
import { useUserPermissions } from '@/hooks/requests/useUserPermissions'
import { useMyPermissions } from '@/hooks/requests/useMyPermissions'
import { useRequest } from '@/hooks/requests/useRequest'
import { useAuthContext } from '@/contexts/AuthContext'

// Note: All data fetching (useQuery) moved to parent component (EmployeeDetailContent)

// Atomic Components
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/atomic/atoms/Accordion'
import { Switch } from '@/components/atomic/atoms/Switch'
import { Select } from '@/components/atomic/atoms/Select'
import { Button } from '@/components/atomic/atoms/Button'
import { Spinner } from '@/components/atomic/atoms/Spinner'
import { Card, CardContent } from '@/components/atomic/atoms/Card'

// ============================================
// Types
// ============================================

// Department data type for permission tiers
export interface DepartmentTierData {
  id: string
  name: string
  departmentPermissionTiers: Array<{
    id: string
    tier: string
  }>
}

export interface EmployeeSecurityTabProps {
  /** Employee ID */
  employeeId: string
  /** Department data for permission tier selector (optional - provided by parent if available) */
  department?: DepartmentTierData | null
  isLoadingDepartment?: boolean
  /** Callback when permission tier is changed (optional - provided by parent if available) */
  onChangeTier?: (tierId: string) => Promise<boolean>
}

// ============================================
// Permission Switch Component
// ============================================

interface PermissionSwitchProps {
  permission: PermissionDto
  isSelected: boolean
  onToggle?: (permissionId: string, value: boolean) => void
}

function PermissionSwitch({ permission, isSelected, onToggle }: PermissionSwitchProps) {
  return (
    <div className='flex items-center justify-between gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors'>
      <div className='flex flex-col gap-1 flex-1 min-w-0'>
        <span className='text-sm font-medium'>{permission.name}</span>
        {permission.description && (
          <span className='text-xs text-muted-foreground line-clamp-2'>{permission.description}</span>
        )}
      </div>
      <Switch
        checked={isSelected}
        disabled={!onToggle}
        onCheckedChange={(checked) => onToggle?.(permission.id, checked)}
      />
    </div>
  )
}

// ============================================
// Permissions Group Component
// ============================================

interface PermissionsGroupProps {
  permissions: PermissionDto[]
  enabledPermissions?: PermissionDto[]
  onToggle?: (permissionId: string, value: boolean) => void
}

function PermissionsGroup({ permissions, enabledPermissions, onToggle }: PermissionsGroupProps) {
  // Group permissions by resource
  const groupedByResource = useMemo(() => {
    return permissions.reduce(
      (acc, permission) => {
        const resource = permission.resource || 'Allgemein'
        if (!acc[resource]) {
          acc[resource] = []
        }
        acc[resource].push(permission)
        return acc
      },
      {} as Record<string, PermissionDto[]>
    )
  }, [permissions])

  const sortedResourceKeys = useMemo(() => {
    return Object.keys(groupedByResource).sort((a, b) => a.localeCompare(b))
  }, [groupedByResource])

  const isSelected = useCallback(
    (permission: PermissionDto) => {
      if (!enabledPermissions) return true
      return enabledPermissions.some((p) => p.id === permission.id)
    },
    [enabledPermissions]
  )

  if (sortedResourceKeys.length === 0) {
    return <p className='text-sm text-muted-foreground py-2'>Keine Berechtigungen</p>
  }

  return (
    <Accordion type='multiple' variant='separated' defaultValue={[sortedResourceKeys[0]]}>
      {sortedResourceKeys.map((resource) => (
        <AccordionItem key={resource} value={resource}>
          <AccordionTrigger className='text-sm font-medium hover:no-underline'>
            {resource}
            <span className='ml-2 text-xs text-muted-foreground'>({groupedByResource[resource].length})</span>
          </AccordionTrigger>
          <AccordionContent>
            <div className='flex flex-col gap-1'>
              {groupedByResource[resource].map((permission) => (
                <PermissionSwitch
                  key={permission.id}
                  permission={permission}
                  isSelected={isSelected(permission)}
                  onToggle={enabledPermissions ? onToggle : undefined}
                />
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}

// ============================================
// Permission Tier Selector Component
// ============================================

interface PermissionTierSelectorProps {
  employeeId: string
  department?: DepartmentTierData | null
  isLoadingDepartment?: boolean
  onChangeTier?: (tierId: string) => Promise<boolean>
}

function PermissionTierSelector({
  employeeId,
  department,
  isLoadingDepartment,
  onChangeTier
}: PermissionTierSelectorProps) {
  const { data: user } = useRequest(userService.base.get, QUERY_KEYS.USERS.DETAIL, employeeId)

  const [selectedTierId, setSelectedTierId] = useState<string>('')

  // Sync with user's current tier
  useEffect(() => {
    if (user?.permissionTier) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing selection with async user data
      setSelectedTierId(user.permissionTier)
    }
  }, [user?.permissionTier])

  const tierOptions = useMemo(() => {
    return (
      department?.departmentPermissionTiers.map((tier) => ({
        value: tier.id,
        label: tier.tier
      })) ?? []
    )
  }, [department?.departmentPermissionTiers])

  const selectedTier = useMemo(() => {
    return department?.departmentPermissionTiers.find((tier) => tier.id === selectedTierId)
  }, [department?.departmentPermissionTiers, selectedTierId])

  const handleSubmit = useCallback(async () => {
    if (!selectedTierId || !user?.department || !onChangeTier) return

    const success = await onChangeTier(selectedTierId)
    if (success) {
      // Toast is handled by the parent
    }
  }, [selectedTierId, user?.department, onChangeTier])

  if (isLoadingDepartment || !department) {
    return <Spinner size='sm' />
  }

  return (
    <div className='flex flex-col gap-3 p-3 bg-muted/30 rounded-lg mb-4'>
      <div className='flex items-center gap-2 text-sm'>
        <span className='font-medium'>{department.name}</span>
        {selectedTier && <span className='text-muted-foreground'>- {selectedTier.tier}</span>}
      </div>
      <div className='flex items-center gap-2'>
        <Select
          placeholder='Berechtigungsstufe wählen'
          options={tierOptions}
          value={selectedTierId}
          onValueChange={setSelectedTierId}
          size='sm'
          className='w-64'
        />
        <Button variant='outline' size='sm' onClick={handleSubmit} disabled={!selectedTierId}>
          Speichern
        </Button>
        {user?.department?.id && (
          <Button variant='ghost' size='sm' asChild>
            <Link href={`/departments/${user.department.id}?activeTab=security`} prefetch={false} className='inline-flex items-center'>
              <ExternalLink className='h-4 w-4 mr-1' />
              Öffnen
            </Link>
          </Button>
        )}
      </div>
    </div>
  )
}

// ============================================
// Main Component
// ============================================

export function EmployeeSecurityTab({
  employeeId,
  department = null,
  isLoadingDepartment = false,
  onChangeTier
}: EmployeeSecurityTabProps): React.JSX.Element {
  const { info: userPermissions, isLoading, error, updateInfo } = useUserPermissions(employeeId)
  const { newUser, alternateIdentity } = useAuthContext()
  const { info: myPermissions } = useMyPermissions(newUser, alternateIdentity)

  // Department permissions (assigned via department)
  const departmentPermissions = useMemo(() => {
    return userPermissions?.filter((p) => p.source === 'Department') ?? []
  }, [userPermissions])

  // Permissions I can manage (that I have and are not department-assigned)
  const commonPermissions = useMemo(() => {
    return (
      userPermissions?.filter((permission) =>
        myPermissions?.find((myPer) => permission.id === myPer.id && permission.source !== 'Department')
      ) ?? []
    )
  }, [userPermissions, myPermissions])

  // Permissions I can add (that I have but user doesn't have)
  const excludedPermissions = useMemo(() => {
    return myPermissions?.filter((p) => !userPermissions?.find((up) => p.id === up.id)) ?? []
  }, [userPermissions, myPermissions])

  // All editable permissions (unless user is Admin)
  const allEditablePermissions = useMemo(() => {
    const adminPermission = userPermissions?.find((p) => p.name === 'Admin')
    if (adminPermission) return []
    return [...commonPermissions, ...excludedPermissions]
  }, [commonPermissions, excludedPermissions, userPermissions])

  // Permissions user has but I don't (not manageable)
  const userHasButIDontHavePermissions = useMemo(() => {
    return userPermissions?.filter((p) => !myPermissions?.find((myPer) => p.id === myPer.id)) ?? []
  }, [userPermissions, myPermissions])

  // Check if I should add or remove a permission
  const doIHaveAndUserDoesNotHave = useCallback(
    (id: string) => {
      return !!myPermissions?.find((p) => p.id === id) && !userPermissions?.find((p) => p.id === id)
    },
    [userPermissions, myPermissions]
  )

  // Handle toggle permission
  const handleTogglePermission = useCallback(
    (permissionId: string) => {
      const method = doIHaveAndUserDoesNotHave(permissionId) ? 'add' : 'remove'
      updateInfo({ id: permissionId, userId: employeeId, method })
    },
    [doIHaveAndUserDoesNotHave, employeeId, updateInfo]
  )

  // Accordion sections configuration
  const sections = useMemo(
    () => [
      {
        id: 'allowed',
        title: 'Erlaubte Berechtigungen',
        subtitle:
          'Hier kannst du die Berechtigungen verwalten, die du für andere Benutzer steuern darfst und nicht in der Abteilung zugewiesen sind.',
        icon: <LockOpen className='h-5 w-5 text-success' />,
        permissions: allEditablePermissions,
        enabledPermissions: userPermissions,
        showTierSelector: false
      },
      {
        id: 'department',
        title: 'Abteilungsberechtigungen',
        subtitle: 'Alle Abteilungsspezifischen Berechtigungen, die oben nicht aufgeführt sind.',
        icon: <Shield className='h-5 w-5 text-primary' />,
        permissions: departmentPermissions,
        enabledPermissions: undefined, // Read-only
        showTierSelector: true
      },
      {
        id: 'notAllowed',
        title: 'Nicht erlaubte Berechtigungen',
        subtitle:
          'Die Berechtigungen, die du nicht für andere Benutzer steuern darfst und nicht in der Abteilung zugewiesen sind.',
        icon: <Lock className='h-5 w-5 text-muted-foreground' />,
        permissions: userHasButIDontHavePermissions,
        enabledPermissions: undefined, // Read-only
        showTierSelector: false
      }
    ],
    [allEditablePermissions, departmentPermissions, userPermissions, userHasButIDontHavePermissions]
  )

  if (isLoading) {
    return (
      <div className='flex items-center justify-center min-h-64 p-1'>
        <Spinner size='lg' />
      </div>
    )
  }

  if (error) {
    return (
      <Card>
        <CardContent className='py-8'>
          <p className='text-sm text-destructive text-center'>Fehler beim Laden der Berechtigungen: {error.message}</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className='flex flex-col gap-3 p-1'>
      <Accordion type='multiple' variant='separated' defaultValue={['allowed']}>
        {sections.map((section) => (
          <AccordionItem key={section.id} value={section.id}>
            <Card className='border-0 shadow-sm hover:shadow-md transition-shadow'>
              <AccordionTrigger className='px-4 py-3 hover:no-underline w-full'>
                <div className='flex items-start gap-3 text-left'>
                  {section.icon}
                  <div className='flex flex-col gap-1'>
                    <span className='heading-3'>{section.title}</span>
                    <span className='text-xs text-muted-foreground font-normal'>{section.subtitle}</span>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <CardContent className='pt-0 pb-4'>
                  {section.showTierSelector && (
                    <Suspense
                      fallback={
                        <div className='flex items-center justify-center py-4'>
                          <Spinner size='sm' />
                        </div>
                      }
                    >
                      <PermissionTierSelector
                        employeeId={employeeId}
                        department={department}
                        isLoadingDepartment={isLoadingDepartment}
                        onChangeTier={onChangeTier}
                      />
                    </Suspense>
                  )}
                  <PermissionsGroup
                    permissions={section.permissions}
                    enabledPermissions={section.enabledPermissions}
                    onToggle={section.enabledPermissions ? handleTogglePermission : undefined}
                  />
                </CardContent>
              </AccordionContent>
            </Card>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  )
}
