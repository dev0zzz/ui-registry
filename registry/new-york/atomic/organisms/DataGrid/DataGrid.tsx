'use client'

import * as React from 'react'
import { useImperativeHandle, useMemo, useCallback, useLayoutEffect, useRef, useState } from 'react'
import { cva } from 'class-variance-authority'
import { ArrowUp, ArrowDown, MoreVertical } from 'lucide-react'
import { cn } from '@/lib/utils'

// Atomic components
import { Button } from '@/components/atomic/atoms/Button'
import { Checkbox } from '@/components/atomic/atoms/Checkbox'
import { ScrollArea } from '@/components/atomic/atoms/ScrollArea'
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/atomic/atoms/Table'

// Sub-components
import { DataGridToolbar } from './components/DataGridToolbar'
import { DataGridPagination } from './components/DataGridPagination'
import { DataGridEmpty } from './components/DataGridEmpty'
import { SpiralSpinner } from '@/components/atomic/atoms/SpiralSpinner'
import { Skeleton } from '@/components/atomic/atoms/Skeleton'
import { ColumnHeaderContextMenu } from './components/ColumnHeaderContextMenu'

// Cell Renderers
import { renderCellValue, renderHighlightedText, calculateActionsWidth } from './utils/cellRenderers'

// Hooks
import { useDataGridState } from './hooks/useDataGridState'
import { useColumnState } from './hooks/useColumnState'
import { useDataGridUrlSync } from './hooks/useDataGridUrlSync'

// Types
import type {
  DataGridProps,
  DataGridRef,
  DataGridColumn,
  DataGridColumnType,
  DataGridRowBase,
  SortDirection
} from './types'

// ============================================
// Type-based Column Defaults
// ============================================

/**
 * Returns default styling/alignment based on column type.
 * This eliminates the need to manually specify cellClassName and align
 * for common column types like currency, number, percent, etc.
 */
function getTypeDefaults(type?: DataGridColumnType): {
  cellClassName?: string
  align?: 'left' | 'center' | 'right'
  width?: number
} {
  switch (type) {
    case 'currency':
      return { cellClassName: 'tabular-nums', align: 'right' }
    case 'number':
      return { cellClassName: 'tabular-nums', align: 'right' }
    case 'percent':
      return { cellClassName: 'tabular-nums', align: 'right' }
    case 'countUnit':
      return { cellClassName: 'tabular-nums', align: 'right' }
    case 'date':
      return { width: 95 }
    default:
      return {}
  }
}

// ============================================
// Variants
// ============================================

const dataGridVariants = cva('flex flex-col h-full rounded-lg border bg-card overflow-hidden', {
  variants: {
    variant: {
      default: '',
      bordered: '[&_td]:border [&_th]:border'
    }
  },
  defaultVariants: {
    variant: 'default'
  }
})

// ============================================
// Sort Header Component
// ============================================

interface SortHeaderProps {
  children: React.ReactNode
  sortable?: boolean
  sorted?: SortDirection | null
  onSort?: () => void
  align?: 'left' | 'center' | 'right'
}

function SortHeader({ children, sortable, sorted, onSort, align }: SortHeaderProps) {
  if (!sortable) {
    return <>{children}</>
  }

  return (
    <Button
      type='button'
      variant='ghost'
      className={cn(
        'h-auto p-0 font-normal flex items-center gap-1 hover:text-foreground hover:bg-transparent transition-colors cursor-pointer relative group',
        align === 'right' && 'ml-auto',
        align === 'center' && 'mx-auto'
      )}
      style={{ zIndex: 10, pointerEvents: 'auto' }}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        onSort?.()
      }}
    >
      {children}
      {sorted === 'asc' && <ArrowUp className='h-4 w-4' />}
      {sorted === 'desc' && <ArrowDown className='h-4 w-4' />}
    </Button>
  )
}

// ============================================
// Sticky Column Helpers
// ============================================

interface StickyColumnInfo {
  position: 'left' | 'right' | null
  offset: number
  zIndex: number
}

/**
 * Calculate sticky column positions using measured widths when available.
 * Measured widths are used for auto-width columns that don't have explicit width set.
 */
function calculateStickyPositions<T>(
  columns: DataGridColumn<T>[],
  hasSelection: boolean,
  selectionWidth: number = 40,
  measuredWidths?: Map<string, number>
): Map<string, StickyColumnInfo> {
  const result = new Map<string, StickyColumnInfo>()

  // Helper to get column width (measured > explicit > default)
  const getColumnWidth = (col: DataGridColumn<T>, defaultWidth: number): number => {
    const field = String(col.field)
    // Use measured width if available (for auto-width columns)
    if (measuredWidths?.has(field)) {
      return measuredWidths.get(field)!
    }
    // Use explicit width if set
    if (col.width) {
      return col.width
    }
    // Use action column calculated width
    if (col.type === 'actions' && col.actions) {
      return calculateActionsWidth(col.actions.length)
    }
    // Default fallback
    return defaultWidth
  }

  // Calculate left-pinned columns
  let leftOffset = hasSelection ? selectionWidth : 0
  const leftPinned = columns.filter((c) => c.pinned === 'left')
  leftPinned.forEach((col, index) => {
    result.set(String(col.field), {
      position: 'left',
      offset: leftOffset,
      zIndex: 40 - index // Higher z-index for earlier columns
    })
    leftOffset += getColumnWidth(col, 150)
  })

  // Calculate right-pinned columns (reverse order)
  let rightOffset = 0
  const rightPinned = columns.filter((c) => c.pinned === 'right').reverse()
  rightPinned.forEach((col, index) => {
    result.set(String(col.field), {
      position: 'right',
      offset: rightOffset,
      zIndex: 40 - index
    })
    rightOffset += getColumnWidth(col, 120)
  })

  return result
}

