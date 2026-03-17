'use client'

import * as React from 'react'
import { Eye, FileSpreadsheet, Info, MoreHorizontal, Trash2, Archive } from 'lucide-react'
import Image from 'next/image'

import { Badge } from '@/components/atomic/atoms/Badge'
import { Button } from '@/components/atomic/atoms/Button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/atomic/atoms/DropdownMenu'
import type { DataGridColumn, DataGridFilter, DataGridAction } from '../types'
import { formatDate } from '@/utilities/date'

// ============================================
// TYPES - EMPLOYEE GRID
// ============================================

export interface EmployeeGridRow {
  id: string
  name?: string
  displayName?: string
  mail?: string
  department?: string
  role: string
  businessPhone: string
  mobilePhone: string
  isVerified: boolean
  imgUrl?: string
  firstName: string
  lastName: string
  userPrincipalName: string
  userType: string
  gender: string
  samAccountName: string
}

// ============================================
// TYPES - EMPLOYEE CHANGE HISTORY GRID
// ============================================

export type EmployeeChangeType = 'Create' | 'Update' | 'Deactivate' | 'Activate'

export interface EmployeeChangeHistoryGridRow {
  id: string
  name: string
  email: string
  changeLog: string | null
  createdAt: Date
  createdBy: string
  csvData: string | null
  type: EmployeeChangeType
}

// ============================================
// TYPES - EMPLOYEE PRESENCE GRID
// ============================================

export interface EmployeePresenceGridRow {
  id: string
  date?: string
  fromTime?: string
  toTime?: string
  hoursWorked?: number
  personalNr: string
  employeeName: string
  department?: string
  presenceType: string
}

// ============================================
// TYPES - EMPLOYEE DOCUMENT GRID
// ============================================

export interface EmployeeDocumentGridRow {
  id: string
  type: string
  createdBy: string
  createdAt: string | Date
  lastUpdatedBy: string
  lastUpdatedAt: string | Date
  isActive: boolean
  fileType: string
  url: string
}

// ============================================
// STATUS OPTIONS
// ============================================

// Employee Status
export const EMPLOYEE_STATUS_OPTIONS = [
  { value: 'Aktiv', label: 'Aktiv' },
  { value: 'Inaktiv', label: 'Inaktiv' },
  { value: 'Gelöscht', label: 'Gelöscht' },
  { value: 'Alle', label: 'Alle' }
]

// Employee Change Type
export const EMPLOYEE_CHANGE_TYPE_OPTIONS = [
  { value: 'Alle', label: 'Alle' },
  { value: 'Create', label: 'Erstellt' },
  { value: 'Update', label: 'Geändert' },
  { value: 'Deactivate', label: 'Deaktiviert' },
  { value: 'Activate', label: 'Aktiviert' }
]

// Employee Presence Status
export const EMPLOYEE_PRESENCE_STATUS_OPTIONS = [
  { value: 'Aktiv', label: 'Aktiv' },
  { value: 'Inaktiv', label: 'Inaktiv' },
  { value: 'Gelöscht', label: 'Gelöscht' },
  { value: 'Alle', label: 'Alle' }
]

// Employee Document Types
const DOCUMENT_TYPES = ['personal', 'misc', 'finance', 'family', 'address'] as const

export const DOCUMENT_TYPE_OPTIONS = [
  { value: 'Alle', label: 'Alle' },
  ...DOCUMENT_TYPES.map((type) => ({ value: type, label: type }))
]

// ============================================
// STATUS VARIANTS
// ============================================

const CHANGE_TYPE_VARIANTS: Record<
  EmployeeChangeType,
  'default' | 'secondary' | 'success' | 'warning' | 'destructive' | 'info' | 'outline'
> = {
  Create: 'success',
  Update: 'info',
  Deactivate: 'destructive',
  Activate: 'success'
}

const CHANGE_TYPE_LABELS: Record<EmployeeChangeType, string> = {
  Create: 'Erstellt',
  Update: 'Geändert',
  Deactivate: 'Deaktiviert',
  Activate: 'Aktiviert'
}

// ============================================
// HELPER COMPONENTS
// ============================================

/**
 * Renders employee avatar image
 */
