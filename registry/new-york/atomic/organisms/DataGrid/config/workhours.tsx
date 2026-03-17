'use client'

import { Eye } from 'lucide-react'

import { Badge } from '@/components/atomic/atoms/Badge'
import { MONTH_OPTIONS as BASE_MONTH_OPTIONS } from '@/utilities/dateFilters'
import type { DataGridColumn, DataGridFilter, DataGridAction } from '../types'

/** Shared delta-coloring helper for work summary columns */
const deltaClassName = (delta: number): string => {
  if (delta > 0) return 'text-success'
  if (delta < 0) return 'text-destructive'
  return ''
}

// ============================================
// TYPES - WORKHOUR TRACKING GRID
// ============================================

export interface WorkhourTrackingGridRow {
  id: string
  bookingId: number
  persNr: string
  employeeName?: string
  department?: string
  date: string
  startTime: string
  endTime?: string
  durationMinutes?: number
  nr: number
  timeTypeId: number
  timeTypeCode?: string
  timeTypeName?: string
  countsAsWorktime: boolean
  isFullDay: boolean
  status: number
  isDeleted: boolean
  note?: string
  isCorrected: boolean
  createdAt: string
  lastUpdatedAt?: string
  createdBy?: string
  updatedBy?: string
}

// ============================================
// TYPES - ABSENCE GRID
// ============================================

export type AbsenceWorkflowStatus = 'Eingereicht' | 'Genehmigt' | 'Abgelehnt' | 'Entwurf'

export interface AbsenceGridRow {
  id: string
  absenceRequestId: number
  persNr: string
  employeeName?: string
  department?: string
  absenceType?: string
  absenceTypeName?: string
  startDate?: string
  endDate?: string
  isFullDay: boolean
  startTime?: string
  endTime?: string
  totalDays: number
  workflowStatus: number
  workflowStatusText?: string
  statusIcon?: string
  submittedBy?: string
  submittedByPersNr?: string
  submittedAt?: string
  approvedBy?: string
  approvedByPersNr?: string
  approvedAt?: string
  employeeComment?: string
  managerComment?: string
  canApprove: boolean
  canReject: boolean
  canEdit: boolean
  canDelete: boolean
}

// ============================================
// TYPES - TIME TYPES GRID
// ============================================

export interface TimeTypeGridRow {
  id: string
  timeTypeId: number
  name: string
  nameRS2?: string
  shortName: string
  designation: string
  category: string
  countsAsWorktime: boolean
  countsForOvertime: boolean
  requiresApproval: boolean
  isFullDay: boolean
  isHourly: boolean
  status: number
  isActive: boolean
  description?: string
  createdAt: string
  createdBy?: string
  updatedAt?: string
  updatedBy?: string
  deletedAt?: string
  deletedBy?: string
}

// ============================================
// TYPES - NON-WORKING DAYS GRID
// ============================================

export interface NonWorkingDayGridRow {
  id: string
  nonWorkingDayId: number
  date: string
  weekday: string
  name?: string
  isFullDay: boolean
  startTime?: string
  endTime?: string
  holidayType: number
  region?: string
  regionName?: string
  status: number
  isActive: boolean
  comment?: string
  createdAt?: string
  createdBy?: string
  createdByUserId?: string
  updatedAt?: string
  updatedBy?: string
  updatedByUserId?: string
  deletedAt?: string
  deletedBy?: string
}

// ============================================
// TYPES - DAILY WORK SUMMARY GRID
// ============================================

export interface DailyWorkSummaryGridRow {
  id: string
  persNr: string
  employeeName?: string
  department?: string
  timeTypeCode?: string
  timeTypeName?: string
  startTime?: string
  endTime?: string
  workTime?: string
  attendanceStatus?: string
  statusIcon?: string
  attendanceCategory?: string
  note?: string
  weekdayName?: string
  firstStamp?: string
  lastStamp?: string
  workMinutes: number
  sollMinutes: number
  deltaMinutes: number
  hasKrank: boolean
  hasUrlaub: boolean
  hasHomeoffice: boolean
  holidayInfo?: string
}

// ============================================
// TYPES - EMPLOYEE CONTRACT GRID
// ============================================