// ============================================
// Main Component
// ============================================

function DataGridInner<T extends DataGridRowBase>(
  {
    // Data
    data = [],
    isLoading = false,
    isPending = false,
    hasFetchedOnce = false,
    isEnriching = false,
    error,

    // Columns
    columns,

    // Search
    searchable = false,
    searchPlaceholder,
    searchValue: controlledSearchValue,
    onSearchChange,

    // Filtering
    filters,
    filterValues: controlledFilterValues,
    onFilterChange,

    // Sorting
    sortable = true,
    sortState: controlledSortState,
    onSortChange,
    clientSideSort = false,

    // Pagination
    paginated = true,
    pageSize: initialPageSize = 100,
    pageSizeOptions = [100, 0],
    page: controlledPage,
    totalItems: controlledTotalItems,
    onPageChange,
    onPageSizeChange,

    // Selection
    selectionMode = 'none',
    selectedIds: controlledSelectedIds,
    onSelectionChange,

    // Row Identity
    getRowId,

    // Row events
    onRowClick,
    onRowDoubleClick,
    onRowHover,

    // Export
    exportable = false,
    onExport,

    // Column management
    columnToggle = false,
    columnReorder = false,
    columnOrder: controlledColumnOrder,
    onColumnOrderChange,
    columnPinning: controlledColumnPinning,
    onColumnPinningChange,
    gridId,
    persistColumnState = false,

    // Empty state
    emptyMessage,
    emptyIcon,

    // Content Override
    contentOverride,

    // Toolbar
    toolbarStartContent,
    toolbarEndContent,
    hideToolbar = false,

    // Summary
    summaryContent,

    // Header Content
    headerContent,

    // Footer Content
    footerContent,

    // UnifiedSearch Integration
    unifiedSearch,
    filterSidebar,

    // URL Sync
    urlSync,

    // Highlights
    highlights,

    // Styling
    className,
    rowHeight = 20,
    striped = false,
    bordered = false,
    getRowClassName,

    // Ref
    ref
  }: DataGridProps<T>,
   
  _forwardedRef?: React.Ref<DataGridRef>
) {
  // Internal state management
  const gridState = useDataGridState({ initialPageSize })

  // URL sync configuration
  const urlSyncConfig = useMemo(() => {
    if (urlSync === true) {
      return { enabled: true, prefix: '', debounceMs: 150 }
    }
    if (urlSync && typeof urlSync === 'object') {
      return {
        enabled: urlSync.enabled ?? true,
        prefix: urlSync.prefix ?? '',
        debounceMs: urlSync.debounceMs ?? 150
      }
    }
    return { enabled: false, prefix: '', debounceMs: 150 }
  }, [urlSync])

  // URL sync hook
  const urlState = useDataGridUrlSync({
    enabled: urlSyncConfig.enabled,
    prefix: urlSyncConfig.prefix,
    debounceMs: urlSyncConfig.debounceMs,
    defaults: {
      pageSize: initialPageSize
    }
  })

  // Determine if controlled or uncontrolled for each feature
  const isSearchControlled = controlledSearchValue !== undefined
  const isFilterControlled = controlledFilterValues !== undefined
  const isSortControlled = controlledSortState !== undefined
  const isPageControlled = controlledPage !== undefined
  const isSelectionControlled = controlledSelectedIds !== undefined
  const isUrlSyncEnabled = urlSyncConfig.enabled

  // Effective values (controlled > URL sync > internal)
  const searchValue = isSearchControlled
    ? controlledSearchValue
    : isUrlSyncEnabled
      ? urlState.state.search
      : gridState.state.search
  const filterValues = isFilterControlled
    ? controlledFilterValues
    : isUrlSyncEnabled
      ? urlState.state.filters
      : gridState.state.filters
  const sortState = isSortControlled
    ? controlledSortState
    : isUrlSyncEnabled
      ? urlState.state.sort
      : gridState.state.sort
  const page = isPageControlled ? controlledPage : isUrlSyncEnabled ? urlState.state.page : gridState.state.page
  const pageSize = isUrlSyncEnabled ? urlState.state.pageSize : gridState.state.pageSize

  // Extract stable method references to avoid depending on the entire gridState object
  const { setSort: gridSetSort, setPage: gridSetPage, setPageSize: gridSetPageSize } = gridState
  const gridStatePageSize = gridState.state.pageSize

  // ClientSideSort: Sync controlled props to internal gridState
  // This ensures processData() uses the correct sort/page/pageSize values
  React.useEffect(() => {
    if (!clientSideSort) return
    // Sync sort state when controlled
    if (isSortControlled && controlledSortState) {
      gridSetSort(controlledSortState)
    }
  }, [clientSideSort, isSortControlled, controlledSortState, gridSetSort])

  React.useEffect(() => {
    if (!clientSideSort) return
    // Sync page when controlled
    if (isPageControlled && controlledPage !== undefined) {
      gridSetPage(controlledPage)
    }
  }, [clientSideSort, isPageControlled, controlledPage, gridSetPage])

  React.useEffect(() => {
    if (!clientSideSort) return
    // Sync pageSize (from props or URL sync)
    if (pageSize !== gridStatePageSize) {
      gridSetPageSize(pageSize)
    }
  }, [clientSideSort, pageSize, gridStatePageSize, gridSetPageSize])
  const selectedIds = useMemo(
    () => (isSelectionControlled ? new Set(controlledSelectedIds) : gridState.state.selectedIds),
    [isSelectionControlled, controlledSelectedIds, gridState.state.selectedIds]
  )

  // Process data - use processData as dependency since it changes when sort/filter/page changes
  const { processData: gridProcessData } = gridState
  const { paginatedData, totalItems } = useMemo(() => {
    // Client-side sort mode: sort and paginate ALL data client-side
    // This is analogous to AG Grid's rowModelType: 'clientSide'
    // Used when backend doesn't support sorting for certain columns
    if (clientSideSort) {
      return gridProcessData(data, columns)
    }

    // Server-side pagination: data is already paginated, just pass through
    if (isPageControlled && controlledTotalItems !== undefined) {
      return {
        paginatedData: data,
        totalItems: controlledTotalItems
      }
    }

    // Default client-side processing (for uncontrolled grids)
    return gridProcessData(data, columns)
  }, [data, columns, gridProcessData, isPageControlled, controlledTotalItems, clientSideSort])

  // Force React to remount the entire table when filters/search change.
  // This prevents stale DOM rows from accumulating across filter switches.
  const tableContentKey = useMemo(
    () => JSON.stringify({ f: filterValues, s: searchValue }),
    [filterValues, searchValue]
  )

  // Column state management (order, pinning, visibility, persistence)
  const columnState = useColumnState({
    columns,
    gridId,
    persist: persistColumnState,
    controlledOrder: controlledColumnOrder,
    controlledPinning: controlledColumnPinning,
    onOrderChange: onColumnOrderChange,
    onPinningChange: onColumnPinningChange
  })

  // Apply type-based defaults to columns
  const processedColumns = useMemo(
    () =>
      columns.map((col) => {
        const defaults = getTypeDefaults(col.type)
        // For static cellClassName, merge with defaults
        // For function cellClassName, we'll handle it at render time
        const staticCellClassName = typeof col.cellClassName === 'string' ? col.cellClassName : undefined
        return {
          ...defaults,
          ...col,
          // Image columns: default to fixed width (prevents table space distribution from stretching them)
          autoWidth: col.autoWidth ?? (col.type === 'image' ? false : undefined),
          maxWidth: col.maxWidth ?? (col.type === 'image' ? col.width : undefined),
          // Merge cellClassName (defaults + custom) - only static part here
          cellClassName:
            typeof col.cellClassName === 'function'
              ? col.cellClassName // Keep function as-is, will be resolved at render time
              : cn(defaults.cellClassName, staticCellClassName),
          // Store type defaults for merging with function results at render time
          _typeDefaultClassName: defaults.cellClassName,
          // Use column align if specified, otherwise use type default
          align: col.align ?? defaults.align
        }
      }),
    [columns]
  )

  // Visible columns (inverse of hidden)
  const visibleColumns = React.useMemo(() => {
    const allFields = processedColumns.map((c) => String(c.field))
    return allFields.filter((f) => !columnState.hiddenColumns.includes(f))
  }, [processedColumns, columnState.hiddenColumns])

  // Drag state for column reordering
  const [draggedColumn, setDraggedColumn] = React.useState<string | null>(null)
  const [dragOverColumn, setDragOverColumn] = React.useState<string | null>(null)
  const [dragOverZone, setDragOverZone] = React.useState<'left' | 'right' | 'center' | null>(null)

  // Pending search state for immediate loading feedback on Enter
  const [isPendingSearch, setIsPendingSearch] = React.useState(false)

  // FIX: Guarantee spinner on first paint before any data can load
  // This prevents the race condition where ultra-fast API calls complete
  // before the browser paints the initial loading state
  const [isBeforeFirstPaint, setIsBeforeFirstPaint] = React.useState(true)

  // Measured column widths for accurate sticky positioning with auto-width columns
  const [measuredWidths, setMeasuredWidths] = useState<Map<string, number>>(new Map())
  const headerCellRefs = useRef<Map<string, HTMLTableCellElement>>(new Map())

  // Extract column state properties for explicit useMemo dependencies
  // This ensures React properly detects changes to columnOrder and columnPinning
  const { columnOrder, columnPinning, isPinned } = columnState

  // Visible and ordered columns with dynamic pinning
  const displayColumns = useMemo(() => {
    const visible = processedColumns.filter((c) => visibleColumns.includes(String(c.field)) || c.type === 'actions')

    // Apply dynamic pinning from columnState
    const withPinning = visible.map((col) => {
      const field = String(col.field)
      const dynamicPin = isPinned(field)
      // Dynamic pinning overrides static pinning
      if (dynamicPin !== null) {
        return { ...col, pinned: dynamicPin }
      }
      // If unpinned dynamically, remove static pinning
      if (col.pinned && !columnPinning.left.includes(field) && !columnPinning.right.includes(field)) {
        const { pinned: _pinned, ...rest } = col
        return rest as DataGridColumn<T>
      }
      return col
    })

    // Sort by column order, with pinned columns grouped
    const leftPinned = withPinning.filter((c) => c.pinned === 'left')
    const rightPinned = withPinning.filter((c) => c.pinned === 'right')
    const unpinned = withPinning.filter((c) => !c.pinned)

    // Sort each group by column order
    const sortByOrder = (cols: DataGridColumn<T>[]) =>
      [...cols].sort((a, b) => {
        const aIndex = columnOrder.indexOf(String(a.field))
        const bIndex = columnOrder.indexOf(String(b.field))
        if (aIndex === -1) return 1
        if (bIndex === -1) return -1
        return aIndex - bIndex
      })

    return [...sortByOrder(leftPinned), ...sortByOrder(unpinned), ...sortByOrder(rightPinned)]
  }, [processedColumns, visibleColumns, columnOrder, columnPinning, isPinned])

  // Calculate sticky column positions using measured widths
  const stickyPositions = useMemo(
    () => calculateStickyPositions(displayColumns, selectionMode !== 'none', 40, measuredWidths),
    [displayColumns, selectionMode, measuredWidths]
  )

  // Measure column widths for sticky positioning with auto-width columns
  useLayoutEffect(() => {
    const measureWidths = () => {
      const newWidths = new Map<string, number>()
      headerCellRefs.current.forEach((element, field) => {
        if (element) {
          // Use getBoundingClientRect for accurate width including border
          const rect = element.getBoundingClientRect()
          newWidths.set(field, rect.width)
        }
      })

      // Only update if widths changed to avoid unnecessary re-renders
      setMeasuredWidths((prev) => {
        const prevKeys = Array.from(prev.keys()).sort().join(',')
        const newKeys = Array.from(newWidths.keys()).sort().join(',')
        if (prevKeys !== newKeys) return newWidths

        let hasChanges = false
        newWidths.forEach((width, field) => {
          if (prev.get(field) !== width) {
            hasChanges = true
          }
        })
        return hasChanges ? newWidths : prev
      })
    }

    // Measure after initial render and data changes
    measureWidths()

    // Also measure on window resize for responsive layouts
    const handleResize = () => measureWidths()
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [displayColumns, data])

  // Column reorder handlers
  const handleColumnDragStart = useCallback((field: string) => {
    setDraggedColumn(field)
  }, [])

  const handleColumnDragOver = useCallback(
    (e: React.DragEvent, field: string) => {
      e.preventDefault()
      if (draggedColumn && draggedColumn !== field) {
        setDragOverColumn(field)
      }
    },
    [draggedColumn]
  )

  // Handle drag over pin zones
  const _handlePinZoneDragOver = useCallback(
    (e: React.DragEvent, zone: 'left' | 'right') => {
      e.preventDefault()
      if (draggedColumn) {
        setDragOverZone(zone)
        setDragOverColumn(null)
      }
    },
    [draggedColumn]
  )

  const handleColumnDragEnd = useCallback(() => {
    if (draggedColumn) {
      // Check if dropping on a pin zone
      if (dragOverZone) {
        // 'center' means unpin, 'left'/'right' means pin to that side
        columnState.pinColumn(draggedColumn, dragOverZone === 'center' ? null : dragOverZone)
      }
      // Check if dropping on another column (reorder)
      else if (dragOverColumn && draggedColumn !== dragOverColumn) {
        columnState.moveColumn(draggedColumn, dragOverColumn)

        // Also update pinning: if target column is pinned, pin the dragged column too
        const targetColumn = displayColumns.find((c) => String(c.field) === dragOverColumn)
        if (targetColumn?.pinned) {
          columnState.pinColumn(draggedColumn, targetColumn.pinned)
        } else {
          // If moving to unpinned area, unpin the column
          columnState.pinColumn(draggedColumn, null)
        }
      }
    }
    setDraggedColumn(null)
    setDragOverColumn(null)
    setDragOverZone(null)
  }, [draggedColumn, dragOverColumn, dragOverZone, columnState, displayColumns])

  // Handle drag leave from pin zones
  const _handlePinZoneDragLeave = useCallback(() => {
    setDragOverZone(null)
  }, [])

  // Handlers
  const handleSearchChange = useCallback(
    (value: string) => {
      // Update URL state if enabled
      if (isUrlSyncEnabled) {
        urlState.setSearch(value)
      }
      // Always update internal state for filtering to work
      gridState.setSearch(value)
      // Also notify parent if controlled
      if (isSearchControlled) {
        onSearchChange?.(value)
      }
    },
    [isSearchControlled, isUrlSyncEnabled, onSearchChange, gridState, urlState]
  )

  const handleFilterChange = useCallback(
    (values: typeof filterValues) => {
      // Update URL state if enabled
      if (isUrlSyncEnabled) {
        urlState.setFilters(values)
      }
      // Always update internal state for filtering to work
      gridState.setFilters(values)
      // Also notify parent if controlled
      if (isFilterControlled) {
        onFilterChange?.(values)
      }
    },
    [isFilterControlled, isUrlSyncEnabled, onFilterChange, gridState, urlState]
  )

  const handleSortChange = useCallback(
    (column: string) => {
      // Three-click sort cycle: none → asc → desc → none
      let newSortState: { column: string; direction: SortDirection }

      if (sortState.column !== column) {
        // Clicking a different column: start with asc
        newSortState = { column, direction: 'asc' }
      } else if (sortState.direction === 'asc') {
        // Same column, was asc: switch to desc
        newSortState = { column, direction: 'desc' }
      } else {
        // Same column, was desc: clear sort (back to none)
        newSortState = { column: '', direction: 'asc' }
      }

      // Update URL state if enabled
      if (isUrlSyncEnabled) {
        urlState.setSort(newSortState)
      }

      if (isSortControlled) {
        onSortChange?.(newSortState)
      } else {
        gridState.setSort(newSortState)
      }
    },
    [sortState, isSortControlled, isUrlSyncEnabled, onSortChange, gridState, urlState]
  )

  const handlePageChange = useCallback(
    (newPage: number) => {
      // Update URL state if enabled
      if (isUrlSyncEnabled) {
        urlState.setPage(newPage)
      }

      if (isPageControlled) {
        onPageChange?.(newPage)
      } else {
        gridState.setPage(newPage)
      }
    },
    [isPageControlled, isUrlSyncEnabled, onPageChange, gridState, urlState]
  )

  const handlePageSizeChange = useCallback(
    (newPageSize: number) => {
      // Update URL state if enabled
      if (isUrlSyncEnabled) {
        urlState.setPageSize(newPageSize)
      }
      gridState.setPageSize(newPageSize)
      onPageSizeChange?.(newPageSize)
    },
    [gridState, isUrlSyncEnabled, onPageSizeChange, urlState]
  )

  const handleSelectionToggle = useCallback(
    (id: string | number) => {
      if (selectionMode === 'none') return

      if (isSelectionControlled) {
        const newSelection = selectedIds.has(id)
          ? Array.from(selectedIds).filter((i) => i !== id)
          : selectionMode === 'single'
            ? [id]
            : [...Array.from(selectedIds), id]
        onSelectionChange?.(newSelection)
      } else {
        if (selectionMode === 'single') {
          gridState.setSelection(selectedIds.has(id) ? [] : [id])
        } else {
          gridState.toggleSelection(id)
        }
      }
    },
    [selectionMode, isSelectionControlled, selectedIds, onSelectionChange, gridState]
  )

  const handleSelectAll = useCallback(() => {
    if (selectionMode !== 'multiple') return

    const allIds = paginatedData.map((row) => row.id)
    const allSelected = allIds.every((id) => selectedIds.has(id))

    if (isSelectionControlled) {
      onSelectionChange?.(allSelected ? [] : allIds)
    } else {
      if (allSelected) {
        gridState.clearSelection()
      } else {
        gridState.selectAll(allIds)
      }
    }
  }, [selectionMode, paginatedData, selectedIds, isSelectionControlled, onSelectionChange, gridState])

  // Handle free-text search from UnifiedSearch (Enter key)
  const handleFreeTextSearch = useCallback(
    (query: string) => {
      // Show loading immediately for visual feedback (debounce can delay actual fetch)
      setIsPendingSearch(true)
      // Free-text search is treated as regular search
      handleSearchChange(query)
    },
    [handleSearchChange]
  )

  // Clear pending search state when actual loading starts or completes
  React.useEffect(() => {
    if (isLoading) {
      setIsPendingSearch(false)
    }
  }, [isLoading])

  // FIX v3: Daten sofort anzeigen, Empty State verzögern, Debounce beachten
  // Das verhindert das "Flash of Empty State" Problem bei Race Conditions:
  // - Erster Fetch returned leer (z.B. initiale Filter)
  // - Timer feuert, Empty State wird möglich
  // - Zweiter Fetch mit echten Daten kommt später
  // Lösung:
  // - Daten vorhanden → sofort anzeigen
  // - isPending (debounced fetch wartet) → Spinner zeigen
  // - Nur bei leeren Daten UND kein pending fetch → 300ms warten
  React.useEffect(() => {
    // Daten vorhanden → SOFORT anzeigen (kein Timer!)
    if (paginatedData.length > 0) {
      setIsBeforeFirstPaint(false)
      return
    }

    // Noch am Laden, erster Fetch nicht fertig, oder debounced fetch pending → Spinner zeigen
    if (isLoading || isPending || !hasFetchedOnce) {
      return
    }

    // Daten leer UND kein Fetch pending → 300ms warten bevor Empty State
    const timer = setTimeout(() => {
      setIsBeforeFirstPaint(false)
    }, 300)

    return () => clearTimeout(timer)
  }, [paginatedData.length, isLoading, isPending, hasFetchedOnce])

  // Expose ref methods
  useImperativeHandle(ref, () => ({
    resetPage: () => gridState.resetPage(),
    clearSearch: () => gridState.clearSearch(),
    clearFilters: () => gridState.clearFilters(),
    clearSelection: () => gridState.clearSelection(),
    getData: () => paginatedData,
    resetColumns: () => columnState.resetColumnState(),
    getColumnState: () => columnState.getPersistedState()
  }))

  // Check if all rows are selected
  const allRowsSelected = paginatedData.length > 0 && paginatedData.every((row) => selectedIds.has(row.id))
  const someRowsSelected = paginatedData.some((row) => selectedIds.has(row.id)) && !allRowsSelected

  return (
    <div className={cn(dataGridVariants({ variant: bordered ? 'bordered' : 'default' }), className)}>
      {/* Header Content (above toolbar - e.g., entity header for detail tabs) */}
      {headerContent}

      {/* Toolbar */}
      {!hideToolbar && (
        <DataGridToolbar
          columns={columns}
          visibleColumns={visibleColumns}
          onColumnVisibilityChange={columnState.setVisibleColumns}
          searchable={searchable}
          searchValue={searchValue}
          onSearchChange={handleSearchChange}
          searchPlaceholder={searchPlaceholder}
          unifiedSearch={unifiedSearch}
          onFreeTextSearch={handleFreeTextSearch}
          filterSidebar={filterSidebar}
          filters={filters}
          filterValues={filterValues}
          onFilterChange={handleFilterChange}
          exportable={exportable}
          onExport={onExport}
          columnToggle={columnToggle}
          startContent={toolbarStartContent}
          endContent={toolbarEndContent}
          isLoading={isLoading || isPendingSearch}
        />
      )}

      {/* Summary Content (between toolbar and table) */}
      {summaryContent}

      {/* Table */}
      <div className='flex-1 min-h-0 flex flex-col relative'>
        {/* CRITICAL FIX: Before first paint, render ONLY skeleton - nothing else.
            This prevents any flash of empty state or table during initial mount. */}
        {isBeforeFirstPaint ? (
          <div className='flex items-center justify-center h-64'>
            <SpiralSpinner size='xl' />
          </div>
        ) : contentOverride ? (
          <>
            {/* Loading spinner for content override (gallery mode, etc.) */}
            {(isLoading || isPendingSearch) && (
              <div className='absolute inset-0 z-30 bg-background/80 backdrop-blur-[1px] flex items-center justify-center'>
                <SpiralSpinner size='xl' />
              </div>
            )}
            {contentOverride}
          </>
        ) : (
          <>
            {/* Loading spinner during normal operation */}
            {(isLoading || isPendingSearch) && (
              <div className='absolute inset-0 z-30 bg-background/80 backdrop-blur-[1px] flex items-center justify-center'>
                <SpiralSpinner size='xl' />
              </div>
            )}

            {/* Progressive enrichment indicator (Phase 2 loading) */}
            {isEnriching && !isLoading && !isPendingSearch && (
              <div className='absolute top-0 left-0 right-0 z-20 h-0.5 overflow-hidden bg-primary/10'>
                <div className='h-full w-1/3 bg-primary/40 animate-[enrichment-slide_1.5s_ease-in-out_infinite]' />
              </div>
            )}

            {error ? (
              <DataGridEmpty variant='error' message={error.message} />
            ) : paginatedData.length === 0 && !isLoading && !isPendingSearch && hasFetchedOnce ? (
              // Empty State OUTSIDE the table - no horizontal scroll, centered in container
              <div className='flex-1 flex items-center justify-center'>
                <DataGridEmpty
                  variant={searchValue || Object.keys(filterValues).length > 0 ? 'search' : 'default'}
                  message={emptyMessage}
                  icon={emptyIcon}
                  activeFilters={filterValues}
                  filters={filterSidebar?.filters}
                />
              </div>
            ) : (
              <ScrollArea key={tableContentKey} size='full' orientation='both' className='flex-1 min-h-0'>
                <Table variant={striped ? 'striped' : 'default'} size='sm' noWrapper className='min-w-max'>
                  <TableHeader className='sticky top-0 z-40 shadow-sm !bg-card'>
                    <TableRow className='!bg-card'>
                      {/* Selection checkbox */}
                      {selectionMode === 'multiple' && (
                        <TableHead
                          className={cn(
                            'w-[40px] overflow-hidden !bg-card',
                            // Make selection column sticky when there are left-pinned columns
                            displayColumns.some((c) => c.pinned === 'left') && 'sticky left-0 z-[41]'
                          )}
                        >
                          <Checkbox
                            checked={allRowsSelected}
                            // indeterminate state
                            data-state={someRowsSelected ? 'indeterminate' : undefined}
                            onCheckedChange={handleSelectAll}
                            onClick={(e) => e.stopPropagation()}
                            aria-label='Alle auswählen'
                          />
                        </TableHead>
                      )}
                      {selectionMode === 'single' && (
                        <TableHead
                          className={cn(
                            'w-[40px] overflow-hidden !bg-card',
                            displayColumns.some((c) => c.pinned === 'left') && 'sticky left-0 z-[41]'
                          )}
                        />
                      )}

                      {/* Column headers */}
                      {displayColumns.map((column, colIndex) => {
                        const field = String(column.field)
                        const isSorted = sortState.column === field
                        const stickyInfo = stickyPositions.get(field)
                        const isLastLeftPinned =
                          column.pinned === 'left' &&
                          !displayColumns.slice(colIndex + 1).some((c) => c.pinned === 'left')
                        const isFirstRightPinned =
                          column.pinned === 'right' &&
                          !displayColumns.slice(0, colIndex).some((c) => c.pinned === 'right')
                        const isDragging = draggedColumn === field
                        const isDragOver = dragOverColumn === field
                        // Allow dragging all columns except actions (including pinned)
                        const canDrag = columnReorder && column.type !== 'actions'
                        // Allow pinning for non-action columns
                        const allowPinning = column.type !== 'actions'

                        return (
                          <ColumnHeaderContextMenu
                            key={field}
                            field={field}
                            headerName={column.header}
                            pinnedPosition={column.pinned || null}
                            allowPinning={allowPinning}
                            leftPinnedCount={columnState.columnPinning.left.length}
                            maxLeftPinned={5}
                            onPinChange={columnState.pinColumn}
                            onMoveLeft={columnState.moveColumnLeft}
                            onMoveRight={columnState.moveColumnRight}
                            columnIndex={colIndex}
                            totalColumns={displayColumns.length}
                          >
                            {({ onContextMenu, onMenuClick }) => (
                              <TableHead
                                ref={(el) => {
                                  if (el) {
                                    headerCellRefs.current.set(field, el)
                                  } else {
                                    headerCellRefs.current.delete(field)
                                  }
                                }}
                                className={cn(
                                  'group/header !bg-card whitespace-nowrap',
                                  // Apply text-align to match cell alignment
                                  column.align === 'right' && 'text-right',
                                  column.align === 'center' && 'text-center',
                                  // Reduce horizontal padding for badge/status columns
                                  (column.type === 'badge' || column.type === 'status') && '!px-1',
                                  // Sticky positioning (no overflow-hidden - breaks button clicks)
                                  stickyInfo && 'sticky',
                                  // Shadow for visual separation
                                  isLastLeftPinned && 'shadow-[2px_0_5px_-2px_hsl(var(--border))]',
                                  isFirstRightPinned && 'shadow-[-2px_0_5px_-2px_hsl(var(--border))]',
                                  // Drag states
                                  canDrag && 'cursor-grab select-none',
                                  isDragging && 'opacity-50 cursor-grabbing',
                                  isDragOver && 'bg-primary/10 border-l-2 border-l-primary',
                                  column.headerClassName
                                )}
                                style={{
                                  // All columns use max-content by default (content determines width)
                                  // Use autoWidth: false to disable and use explicit width instead
                                  width:
                                    column.type === 'actions' && column.actions
                                      ? calculateActionsWidth(column.actions.length)
                                      : column.autoWidth === false
                                        ? column.width
                                        : 'max-content',
                                  // Column width becomes minWidth (columns are at least this wide)
                                  minWidth: column.minWidth ?? column.width,
                                  maxWidth: column.maxWidth,
                                  flex: column.flex,
                                  ...(stickyInfo && {
                                    [stickyInfo.position === 'left' ? 'left' : 'right']: stickyInfo.offset,
                                    zIndex: stickyInfo.zIndex // Keep above body cells but under modals
                                  })
                                }}
                                draggable={canDrag}
                                onDragStart={canDrag ? () => handleColumnDragStart(field) : undefined}
                                onDragOver={canDrag ? (e) => handleColumnDragOver(e, field) : undefined}
                                onDragEnd={canDrag ? handleColumnDragEnd : undefined}
                                onDrop={canDrag ? handleColumnDragEnd : undefined}
                                onDragLeave={canDrag ? () => setDragOverColumn(null) : undefined}
                                onContextMenu={onContextMenu}
                              >
                                <div className='flex items-center w-full relative'>
                                  {/* Column menu button - absolute overlay, no flow impact */}
                                  {allowPinning && (
                                    <button
                                      type='button'
                                      draggable='false'
                                      onClick={(e) => {
                                        e.preventDefault()
                                        e.stopPropagation()
                                        onMenuClick(e)
                                      }}
                                      onMouseDown={(e) => e.stopPropagation()}
                                      className='absolute right-0 top-1/2 -translate-y-1/2 p-1 rounded bg-card hover:bg-accent text-muted-foreground hover:text-foreground transition-colors !cursor-pointer opacity-0 group-hover/header:opacity-100'
                                      title='Spaltenoptionen'
                                      style={{ zIndex: 20, pointerEvents: 'auto' }}
                                    >
                                      <MoreVertical className='h-4 w-4' />
                                    </button>
                                  )}
                                  {/* SortHeader - full width, text aligned with cell values */}
                                  <div className={cn(
                                    'flex-1 min-w-0',
                                    column.align === 'right' && 'text-right',
                                    column.align === 'center' && 'text-center'
                                  )}>
                                    <SortHeader
                                      sortable={sortable && column.sortable !== false && column.type !== 'actions'}
                                      sorted={isSorted ? sortState.direction : null}
                                      onSort={() => handleSortChange(field)}
                                      align={column.align}
                                    >
                                      {column.header}
                                    </SortHeader>
                                  </div>
                                </div>
                              </TableHead>
                            )}
                          </ColumnHeaderContextMenu>
                        )
                      })}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {/* Data rows */}
                    {paginatedData.map((row, rowIndex) => {
                      const rowId = getRowId ? getRowId(row, rowIndex) : row.id
                      const isSelected = selectedIds.has(row.id)

                      return (
                        <TableRow
                          key={rowId}
                          className={cn(
                            onRowClick && 'cursor-pointer',
                            isSelected && 'bg-primary/5',
                            getRowClassName?.(row, rowIndex)
                          )}
                          style={{ height: rowHeight }}
                          onClick={() => {
                            if (selectionMode !== 'none') {
                              handleSelectionToggle(row.id)
                            }
                            onRowClick?.(row)
                          }}
                          onDoubleClick={() => onRowDoubleClick?.(row)}
                          onMouseEnter={onRowHover ? () => onRowHover(row) : undefined}
                          data-selected={isSelected}
                        >
                          {/* Selection checkbox */}
                          {selectionMode !== 'none' && (
                            <TableCell
                              className={cn(
                                'w-[40px] overflow-hidden !bg-card',
                                // Make selection column sticky when there are left-pinned columns
                                displayColumns.some((c) => c.pinned === 'left') && 'sticky left-0 z-[30]'
                              )}
                            >
                              <Checkbox
                                checked={isSelected}
                                onCheckedChange={() => handleSelectionToggle(row.id)}
                                onClick={(e) => e.stopPropagation()}
                                aria-label={`Zeile ${row.id} auswählen`}
                              />
                            </TableCell>
                          )}

                          {/* Data cells */}
                          {displayColumns.map((column, colIndex) => {
                            const field = String(column.field)
                            const value = row[field as keyof T]
                            const stickyInfo = stickyPositions.get(field)
                            const isLastLeftPinned =
                              column.pinned === 'left' &&
                              !displayColumns.slice(colIndex + 1).some((c) => c.pinned === 'left')
                            const isFirstRightPinned =
                              column.pinned === 'right' &&
                              !displayColumns.slice(0, colIndex).some((c) => c.pinned === 'right')

                            // Resolve dynamic cellClassName if it's a function
                            const columnWithDefaults = column as typeof column & { _typeDefaultClassName?: string }
                            const resolvedCellClassName =
                              typeof column.cellClassName === 'function'
                                ? cn(columnWithDefaults._typeDefaultClassName, column.cellClassName(row))
                                : column.cellClassName

                            return (
                              <TableCell
                                key={field}
                                className={cn(
                                  // Reduce horizontal padding for badge/status columns (badges have own padding)
                                  (column.type === 'badge' || column.type === 'status') && '!px-1',
                                  // No vertical padding for image columns - thumbnail fills full row height
                                  column.type === 'image' && '!py-0 !px-1',
                                  // Sticky positioning with overflow clip, opaque background, and CSS isolation
                                  // isolation: isolate creates new stacking context to prevent text bleed-through
                                  stickyInfo && 'sticky overflow-hidden !bg-card isolate',
                                  // Shadow for visual separation
                                  isLastLeftPinned && 'shadow-[2px_0_5px_-2px_hsl(var(--border))]',
                                  isFirstRightPinned && 'shadow-[-2px_0_5px_-2px_hsl(var(--border))]',
                                  // No text wrapping by default - columns should be as wide as content
                                  // Use column.wrap: true to enable wrapping for specific columns
                                  !column.wrap && 'whitespace-nowrap overflow-hidden text-ellipsis',
                                  // Apply align via text-align (type defaults are merged in processedColumns)
                                  column.align === 'right' && 'text-right',
                                  column.align === 'center' && 'text-center',
                                  // cellClassName includes type defaults (e.g., tabular-nums) merged from processedColumns
                                  // For function cellClassName, it's resolved above with type defaults merged
                                  resolvedCellClassName
                                )}
                                style={{
                                  // All columns use max-content by default (content determines width)
                                  // Use autoWidth: false to disable and use explicit width instead
                                  width:
                                    column.type === 'actions' && column.actions
                                      ? calculateActionsWidth(column.actions.length)
                                      : column.autoWidth === false
                                        ? column.width
                                        : 'max-content',
                                  // Column width becomes minWidth (columns are at least this wide)
                                  minWidth: column.minWidth ?? column.width,
                                  maxWidth: column.maxWidth,
                                  ...(stickyInfo && {
                                    [stickyInfo.position === 'left' ? 'left' : 'right']: stickyInfo.offset,
                                    zIndex: stickyInfo.zIndex - 10 // Lower z-index than headers
                                  })
                                }}
                              >
                                {(() => {
                                  // Skeleton for enriching cells: show shimmer instead of dash while Phase 2 loads
                                  if (isEnriching && (value == null || value === '') && column.type !== 'actions') {
                                    return <Skeleton variant='text' size='xs' className='w-12' />
                                  }
                                  const highlightHtml = highlights?.[String(rowId)]?.[field]
                                  if (highlightHtml && (!column.type || column.type === 'text')) {
                                    return renderHighlightedText(highlightHtml)
                                  }
                                  return renderCellValue(column, value, row)
                                })()}
                              </TableCell>
                            )
                          })}
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </ScrollArea>
            )}
          </>
        )}
      </div>

      {/* Footer Content (between table and pagination - e.g., totals, summaries) */}
      {footerContent}

      {/* Pagination */}
      {paginated && totalItems > 0 && (
        <DataGridPagination
          page={page}
          pageSize={pageSize}
          totalItems={totalItems}
          pageSizeOptions={pageSizeOptions}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          isLoading={isLoading || isPendingSearch}
          isEnriching={isEnriching}
        />
      )}
    </div>
  )
}

// React 19: Wrap with generic support
const DataGrid = DataGridInner as <T extends DataGridRowBase>(props: DataGridProps<T>) => React.ReactElement

export { DataGrid, dataGridVariants }
export type { DataGridProps, DataGridRef }