function EmployeeAvatar({ row }: { row: EmployeeGridRow }): React.ReactNode {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || ''
  const src = `${apiUrl}/api/userPhotos/${row.id}`

  return (
    <div className='flex items-center justify-center'>
      <Image
        src={src}
        alt={`Profilbild von ${row.firstName} ${row.lastName}`}
        width={28}
        height={28}
        className='rounded-sm object-cover'
        unoptimized
      />
    </div>
  )
}

/**
 * Document action cell with dropdown menu
 */
interface DocumentActionCellProps {
  row: EmployeeDocumentGridRow
  onToggleStatus?: (row: EmployeeDocumentGridRow) => void
  onDelete?: (row: EmployeeDocumentGridRow) => void
}

function DocumentActionCell({ row, onToggleStatus, onDelete }: DocumentActionCellProps): React.ReactNode {
  return (
    <div className='flex items-center gap-1'>
      {/* Download/View Button */}
      <a href={row.url} target='_blank' rel='noopener noreferrer' className='text-primary hover:text-primary/80'>
        <Button variant='ghost' size='icon' className='h-7 w-7'>
          <Eye className='h-4 w-4' />
        </Button>
      </a>

      {/* Actions Menu */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant='ghost' size='icon' className='h-7 w-7'>
            <MoreHorizontal className='h-4 w-4' />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end'>
          {onDelete && (
            <DropdownMenuItem className='text-destructive' onClick={() => onDelete(row)}>
              <Trash2 className='h-4 w-4 mr-2' />
              Löschen
            </DropdownMenuItem>
          )}
          {onToggleStatus && (
            <DropdownMenuItem
              className={row.isActive ? 'text-warning' : 'text-success'}
              onClick={() => onToggleStatus(row)}
            >
              <Archive className='h-4 w-4 mr-2' />
              {row.isActive ? 'Deaktivieren' : 'Aktivieren'}
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

// ============================================
// EMPLOYEE COLUMNS
// ============================================

export const baseEmployeeColumns: DataGridColumn<EmployeeGridRow>[] = [
  // Profile Image
  {
    field: 'imgUrl',
    header: '',
    width: 44,
    pinned: 'left',
    sortable: false,
    render: (_value, row) => React.createElement(EmployeeAvatar, { row })
  },
  // Name
  {
    field: 'name',
    header: 'Name',
    minWidth: 200,
    maxWidth: 420,
    flex: 1,
    type: 'copyable',
    cellClassName: 'font-medium'
  },
  // Email
  {
    field: 'mail',
    header: 'E-Mail',
    minWidth: 200,
    flex: 1,
    type: 'copyable'
  },
  // Department
  {
    field: 'department',
    header: 'Abteilung',
    width: 120
  },
  // Role
  {
    field: 'role',
    header: 'Rolle',
    width: 120
  },
  // Business Phone
  {
    field: 'businessPhone',
    header: 'Festnetz',
    width: 130,
    type: 'copyable'
  },
  // Mobile Phone
  {
    field: 'mobilePhone',
    header: 'Mobil',
    width: 130,
    type: 'copyable'
  },
  // Verified Status
  {
    field: 'isVerified',
    header: 'Verifiziert',
    width: 100,
    type: 'boolean'
  }
]

export interface CreateEmployeeColumnsOptions {
  actions?: DataGridAction<EmployeeGridRow>[]
}

export function createEmployeeColumns({
  actions
}: CreateEmployeeColumnsOptions = {}): DataGridColumn<EmployeeGridRow>[] {
  const columns = [...baseEmployeeColumns]

  if (actions && actions.length > 0) {
    columns.push({
      field: 'actions',
      header: '',
      width: 60,
      pinned: 'right',
      sortable: false,
      type: 'actions',
      actions
    })
  }

  return columns
}

export function createEmployeeActions(onViewDetail: (row: EmployeeGridRow) => void): DataGridAction<EmployeeGridRow>[] {
  return [
    {
      icon: Eye,
      label: 'Details anzeigen',
      onClick: onViewDetail
    }
  ]
}

export const employeeFilters: DataGridFilter[] = [
  {
    id: 'status',
    field: 'status',
    label: 'Status',
    type: 'select',
    options: EMPLOYEE_STATUS_OPTIONS
  },
  {
    id: 'department',
    field: 'department',
    label: 'Abteilung',
    type: 'select',
    options: [] // Dynamically loaded
  }
]

// ============================================
// EMPLOYEE CHANGE HISTORY COLUMNS
// ============================================

export const baseEmployeeChangeHistoryColumns: DataGridColumn<EmployeeChangeHistoryGridRow>[] = [
  // Name
  {
    field: 'name',
    header: 'Name',
    minWidth: 200,
    maxWidth: 420,
    flex: 1,
    type: 'copyable',
    cellClassName: 'font-medium'
  },
  // Email
  {
    field: 'email',
    header: 'E-Mail',
    minWidth: 200,
    flex: 1,
    type: 'copyable'
  },
  // Created At
  {
    field: 'createdAt',
    header: 'Datum',
    width: 150,
    type: 'date'
  },
  // Created By
  {
    field: 'createdBy',
    header: 'Erstellt von',
    width: 150
  },
  // Type (with badge)
  {
    field: 'type',
    header: 'Typ',
    width: 120,
    render: (_value, row) => {
      const variant = CHANGE_TYPE_VARIANTS[row.type] || 'default'
      const label = CHANGE_TYPE_LABELS[row.type] || row.type
      return <Badge variant={variant}>{label}</Badge>
    }
  }
]

export interface CreateEmployeeChangeHistoryColumnsOptions {
  onOpenChangelog?: (row: EmployeeChangeHistoryGridRow) => void
  onDownloadCsv?: (row: EmployeeChangeHistoryGridRow) => void
}

export function createEmployeeChangeHistoryColumns({
  onOpenChangelog,
  onDownloadCsv
}: CreateEmployeeChangeHistoryColumnsOptions = {}): DataGridColumn<EmployeeChangeHistoryGridRow>[] {
  const columns = [...baseEmployeeChangeHistoryColumns]

  const actions: DataGridAction<EmployeeChangeHistoryGridRow>[] = []

  if (onDownloadCsv) {
    actions.push({
      icon: FileSpreadsheet,
      label: 'CSV herunterladen',
      onClick: onDownloadCsv,
      hidden: (row) => !row.csvData || row.csvData === ''
    })
  }

  if (onOpenChangelog) {
    actions.push({
      icon: Info,
      label: 'Changelog anzeigen',
      onClick: onOpenChangelog,
      hidden: (row) => !row.changeLog || row.changeLog === ''
    })
  }

  if (actions.length > 0) {
    columns.push({
      field: 'actions',
      header: '',
      width: 100,
      pinned: 'right',
      sortable: false,
      type: 'actions',
      actions
    })
  }

  return columns
}

export const employeeChangeHistoryFilters: DataGridFilter[] = [
  {
    id: 'type',
    field: 'type',
    label: 'Typ',
    type: 'select',
    options: EMPLOYEE_CHANGE_TYPE_OPTIONS
  }
]

// ============================================
// EMPLOYEE PRESENCE COLUMNS
// ============================================

export const baseEmployeePresenceColumns: DataGridColumn<EmployeePresenceGridRow>[] = [
  // Date
  {
    field: 'date',
    header: 'Datum',
    width: 120,
    type: 'date'
  },
  // Personal Number
  {
    field: 'personalNr',
    header: 'Personalnummer',
    width: 140,
    type: 'copyable'
  },
  // From Time
  {
    field: 'fromTime',
    header: 'Von',
    width: 80
  },
  // To Time
  {
    field: 'toTime',
    header: 'Bis',
    width: 80
  },
  // Hours Worked
  {
    field: 'hoursWorked',
    header: 'Gearbeitete Stunden',
    width: 160,
    type: 'number',
    align: 'right'
  },
  // Employee Name
  {
    field: 'employeeName',
    header: 'Mitarbeiter',
    minWidth: 180,
    flex: 1,
    cellClassName: 'font-medium'
  },
  // Department
  {
    field: 'department',
    header: 'Abteilung',
    width: 120
  },
  // Presence Type
  {
    field: 'presenceType',
    header: 'Präsenzart',
    width: 130
  }
]

export interface CreateEmployeePresenceColumnsOptions {
  actions?: DataGridAction<EmployeePresenceGridRow>[]
}

export function createEmployeePresenceColumns({
  actions
}: CreateEmployeePresenceColumnsOptions = {}): DataGridColumn<EmployeePresenceGridRow>[] {
  const columns = [...baseEmployeePresenceColumns]

  if (actions && actions.length > 0) {
    columns.push({
      field: 'actions',
      header: '',
      width: 60,
      pinned: 'right',
      sortable: false,
      type: 'actions',
      actions
    })
  }

  return columns
}

export function createEmployeePresenceActions(
  onViewDetail: (row: EmployeePresenceGridRow) => void
): DataGridAction<EmployeePresenceGridRow>[] {
  return [
    {
      icon: Eye,
      label: 'Details anzeigen',
      onClick: onViewDetail
    }
  ]
}

export const employeePresenceFilters: DataGridFilter[] = [
  {
    id: 'status',
    field: 'status',
    label: 'Status',
    type: 'select',
    options: EMPLOYEE_PRESENCE_STATUS_OPTIONS
  },
  {
    id: 'department',
    field: 'department',
    label: 'Abteilung',
    type: 'select',
    options: [] // Dynamically loaded
  },
  {
    id: 'dateFrom',
    field: 'dateFrom',
    label: 'Von Datum',
    type: 'date'
  },
  {
    id: 'dateTo',
    field: 'dateTo',
    label: 'Bis Datum',
    type: 'date'
  },
  {
    id: 'showUsersNotCheckedIn',
    field: 'showUsersNotCheckedIn',
    label: 'Nicht eingeloggte Mitarbeiter anzeigen',
    type: 'boolean',
    defaultValue: false
  }
]

// ============================================
// EMPLOYEE DOCUMENT COLUMNS
// ============================================

export const baseEmployeeDocumentColumns: DataGridColumn<EmployeeDocumentGridRow>[] = [
  {
    field: 'type',
    header: 'Dokumenttyp',
    width: 120,
    align: 'center'
  },
  {
    field: 'createdBy',
    header: 'Erstellt von',
    width: 150
  },
  {
    field: 'createdAt',
    header: 'Erstellt am',
    width: 120,
    align: 'center',
    render: (value) => (value ? formatDate(String(value)) : '–')
  },
  {
    field: 'lastUpdatedBy',
    header: 'Aktualisiert von',
    width: 150
  },
  {
    field: 'lastUpdatedAt',
    header: 'Aktualisiert am',
    width: 120,
    align: 'center',
    render: (value) => (value ? formatDate(String(value)) : '–')
  },
  {
    field: 'isActive',
    header: 'Status',
    width: 100,
    align: 'center',
    render: (value) => (
      <Badge variant={value ? 'success' : 'secondary'} size='sm'>
        {value ? 'Aktiv' : 'Inaktiv'}
      </Badge>
    )
  },
  {
    field: 'fileType',
    header: 'Dateityp',
    width: 100,
    align: 'center'
  }
]

export interface EmployeeDocumentActionsParams {
  onToggleStatus?: (row: EmployeeDocumentGridRow) => void
  onDelete?: (row: EmployeeDocumentGridRow) => void
}

export interface CreateEmployeeDocumentColumnsOptions {
  actions?: EmployeeDocumentActionsParams
}

export function createEmployeeDocumentColumns({
  actions
}: CreateEmployeeDocumentColumnsOptions = {}): DataGridColumn<EmployeeDocumentGridRow>[] {
  const columns = [...baseEmployeeDocumentColumns]

  if (actions?.onToggleStatus || actions?.onDelete) {
    columns.push({
      field: 'id',
      header: '',
      width: 100,
      pinned: 'right',
      sortable: false,
      render: (_value, row) =>
        React.createElement(DocumentActionCell, {
          row,
          onToggleStatus: actions.onToggleStatus,
          onDelete: actions.onDelete
        })
    })
  }

  return columns
}

export const employeeDocumentFilters: DataGridFilter[] = [
  {
    id: 'type',
    field: 'type',
    label: 'Dokumenttyp',
    type: 'select',
    options: DOCUMENT_TYPE_OPTIONS
  }
]