export interface EmployeeContractGridRow {
  id: string
  employeeContractId: number
  persNr: string
  employeeName?: string
  department?: string
  contractType: string
  weeklyHours?: number
  monthlyHours?: number
  fteFactor: number
  annualVacationDays: number
  vacationBasis: string
  employmentStartDate: string
  employmentEndDate?: string
  probationEndDate?: string
  isActive: boolean
  notes?: string
  createdAt: string
  updatedAt?: string
  contractSollMinutes: number
  contractSollTime: string
}

// ============================================
// STATUS OPTIONS
// ============================================

// Absence Workflow Status
export const ABSENCE_WORKFLOW_STATUS_OPTIONS = [
  { value: 'Alle', label: 'Alle' },
  { value: 'Eingereicht', label: 'Eingereicht' },
  { value: 'Genehmigt', label: 'Genehmigt' },
  { value: 'Abgelehnt', label: 'Abgelehnt' },
  { value: 'Entwurf', label: 'Entwurf' }
]

// Time Type Category
export const TIME_TYPE_CATEGORY_OPTIONS = [
  { value: 'Alle', label: 'Alle' },
  { value: 'Arbeitszeit', label: 'Arbeitszeit' },
  { value: 'Abwesenheit', label: 'Abwesenheit' },
  { value: 'Neutral', label: 'Neutral' }
]

// Active / Inactive Status
export const ACTIVE_STATUS_OPTIONS = [
  { value: 'Alle', label: 'Alle' },
  { value: 'Aktiv', label: 'Aktiv' },
  { value: 'Inaktiv', label: 'Inaktiv' }
]

// Holiday Type
export const HOLIDAY_TYPE_OPTIONS = [
  { value: 'Alle', label: 'Alle' },
  { value: '1', label: 'Gesetzlicher Feiertag' },
  { value: '2', label: 'Betriebsurlaub' },
  { value: '3', label: 'Sondertag' }
]

// Attendance Status
export const ATTENDANCE_STATUS_OPTIONS = [
  { value: 'Alle', label: 'Alle' },
  { value: 'Anwesend', label: 'Anwesend' },
  { value: 'Abwesend', label: 'Abwesend' },
  { value: 'Krank', label: 'Krank' },
  { value: 'Urlaub', label: 'Urlaub' },
  { value: 'Homeoffice', label: 'Homeoffice' },
  { value: 'Feiertag', label: 'Feiertag' }
]

// Contract Type
export const CONTRACT_TYPE_OPTIONS = [
  { value: 'Alle', label: 'Alle' },
  { value: 'Vollzeit', label: 'Vollzeit' },
  { value: 'Teilzeit', label: 'Teilzeit' },
  { value: 'Geringfügig', label: 'Geringfügig' },
  { value: 'Praktikum', label: 'Praktikum' }
]

// ============================================
// STATUS VARIANTS
// ============================================

const WORKFLOW_STATUS_VARIANTS: Record<
  string,
  'default' | 'secondary' | 'success' | 'warning' | 'destructive' | 'info' | 'outline'
> = {
  Eingereicht: 'warning',
  Genehmigt: 'success',
  Abgelehnt: 'destructive',
  Entwurf: 'secondary'
}

const ATTENDANCE_STATUS_VARIANTS: Record<
  string,
  'default' | 'secondary' | 'success' | 'warning' | 'destructive' | 'info' | 'outline'
> = {
  Anwesend: 'success',
  Abwesend: 'secondary',
  Krank: 'destructive',
  Urlaub: 'info',
  Homeoffice: 'info',
  Feiertag: 'outline',
  Unreported: 'warning',
  Unconfirmed: 'warning'
}

// ============================================
// WORKHOUR TRACKING COLUMNS
// ============================================

export const baseWorkhourTrackingColumns: DataGridColumn<WorkhourTrackingGridRow>[] = [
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
  // Date
  {
    field: 'date',
    header: 'Datum',
    width: 110,
    type: 'date'
  },
  // Start Time
  {
    field: 'startTime',
    header: 'Von',
    width: 80
  },
  // End Time
  {
    field: 'endTime',
    header: 'Bis',
    width: 80
  },
  // Duration
  {
    field: 'durationMinutes',
    header: 'Dauer (Min)',
    width: 110,
    type: 'number',
    align: 'right'
  },
  // Time Type Name
  {
    field: 'timeTypeName',
    header: 'Zeitart',
    width: 140
  },
  // Counts as Worktime
  {
    field: 'countsAsWorktime',
    header: 'Arbeitszeit',
    width: 100,
    type: 'boolean'
  }
]

