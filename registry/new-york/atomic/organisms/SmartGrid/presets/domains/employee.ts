/**
 * Employee Domain Presets
 *
 * Presets for employee-related grids.
 */

import type { SmartGridPresetConfig } from '../types'

// Column factories
import {
  createEmployeeColumns,
  employeeFilters,
  type EmployeeGridRow,
  createEmployeeChangeHistoryColumns,
  employeeChangeHistoryFilters,
  type EmployeeChangeHistoryGridRow,
  type CreateEmployeeChangeHistoryColumnsOptions,
  createEmployeePresenceColumns,
  employeePresenceFilters,
  type EmployeePresenceGridRow,
  createEmployeeDocumentColumns,
  employeeDocumentFilters,
  type EmployeeDocumentGridRow,
  type EmployeeDocumentActionsParams
} from '../../../DataGrid/config'
import type { DataGridAction } from '../../../DataGrid/types'

// Grid service
import { gridService } from '@/api/services/grid.service'

// ============================================
// Employee Presets
// ============================================

export const employees: SmartGridPresetConfig<EmployeeGridRow> = {
  description: 'Mitarbeiter (mit optionalem Abteilungskontext)',
  adapterPreset: 'employees',
  serviceFn: gridService.users,
  createColumns: (options) =>
    createEmployeeColumns({
      actions: options.actions as DataGridAction<EmployeeGridRow>[]
    }),
  filters: employeeFilters,
  // departmentName context mapping (Backend expects NAME, not ID)
  contextIdMapping: { prop: 'departmentName' as const, backendKey: 'department' },
  ui: {
    searchPlaceholder: 'Suchen...',
    filterTitle: 'Mitarbeiter filtern',
    searchPreset: 'employee'
  },
  initialSort: { column: 'id', direction: 'asc' },
  _rowType: undefined as unknown as EmployeeGridRow
}

export const employeePresences: SmartGridPresetConfig<EmployeePresenceGridRow> = {
  description: 'Mitarbeiter-Anwesenheiten',
  adapterPreset: 'employeePresences',
  serviceFn: gridService.employeePresences,
  createColumns: (options) =>
    createEmployeePresenceColumns({
      actions: options.actions as DataGridAction<EmployeePresenceGridRow>[]
    }),
  filters: employeePresenceFilters,
  // department context mapping
  contextIdMapping: { prop: 'departmentName' as const, backendKey: 'department' },
  ui: {
    searchPlaceholder: 'Suchen...',
    filterTitle: 'Anwesenheiten filtern',
    searchPreset: 'employee'
  },
  initialSort: { column: 'date', direction: 'desc' },
  _rowType: undefined as unknown as EmployeePresenceGridRow
}

// ============================================
// Employee Documents Preset
// ============================================

export const employeeDocuments: SmartGridPresetConfig<EmployeeDocumentGridRow> = {
  description: 'Dokumente eines Mitarbeiters',
  adapterPreset: 'employeeDocuments',
  serviceFn: gridService.employeeDocuments,
  createColumns: (options) =>
    createEmployeeDocumentColumns({
      // Actions are passed via custom options, not DataGridAction[]
      actions: options.actions as unknown as EmployeeDocumentActionsParams
    }),
  filters: employeeDocumentFilters,
  contextIdMapping: { prop: 'employeeId' as const, backendKey: 'employeeId' },
  ui: {
    searchPlaceholder: 'Suchen...',
    filterTitle: 'Dokumente filtern',
    searchPreset: 'employee'
  },
  initialSort: { column: 'createdAt', direction: 'desc' },
  _rowType: undefined as unknown as EmployeeDocumentGridRow
}

// ============================================
// Employee History Preset (Detail Tab)
// ============================================

export const employeeHistory: SmartGridPresetConfig<EmployeeChangeHistoryGridRow> = {
  description: 'Änderungsverlauf eines Mitarbeiters',
  adapterPreset: 'userChangeHistories',
  serviceFn: gridService.userChangeHistories,
  createColumns: (options) =>
    createEmployeeChangeHistoryColumns(options.actions as unknown as CreateEmployeeChangeHistoryColumnsOptions),
  filters: employeeChangeHistoryFilters,
  contextIdMapping: { prop: 'employeeId' as const, backendKey: 'employeeId' },
  ui: {
    searchPlaceholder: 'Suchen...',
    filterTitle: 'Änderungsverlauf filtern',
    searchPreset: 'employee'
  },
  initialSort: { column: 'createdAt', direction: 'desc' },
  _rowType: undefined as unknown as EmployeeChangeHistoryGridRow
}

// ============================================
// Employee Change History Preset (Full Page)
// ============================================

export const employeeChangeHistory: SmartGridPresetConfig<EmployeeChangeHistoryGridRow> = {
  description: 'Änderungsverlauf aller Mitarbeiter',
  adapterPreset: 'userChangeHistories',
  serviceFn: gridService.userChangeHistories,
  createColumns: (options) =>
    createEmployeeChangeHistoryColumns(options.actions as unknown as CreateEmployeeChangeHistoryColumnsOptions),
  filters: employeeChangeHistoryFilters,
  // No contextIdMapping - Full Page Grid
  ui: {
    searchPlaceholder: 'Suchen...',
    filterTitle: 'Änderungen filtern',
    searchPreset: 'employee'
  },
  initialSort: { column: 'createdAt', direction: 'desc' },
  _rowType: undefined as unknown as EmployeeChangeHistoryGridRow
}
