'use client'

import { useState, useCallback, useMemo, useEffect } from 'react'
import type { DataGridColumn, ColumnPinningState, PersistedColumnState } from '../types'

// ============================================
// Types
// ============================================

interface UseColumnStateOptions<T> {
  /** Column definitions */
  columns: DataGridColumn<T>[]
  /** Grid identifier for localStorage persistence */
  gridId?: string
  /** Enable persistence to localStorage */
  persist?: boolean
  /** Controlled column order */
  controlledOrder?: string[]
  /** Controlled column pinning */
  controlledPinning?: ColumnPinningState
  /** Order change callback */
  onOrderChange?: (order: string[]) => void
  /** Pinning change callback */
  onPinningChange?: (pinning: ColumnPinningState) => void
}

interface UseColumnStateReturn {
  /** Current column order */
  columnOrder: string[]
  /** Current column pinning state */
  columnPinning: ColumnPinningState
  /** Hidden columns */
  hiddenColumns: string[]
  /** Set column order */
  setColumnOrder: (order: string[]) => void
  /** Set column pinning */
  setColumnPinning: (pinning: ColumnPinningState) => void
  /** Toggle column visibility */
  toggleColumnVisibility: (field: string) => void
  /** Set visible columns */
  setVisibleColumns: (fields: string[]) => void
  /** Pin a column to left or right */
  pinColumn: (field: string, position: 'left' | 'right' | null) => void
  /** Move column to a new position */
  moveColumn: (fromField: string, toField: string) => void
  /** Move column one position to the left */
  moveColumnLeft: (field: string) => void
  /** Move column one position to the right */
  moveColumnRight: (field: string) => void
  /** Reset all column state to defaults */
  resetColumnState: () => void
  /** Get current state for persistence */
  getPersistedState: () => PersistedColumnState
  /** Check if a column is pinned */
  isPinned: (field: string) => 'left' | 'right' | null
}

// ============================================
// LocalStorage Helpers
// ============================================

const STORAGE_PREFIX = 'datagrid_columns_'

function loadFromStorage(gridId: string): PersistedColumnState | null {
  if (typeof window === 'undefined') return null
  try {
    const stored = localStorage.getItem(`${STORAGE_PREFIX}${gridId}`)
    if (stored) {
      return JSON.parse(stored) as PersistedColumnState
    }
  } catch (e) {
    console.warn('Failed to load column state from localStorage:', e)
  }
  return null
}