export interface CreateWorkhourTrackingColumnsOptions {
  actions?: DataGridAction<WorkhourTrackingGridRow>[]
}

export function createWorkhourTrackingColumns({
  actions
}: CreateWorkhourTrackingColumnsOptions = {}): DataGridColumn<WorkhourTrackingGridRow>[] {
  const columns = [...baseWorkhourTrackingColumns]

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

export function createWorkhourTrackingActions(
  onViewDetail: (row: WorkhourTrackingGridRow) => void
): DataGridAction<WorkhourTrackingGridRow>[] {
  return [
    {
      icon: Eye,
      label: 'Details anzeigen',
      onClick: onViewDetail
    }
  ]
}

export const workhourTrackingFilters: DataGridFilter[] = [
  {
    id: 'date',
    field: 'date',
    label: 'Datum',
    type: 'date'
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
// ABSENCE COLUMNS
// ============================================

export const baseAbsenceColumns: DataGridColumn<AbsenceGridRow>[] = [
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
  // Absence Type Name
  {
    field: 'absenceTypeName',
    header: 'Abwesenheitsart',
    width: 160
  },
  // Start Date
  {
    field: 'startDate',
    header: 'Von',
    width: 110,
    type: 'date'
  },
  // End Date
  {
    field: 'endDate',
    header: 'Bis',
    width: 110,
    type: 'date'
  },
  // Total Days
  {
    field: 'totalDays',
    header: 'Tage',
    width: 80,
    type: 'number',
    align: 'right'
  },
  // Workflow Status (with badge)
  {
    field: 'workflowStatusText',
    header: 'Status',
    width: 130,
    render: (_value, row) => {
      const text = row.workflowStatusText || 'Unbekannt'
      const variant = WORKFLOW_STATUS_VARIANTS[text] || 'default'
      return <Badge variant={variant}>{text}</Badge>
    }
  },
  // Submitted By
  {
    field: 'submittedBy',
    header: 'Eingereicht von',
    width: 150
  },
  // Approved By
  {
    field: 'approvedBy',
    header: 'Genehmigt von',
    width: 150
  }
]

export interface CreateAbsenceColumnsOptions {
  actions?: DataGridAction<AbsenceGridRow>[]
}

export function createAbsenceColumns({
  actions
}: CreateAbsenceColumnsOptions = {}): DataGridColumn<AbsenceGridRow>[] {
  const columns = [...baseAbsenceColumns]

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

export function createAbsenceActions(
  onViewDetail: (row: AbsenceGridRow) => void
): DataGridAction<AbsenceGridRow>[] {
  return [
    {
      icon: Eye,
      label: 'Details anzeigen',
      onClick: onViewDetail
    }
  ]
}

export const absenceFilters: DataGridFilter[] = [
  {
    id: 'workflowStatus',
    field: 'workflowStatus',
    label: 'Status',
    type: 'select',
    options: ABSENCE_WORKFLOW_STATUS_OPTIONS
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
  }
]

// ============================================
// TIME TYPES COLUMNS
// ============================================

export const baseTimeTypeColumns: DataGridColumn<TimeTypeGridRow>[] = [
  // Name
  {
    field: 'name',
    header: 'Name',
    minWidth: 180,
    flex: 1,
    cellClassName: 'font-medium'
  },
  // Short Name
  {
    field: 'shortName',
    header: 'Kürzel',
    width: 100
  },
  // Designation
  {
    field: 'designation',
    header: 'Bezeichnung',
    width: 160
  },
  // Category
  {
    field: 'category',
    header: 'Kategorie',
    width: 120
  },
  // Counts as Worktime
  {
    field: 'countsAsWorktime',
    header: 'Arbeitszeit',
    width: 100,
    type: 'boolean'
  },
  // Counts for Overtime
  {
    field: 'countsForOvertime',
    header: 'Überstunden',
    width: 110,
    type: 'boolean'
  },
  // Is Active (with badge)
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
  }
]

export interface CreateTimeTypeColumnsOptions {
  actions?: DataGridAction<TimeTypeGridRow>[]
}

export function createTimeTypeColumns({
  actions
}: CreateTimeTypeColumnsOptions = {}): DataGridColumn<TimeTypeGridRow>[] {
  const columns = [...baseTimeTypeColumns]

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

export const timeTypeFilters: DataGridFilter[] = [
  {
    id: 'category',
    field: 'category',
    label: 'Kategorie',
    type: 'select',
    options: TIME_TYPE_CATEGORY_OPTIONS
  },
  {
    id: 'status',
    field: 'status',
    label: 'Status',
    type: 'select',
    options: ACTIVE_STATUS_OPTIONS
  }
]

// ============================================
// NON-WORKING DAYS COLUMNS
// ============================================

export const baseNonWorkingDayColumns: DataGridColumn<NonWorkingDayGridRow>[] = [
  // Date
  {
    field: 'date',
    header: 'Datum',
    width: 110,
    type: 'date'
  },
  // Weekday
  {
    field: 'weekday',
    header: 'Wochentag',
    width: 110
  },
  // Name
  {
    field: 'name',
    header: 'Bezeichnung',
    minWidth: 200,
    flex: 1,
    cellClassName: 'font-medium'
  },
  // Holiday Type
  {
    field: 'holidayType',
    header: 'Typ',
    width: 160,
    render: (value) => {
      const typeMap: Record<number, string> = {
        1: 'Gesetzlicher Feiertag',
        2: 'Betriebsurlaub',
        3: 'Sondertag'
      }
      return typeMap[value as number] || String(value)
    }
  },
  // Region Name
  {
    field: 'regionName',
    header: 'Region',
    width: 130
  },
  // Is Active (with badge)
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
  }
]

export interface CreateNonWorkingDayColumnsOptions {
  actions?: DataGridAction<NonWorkingDayGridRow>[]
}

export function createNonWorkingDayColumns({
  actions
}: CreateNonWorkingDayColumnsOptions = {}): DataGridColumn<NonWorkingDayGridRow>[] {
  const columns = [...baseNonWorkingDayColumns]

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

export const nonWorkingDayFilters: DataGridFilter[] = [
  {
    id: 'holidayType',
    field: 'holidayType',
    label: 'Typ',
    type: 'select',
    options: HOLIDAY_TYPE_OPTIONS
  },
  {
    id: 'region',
    field: 'region',
    label: 'Region',
    type: 'select',
    options: [] // Dynamically loaded
  },
  {
    id: 'status',
    field: 'status',
    label: 'Status',
    type: 'select',
    options: ACTIVE_STATUS_OPTIONS
  },
  {
    id: 'year',
    field: 'year',
    label: 'Jahr',
    type: 'select',
    options: [] // Dynamically loaded
  }
]

// ============================================
// DAILY WORK SUMMARY COLUMNS
// ============================================

export const baseDailyWorkSummaryColumns: DataGridColumn<DailyWorkSummaryGridRow>[] = [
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
  // Attendance Status (with badge)
  {
    field: 'attendanceStatus',
    header: 'Status',
    width: 140,
    render: (_value, row) => {
      const text = row.attendanceStatus || '–'
      const variant = ATTENDANCE_STATUS_VARIANTS[text] || 'default'
      return <Badge variant={variant}>{text}</Badge>
    }
  },
  // Work Time
  {
    field: 'workTime',
    header: 'Arbeitszeit',
    width: 110,
    align: 'right'
  },
  // First Stamp
  {
    field: 'firstStamp',
    header: 'Erster Stempel',
    width: 120
  },
  // Last Stamp
  {
    field: 'lastStamp',
    header: 'Letzter Stempel',
    width: 130
  },
  // Delta Minutes
  {
    field: 'deltaMinutes',
    header: 'Delta (Min)',
    width: 110,
    type: 'number',
    align: 'right',
    cellClassName: (row) => deltaClassName(row.deltaMinutes)
  }
]

export interface CreateDailyWorkSummaryColumnsOptions {
  actions?: DataGridAction<DailyWorkSummaryGridRow>[]
}

export function createDailyWorkSummaryColumns({
  actions
}: CreateDailyWorkSummaryColumnsOptions = {}): DataGridColumn<DailyWorkSummaryGridRow>[] {
  const columns = [...baseDailyWorkSummaryColumns]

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

export function createDailyWorkSummaryActions(
  onViewDetail: (row: DailyWorkSummaryGridRow) => void
): DataGridAction<DailyWorkSummaryGridRow>[] {
  return [
    {
      icon: Eye,
      label: 'Details anzeigen',
      onClick: onViewDetail
    }
  ]
}

export const dailyWorkSummaryFilters: DataGridFilter[] = [
  {
    id: 'date',
    field: 'date',
    label: 'Datum',
    type: 'date'
  },
  {
    id: 'attendanceFilter',
    field: 'attendanceFilter',
    label: 'Anwesenheit',
    type: 'select',
    options: ATTENDANCE_STATUS_OPTIONS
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
// EMPLOYEE CONTRACT COLUMNS
// ============================================

export const baseEmployeeContractColumns: DataGridColumn<EmployeeContractGridRow>[] = [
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
  // Contract Type
  {
    field: 'contractType',
    header: 'Vertragsart',
    width: 130
  },
  // Weekly Hours
  {
    field: 'weeklyHours',
    header: 'Wochenstunden',
    width: 130,
    type: 'number',
    align: 'right'
  },
  // Monthly Hours
  {
    field: 'monthlyHours',
    header: 'Monatsstunden',
    width: 130,
    type: 'number',
    align: 'right'
  },
  // FTE Factor
  {
    field: 'fteFactor',
    header: 'FTE-Faktor',
    width: 110,
    type: 'number',
    align: 'right'
  },
  // Annual Vacation Days
  {
    field: 'annualVacationDays',
    header: 'Urlaubstage/Jahr',
    width: 140,
    type: 'number',
    align: 'right'
  },
  // Is Active (with badge)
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
  }
]

export interface CreateEmployeeContractColumnsOptions {
  actions?: DataGridAction<EmployeeContractGridRow>[]
}

export function createEmployeeContractColumns({
  actions
}: CreateEmployeeContractColumnsOptions = {}): DataGridColumn<EmployeeContractGridRow>[] {
  const columns = [...baseEmployeeContractColumns]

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

export function createEmployeeContractActions(
  onViewDetail: (row: EmployeeContractGridRow) => void
): DataGridAction<EmployeeContractGridRow>[] {
  return [
    {
      icon: Eye,
      label: 'Details anzeigen',
      onClick: onViewDetail
    }
  ]
}

export const employeeContractFilters: DataGridFilter[] = [
  {
    id: 'contractType',
    field: 'contractType',
    label: 'Vertragsart',
    type: 'select',
    options: CONTRACT_TYPE_OPTIONS
  },
  {
    id: 'status',
    field: 'status',
    label: 'Status',
    type: 'select',
    options: ACTIVE_STATUS_OPTIONS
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
// TYPES - MONTHLY WORK SUMMARY GRID (flattened from MonthlyMatrixEntryDto)
// ============================================

export interface MonthlyWorkSummaryGridRow {
  id: string
  month: number
  monthName: string
  year: number
  totalWorkMinutes: number
  totalSollMinutes: number
  totalDeltaMinutes: number
  sickDaysCount: number
  vacationDaysCount: number
  homeofficeDaysCount: number
}

// ============================================
// MONTHLY WORK SUMMARY COLUMNS
// ============================================

export const baseMonthlyWorkSummaryColumns: DataGridColumn<MonthlyWorkSummaryGridRow>[] = [
  {
    field: 'monthName',
    header: 'Monat',
    minWidth: 120,
    flex: 1,
    cellClassName: 'font-medium'
  },
  {
    field: 'year',
    header: 'Jahr',
    width: 80,
    type: 'number',
    align: 'right'
  },
  {
    field: 'totalWorkMinutes',
    header: 'Ist (Min)',
    width: 110,
    type: 'number',
    align: 'right'
  },
  {
    field: 'totalSollMinutes',
    header: 'Soll (Min)',
    width: 110,
    type: 'number',
    align: 'right'
  },
  {
    field: 'totalDeltaMinutes',
    header: 'Delta (Min)',
    width: 110,
    type: 'number',
    align: 'right',
    cellClassName: (row) => deltaClassName(row.totalDeltaMinutes)
  },
  {
    field: 'sickDaysCount',
    header: 'Kranktage',
    width: 100,
    type: 'number',
    align: 'right'
  },
  {
    field: 'vacationDaysCount',
    header: 'Urlaubstage',
    width: 110,
    type: 'number',
    align: 'right'
  },
  {
    field: 'homeofficeDaysCount',
    header: 'Homeoffice',
    width: 110,
    type: 'number',
    align: 'right'
  }
]

export interface CreateMonthlyWorkSummaryColumnsOptions {
  actions?: DataGridAction<MonthlyWorkSummaryGridRow>[]
}

export function createMonthlyWorkSummaryColumns({
  actions
}: CreateMonthlyWorkSummaryColumnsOptions = {}): DataGridColumn<MonthlyWorkSummaryGridRow>[] {
  const columns = [...baseMonthlyWorkSummaryColumns]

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

export const monthlyWorkSummaryFilters: DataGridFilter[] = [
  {
    id: 'year',
    field: 'year',
    label: 'Jahr',
    type: 'select',
    options: [] // Dynamically loaded
  },
  {
    id: 'persNr',
    field: 'persNr',
    label: 'Mitarbeiter',
    type: 'select',
    options: [] // Dynamically loaded
  }
]

// ============================================
// TYPES - DAILY WORK SUMMARY MATRIX GRID (flattened from MatrixEmployeeDto)
// ============================================

export interface DailyWorkSummaryMatrixGridRow {
  id: string
  persNr: string
  employeeName: string
  department: string
  totalWorkMinutes: number
  totalSollMinutes: number
  totalDeltaMinutes: number
  sickDaysCount: number
  vacationDaysCount: number
  homeofficeDaysCount: number
}

// ============================================
// MONTH OPTIONS (for filter dropdowns)
// ============================================

export const MONTH_OPTIONS = [
  { value: 'Alle', label: 'Alle' },
  ...BASE_MONTH_OPTIONS.map((opt) => ({ value: opt.value, label: opt.label }))
]

// ============================================
// DAILY WORK SUMMARY MATRIX COLUMNS
// ============================================

export const baseDailyWorkSummaryMatrixColumns: DataGridColumn<DailyWorkSummaryMatrixGridRow>[] = [
  {
    field: 'employeeName',
    header: 'Mitarbeiter',
    minWidth: 180,
    flex: 1,
    cellClassName: 'font-medium'
  },
  {
    field: 'department',
    header: 'Abteilung',
    width: 120
  },
  {
    field: 'totalWorkMinutes',
    header: 'Ist (Min)',
    width: 110,
    type: 'number',
    align: 'right'
  },
  {
    field: 'totalSollMinutes',
    header: 'Soll (Min)',
    width: 110,
    type: 'number',
    align: 'right'
  },
  {
    field: 'totalDeltaMinutes',
    header: 'Delta (Min)',
    width: 110,
    type: 'number',
    align: 'right',
    cellClassName: (row) => deltaClassName(row.totalDeltaMinutes)
  },
  {
    field: 'sickDaysCount',
    header: 'Kranktage',
    width: 100,
    type: 'number',
    align: 'right'
  },
  {
    field: 'vacationDaysCount',
    header: 'Urlaubstage',
    width: 110,
    type: 'number',
    align: 'right'
  },
  {
    field: 'homeofficeDaysCount',
    header: 'Homeoffice',
    width: 110,
    type: 'number',
    align: 'right'
  }
]

export interface CreateDailyWorkSummaryMatrixColumnsOptions {
  actions?: DataGridAction<DailyWorkSummaryMatrixGridRow>[]
}

export function createDailyWorkSummaryMatrixColumns({
  actions
}: CreateDailyWorkSummaryMatrixColumnsOptions = {}): DataGridColumn<DailyWorkSummaryMatrixGridRow>[] {
  const columns = [...baseDailyWorkSummaryMatrixColumns]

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

export const dailyWorkSummaryMatrixFilters: DataGridFilter[] = [
  {
    id: 'year',
    field: 'year',
    label: 'Jahr',
    type: 'select',
    options: [] // Dynamically loaded
  },
  {
    id: 'month',
    field: 'month',
    label: 'Monat',
    type: 'select',
    options: MONTH_OPTIONS
  },
  {
    id: 'departmentFilter',
    field: 'departmentFilter',
    label: 'Abteilung',
    type: 'select',
    options: [] // Dynamically loaded
  }
]
