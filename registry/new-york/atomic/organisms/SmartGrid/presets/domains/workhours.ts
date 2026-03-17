/**
 * Workhour Domain Presets
 *
 * Presets for workhour-related grids.
 */

import type { SmartGridPresetConfig } from '../types'
import type { DataGridAction } from '../../../DataGrid/types'

// Column factories
import {
  createWorkhourTrackingColumns,
  workhourTrackingFilters,
  type WorkhourTrackingGridRow,
  createAbsenceColumns,
  absenceFilters,
  type AbsenceGridRow,
  createTimeTypeColumns,
  timeTypeFilters,
  type TimeTypeGridRow,
  createNonWorkingDayColumns,
  nonWorkingDayFilters,
  type NonWorkingDayGridRow,
  createDailyWorkSummaryColumns,
  dailyWorkSummaryFilters,
  type DailyWorkSummaryGridRow,
  createEmployeeContractColumns,
  employeeContractFilters,
  type EmployeeContractGridRow,
  createMonthlyWorkSummaryColumns,
  monthlyWorkSummaryFilters,
  type MonthlyWorkSummaryGridRow,
  createDailyWorkSummaryMatrixColumns,
  dailyWorkSummaryMatrixFilters,
  type DailyWorkSummaryMatrixGridRow,
} from '../../../DataGrid/config'

// Grid service
import { gridService } from '@/api/services/grid.service'

// ============================================
// Workhour Tracking Preset
// ============================================

export const workhourTracking: SmartGridPresetConfig<WorkhourTrackingGridRow> = {
  description: 'Zeiterfassungs-Buchungen',
  adapterPreset: 'workhourTracking',
  serviceFn: gridService.workhourTracking,
  createColumns: (options) =>
    createWorkhourTrackingColumns({
      actions: options.actions as DataGridAction<WorkhourTrackingGridRow>[]
    }),
  filters: workhourTrackingFilters,
  ui: {
    searchPlaceholder: 'Suchen...',
    filterTitle: 'Buchungen filtern',
    searchPreset: 'employee'
  },
  initialSort: { column: 'date', direction: 'desc' },
  _rowType: undefined as unknown as WorkhourTrackingGridRow
}

// ============================================
// Absences Preset
// ============================================

export const absences: SmartGridPresetConfig<AbsenceGridRow> = {
  description: 'Abwesenheitsanträge',
  adapterPreset: 'absences',
  serviceFn: gridService.absences,
  createColumns: (options) =>
    createAbsenceColumns({
      actions: options.actions as DataGridAction<AbsenceGridRow>[]
    }),
  filters: absenceFilters,
  ui: {
    searchPlaceholder: 'Suchen...',
    filterTitle: 'Abwesenheiten filtern',
    searchPreset: 'employee'
  },
  initialSort: { column: 'startDate', direction: 'desc' },
  _rowType: undefined as unknown as AbsenceGridRow
}

// ============================================
// Time Types Preset
// ============================================

export const timeTypes: SmartGridPresetConfig<TimeTypeGridRow> = {
  description: 'Zeitarten (Admin)',
  adapterPreset: 'timeTypes',
  serviceFn: gridService.timeTypes,
  createColumns: (options) =>
    createTimeTypeColumns({
      actions: options.actions as DataGridAction<TimeTypeGridRow>[]
    }),
  filters: timeTypeFilters,
  ui: {
    searchPlaceholder: 'Suchen...',
    filterTitle: 'Zeitarten filtern',
    searchPreset: 'workhour'
  },
  initialSort: { column: 'name', direction: 'asc' },
  _rowType: undefined as unknown as TimeTypeGridRow
}

// ============================================
// Non-Working Days Preset
// ============================================