function saveToStorage(gridId: string, state: PersistedColumnState): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${gridId}`, JSON.stringify(state))
  } catch (e) {
    console.warn('Failed to save column state to localStorage:', e)
  }
}

function clearStorage(gridId: string): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.removeItem(`${STORAGE_PREFIX}${gridId}`)
  } catch (e) {
    console.warn('Failed to clear column state from localStorage:', e)
  }
}

// ============================================
// Hook
// ============================================

export function useColumnState<T>({
  columns,
  gridId,
  persist = false,
  controlledOrder,
  controlledPinning,
  onOrderChange,
  onPinningChange
}: UseColumnStateOptions<T>): UseColumnStateReturn {
  // Calculate default values from column definitions
  const defaults = useMemo(() => {
    const order = columns.map((c) => String(c.field))
    const hidden = columns.filter((c) => c.hidden).map((c) => String(c.field))
    const pinning: ColumnPinningState = {
      left: columns.filter((c) => c.pinned === 'left').map((c) => String(c.field)),
      right: columns.filter((c) => c.pinned === 'right').map((c) => String(c.field))
    }
    return { order, hidden, pinning }
  }, [columns])

  // Load initial state from storage or use defaults
  const initialState = useMemo(() => {
    if (persist && gridId) {
      const stored = loadFromStorage(gridId)
      if (stored) {
        // Merge stored order with new columns from defaults
        // This handles the case where new columns were added after the user saved their preferences
        const storedSet = new Set(stored.order)
        const newColumns = defaults.order.filter((field) => !storedSet.has(field))

        // Insert new columns at their defined position from defaults rather than appending at end
        let mergedOrder = [...stored.order]
        for (const newCol of newColumns) {
          const defaultIndex = defaults.order.indexOf(newCol)
          // Find the closest preceding column from defaults that exists in mergedOrder
          let insertIndex = 0
          for (let i = defaultIndex - 1; i >= 0; i--) {
            const precedingIdx = mergedOrder.indexOf(defaults.order[i])
            if (precedingIdx !== -1) {
              insertIndex = precedingIdx + 1
              break
            }
          }
          mergedOrder.splice(insertIndex, 0, newCol)
        }

        // Remove columns that no longer exist in defaults
        const defaultSet = new Set(defaults.order)
        const cleanedOrder = mergedOrder.filter((field) => defaultSet.has(field))

        // Merge pinning: keep stored pinning + add pinning for new columns from defaults
        const newColumnSet = new Set(newColumns)
        const mergedPinning = {
          left: [
            ...stored.pinning.left.filter((field) => defaultSet.has(field)),
            ...defaults.pinning.left.filter((field) => newColumnSet.has(field))
          ],
          right: [
            ...stored.pinning.right.filter((field) => defaultSet.has(field)),
            ...defaults.pinning.right.filter((field) => newColumnSet.has(field))
          ]
        }

        return {
          order: cleanedOrder,
          hidden: stored.hidden.filter((field) => defaultSet.has(field)),
          pinning: mergedPinning
        }
      }
    }
    return { order: defaults.order, hidden: defaults.hidden, pinning: defaults.pinning }
  }, [persist, gridId, defaults])

  // Internal state
  const [internalOrder, setInternalOrder] = useState<string[]>(initialState.order)
  const [internalPinning, setInternalPinning] = useState<ColumnPinningState>(initialState.pinning)
  const [hiddenColumns, setHiddenColumns] = useState<string[]>(initialState.hidden)

  // Sync internal state when columns change dynamically (e.g., prependColumns adding _checkbox)
  useEffect(() => {
    const currentFields = new Set(internalOrder)
    const defaultFields = new Set(defaults.order)

    const addedFields = defaults.order.filter((f) => !currentFields.has(f))
    const removedFields = internalOrder.filter((f) => !defaultFields.has(f))

    if (addedFields.length === 0 && removedFields.length === 0) return

    // Insert new columns at their default position
    let newOrder = [...internalOrder]
    for (const newCol of addedFields) {
      const defaultIndex = defaults.order.indexOf(newCol)
      let insertIndex = 0
      for (let i = defaultIndex - 1; i >= 0; i--) {
        const precedingIdx = newOrder.indexOf(defaults.order[i])
        if (precedingIdx !== -1) {
          insertIndex = precedingIdx + 1
          break
        }
      }
      newOrder.splice(insertIndex, 0, newCol)
    }

    // Remove columns that no longer exist
    if (removedFields.length > 0) {
      const removedSet = new Set(removedFields)
      newOrder = newOrder.filter((f) => !removedSet.has(f))
    }

    setInternalOrder(newOrder)

    // Add pinning for new columns from defaults
    if (addedFields.length > 0) {
      const addedSet = new Set(addedFields)
      const newLeftPins = defaults.pinning.left.filter((f) => addedSet.has(f))
      const newRightPins = defaults.pinning.right.filter((f) => addedSet.has(f))

      if (newLeftPins.length > 0 || newRightPins.length > 0) {
        setInternalPinning((prev) => ({
          left: [...prev.left.filter((f) => defaultFields.has(f)), ...newLeftPins],
          right: [...prev.right.filter((f) => defaultFields.has(f)), ...newRightPins]
        }))
      }
    }

    // Clean up hidden columns for removed fields
    if (removedFields.length > 0) {
      setHiddenColumns((prev) => prev.filter((f) => defaultFields.has(f)))
    }
  }, [defaults]) // eslint-disable-line react-hooks/exhaustive-deps

  // Controlled vs uncontrolled
  const isOrderControlled = controlledOrder !== undefined
  const isPinningControlled = controlledPinning !== undefined
  const columnOrder = isOrderControlled ? controlledOrder : internalOrder
  const columnPinning = isPinningControlled ? controlledPinning : internalPinning

  // Persist state changes to localStorage
  useEffect(() => {
    if (persist && gridId) {
      saveToStorage(gridId, {
        order: columnOrder,
        hidden: hiddenColumns,
        pinning: columnPinning
      })
    }
  }, [persist, gridId, columnOrder, hiddenColumns, columnPinning])

  // Set column order
  const setColumnOrder = useCallback(
    (order: string[]) => {
      if (isOrderControlled) {
        onOrderChange?.(order)
      } else {
        setInternalOrder(order)
      }
    },
    [isOrderControlled, onOrderChange]
  )

  // Set column pinning
  const setColumnPinning = useCallback(
    (pinning: ColumnPinningState) => {
      if (isPinningControlled) {
        onPinningChange?.(pinning)
      } else {
        setInternalPinning(pinning)
      }
    },
    [isPinningControlled, onPinningChange]
  )

  // Toggle column visibility
  const toggleColumnVisibility = useCallback((field: string) => {
    setHiddenColumns((prev) => (prev.includes(field) ? prev.filter((f) => f !== field) : [...prev, field]))
  }, [])

  // Set visible columns (inverse of hidden)
  const setVisibleColumns = useCallback(
    (fields: string[]) => {
      const allFields = columns.map((c) => String(c.field))
      const hidden = allFields.filter((f) => !fields.includes(f))
      setHiddenColumns(hidden)
    },
    [columns]
  )

  // Pin a column
  const pinColumn = useCallback(
    (field: string, position: 'left' | 'right' | null) => {
      const newPinning: ColumnPinningState = {
        left: columnPinning.left.filter((f) => f !== field),
        right: columnPinning.right.filter((f) => f !== field)
      }

      if (position === 'left') {
        newPinning.left = [...newPinning.left, field]
      } else if (position === 'right') {
        newPinning.right = [...newPinning.right, field]
      }

      setColumnPinning(newPinning)
    },
    [columnPinning, setColumnPinning]
  )

  // Move column to a new position
  const moveColumn = useCallback(
    (fromField: string, toField: string) => {
      if (fromField === toField) return

      const newOrder = [...columnOrder]
      const fromIndex = newOrder.indexOf(fromField)
      const toIndex = newOrder.indexOf(toField)

      if (fromIndex !== -1 && toIndex !== -1) {
        newOrder.splice(fromIndex, 1)
        newOrder.splice(toIndex, 0, fromField)
        setColumnOrder(newOrder)
      }
    },
    [columnOrder, setColumnOrder]
  )

  // Move column one position to the left
  const moveColumnLeft = useCallback(
    (field: string) => {
      const index = columnOrder.indexOf(field)
      if (index <= 0) return // Already at start or not found

      const newOrder = [...columnOrder]
      ;[newOrder[index - 1], newOrder[index]] = [newOrder[index], newOrder[index - 1]]
      setColumnOrder(newOrder)
    },
    [columnOrder, setColumnOrder]
  )

  // Move column one position to the right
  const moveColumnRight = useCallback(
    (field: string) => {
      const index = columnOrder.indexOf(field)
      if (index === -1 || index >= columnOrder.length - 1) return // At end or not found

      const newOrder = [...columnOrder]
      ;[newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]]
      setColumnOrder(newOrder)
    },
    [columnOrder, setColumnOrder]
  )

  // Reset to defaults
  const resetColumnState = useCallback(() => {
    setInternalOrder(defaults.order)
    setInternalPinning(defaults.pinning)
    setHiddenColumns(defaults.hidden)

    if (persist && gridId) {
      clearStorage(gridId)
    }

    // Also call callbacks for controlled components
    onOrderChange?.(defaults.order)
    onPinningChange?.(defaults.pinning)
  }, [defaults, persist, gridId, onOrderChange, onPinningChange])

  // Get current state for persistence
  const getPersistedState = useCallback(
    (): PersistedColumnState => ({
      order: columnOrder,
      hidden: hiddenColumns,
      pinning: columnPinning
    }),
    [columnOrder, hiddenColumns, columnPinning]
  )

  // Check if a column is pinned
  const isPinned = useCallback(
    (field: string): 'left' | 'right' | null => {
      if (columnPinning.left.includes(field)) return 'left'
      if (columnPinning.right.includes(field)) return 'right'
      return null
    },
    [columnPinning]
  )

  return {
    columnOrder,
    columnPinning,
    hiddenColumns,
    setColumnOrder,
    setColumnPinning,
    toggleColumnVisibility,
    setVisibleColumns,
    pinColumn,
    moveColumn,
    moveColumnLeft,
    moveColumnRight,
    resetColumnState,
    getPersistedState,
    isPinned
  }
}