export const nonWorkingDays: SmartGridPresetConfig<NonWorkingDayGridRow> = {
  description: 'Feiertage und arbeitsfreie Tage',
  adapterPreset: 'nonWorkingDays',
  serviceFn: gridService.nonWorkingDays,
  createColumns: (options) =>
    createNonWorkingDayColumns({
      actions: options.actions as DataGridAction<NonWorkingDayGridRow>[]
    }),
  filters: nonWorkingDayFilters,
  ui: {
    searchPlaceholder: 'Suchen...',
    filterTitle: 'Feiertage filtern',
    searchPreset: 'workhour'
  },
  initialSort: { column: 'date', direction: 'asc' },
  _rowType: undefined as unknown as NonWorkingDayGridRow
}

// ============================================
// Daily Work Summary Preset
// ============================================

export const dailyWorkSummary: SmartGridPresetConfig<DailyWorkSummaryGridRow> = {
  description: 'Tagesübersicht Arbeitszeiten',
  adapterPreset: 'dailyWorkSummary',
  serviceFn: gridService.dailyWorkSummary,
  createColumns: (options) =>
    createDailyWorkSummaryColumns({
      actions: options.actions as DataGridAction<DailyWorkSummaryGridRow>[]
    }),
  filters: dailyWorkSummaryFilters,
  ui: {
    searchPlaceholder: 'Suchen...',
    filterTitle: 'Tagesübersicht filtern',
    searchPreset: 'employee'
  },
  initialSort: { column: 'employeeName', direction: 'asc' },
  _rowType: undefined as unknown as DailyWorkSummaryGridRow
}

// ============================================
// Employee Contracts Preset
// ============================================

export const employeeContracts: SmartGridPresetConfig<EmployeeContractGridRow> = {
  description: 'Arbeitsverträge',
  adapterPreset: 'employeeContracts',
  serviceFn: gridService.employeeContracts,
  createColumns: (options) =>
    createEmployeeContractColumns({
      actions: options.actions as DataGridAction<EmployeeContractGridRow>[]
    }),
  filters: employeeContractFilters,
  ui: {
    searchPlaceholder: 'Suchen...',
    filterTitle: 'Verträge filtern',
    searchPreset: 'employee'
  },
  initialSort: { column: 'employeeName', direction: 'asc' },
  _rowType: undefined as unknown as EmployeeContractGridRow
}

// ============================================
// Monthly Work Summary Preset
// ============================================

export const monthlyWorkSummary: SmartGridPresetConfig<MonthlyWorkSummaryGridRow> = {
  description: 'Monatsübersicht (Jahres-Matrix)',
  adapterPreset: 'monthlyWorkSummary',
  serviceFn: gridService.monthlyWorkSummary,
  createColumns: (options) =>
    createMonthlyWorkSummaryColumns({
      actions: options.actions as DataGridAction<MonthlyWorkSummaryGridRow>[]
    }),
  filters: monthlyWorkSummaryFilters,
  ui: {
    searchPlaceholder: 'Suchen...',
    filterTitle: 'Monatsübersicht filtern',
    searchPreset: 'employee'
  },
  initialSort: { column: 'month', direction: 'asc' },
  _rowType: undefined as unknown as MonthlyWorkSummaryGridRow
}

// ============================================
// Daily Work Summary Matrix Preset
// ============================================

export const dailyWorkSummaryMatrix: SmartGridPresetConfig<DailyWorkSummaryMatrixGridRow> = {
  description: 'Tages-Matrix (Mitarbeiter-Zusammenfassung)',
  adapterPreset: 'dailyWorkSummaryMatrix',
  serviceFn: gridService.dailyWorkSummaryMatrix,
  createColumns: (options) =>
    createDailyWorkSummaryMatrixColumns({
      actions: options.actions as DataGridAction<DailyWorkSummaryMatrixGridRow>[]
    }),
  filters: dailyWorkSummaryMatrixFilters,
  ui: {
    searchPlaceholder: 'Suchen...',
    filterTitle: 'Tages-Matrix filtern',
    searchPreset: 'employee'
  },
  initialSort: { column: 'employeeName', direction: 'asc' },
  _rowType: undefined as unknown as DailyWorkSummaryMatrixGridRow
}
