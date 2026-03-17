'use client'

import { useReducer, useCallback } from 'react'
import type {
  DataGridInternalState,
  DataGridStateAction,
  DataGridSortState,
  DataGridFilterValues,
  DataGridRowBase,
  DataGridColumn
} from '../types'

// ============================================
// Initial State
// ============================================

const createInitialState = (pageSize: number = 100): DataGridInternalState => ({
  search: '',
  filters: {},
  sort: { column: null, direction: 'asc' },
  page: 1,
  pageSize,
  selectedIds: new Set()
})

// ============================================
// Reducer
// ============================================

function dataGridReducer(state: DataGridInternalState, action: DataGridStateAction): DataGridInternalState {
  switch (action.type) {
    case 'SET_SEARCH':
      return {
        ...state,
        search: action.payload,
        page: 1 // Reset to first page on search
      }

    case 'SET_FILTER':
      return {
        ...state,
        filters: {
          ...state.filters,
          [action.payload.id]: action.payload.value
        },
        page: 1 // Reset to first page on filter change
      }

    case 'CLEAR_FILTERS':
      return {
        ...state,
        filters: {},
        page: 1
      }

    case 'SET_SORT':
      return {
        ...state,
        sort: action.payload
      }

    case 'SET_PAGE':
      return {
        ...state,
        page: action.payload
      }

    case 'SET_PAGE_SIZE':
      return {
        ...state,
        pageSize: action.payload,
        page: 1 // Reset to first page on page size change
      }

    case 'TOGGLE_SELECTION': {
      const newSelection = new Set(state.selectedIds)
      if (newSelection.has(action.payload)) {
        newSelection.delete(action.payload)
      } else {
        newSelection.add(action.payload)
      }
      return {
        ...state,
        selectedIds: newSelection
      }
    }

    case 'SET_SELECTION':
      return {
        ...state,
        selectedIds: new Set(action.payload)
      }

    case 'CLEAR_SELECTION':
      return {
        ...state,
        selectedIds: new Set()
      }

    case 'SELECT_ALL':
      return {
        ...state,
        selectedIds: new Set(action.payload)
      }

    default:
      return state
  }
}

// ============================================
// Hook
// ============================================

export interface UseDataGridStateOptions {
  initialPageSize?: number
  initialSort?: DataGridSortState
}

export interface UseDataGridStateReturn {
  state: DataGridInternalState
  // Search
  setSearch: (value: string) => void
  clearSearch: () => void
  // Filters
  setFilter: (id: string, value: string | boolean | undefined) => void
  setFilters: (values: DataGridFilterValues) => void
  clearFilters: () => void
  // Sort
  setSort: (sort: DataGridSortState) => void
  toggleSort: (column: string) => void
  // Pagination
  setPage: (page: number) => void
  setPageSize: (pageSize: number) => void
  resetPage: () => void
  // Selection
  toggleSelection: (id: string | number) => void
  setSelection: (ids: (string | number)[]) => void
  clearSelection: () => void
  selectAll: (ids: (string | number)[]) => void
  isSelected: (id: string | number) => boolean
  // Data processing
  processData: <T extends DataGridRowBase>(
    data: T[],
    columns: DataGridColumn<T>[]
  ) => {
    filteredData: T[]
    sortedData: T[]
    paginatedData: T[]
    totalItems: number
  }
}

export function useDataGridState(options: UseDataGridStateOptions = {}): UseDataGridStateReturn {
  const { initialPageSize = 100, initialSort } = options

  const [state, dispatch] = useReducer(dataGridReducer, {
    ...createInitialState(initialPageSize),
    sort: initialSort || { column: null, direction: 'asc' }
  })

  // Search actions
  const setSearch = useCallback((value: string) => {
    dispatch({ type: 'SET_SEARCH', payload: value })
  }, [])

  const clearSearch = useCallback(() => {
    dispatch({ type: 'SET_SEARCH', payload: '' })
  }, [])

  // Filter actions
  const setFilter = useCallback((id: string, value: string | boolean | undefined) => {
    dispatch({ type: 'SET_FILTER', payload: { id, value } })
  }, [])

  const setFilters = useCallback((values: DataGridFilterValues) => {
    // Clear first, then set each filter
    dispatch({ type: 'CLEAR_FILTERS' })
    Object.entries(values).forEach(([id, value]) => {
      dispatch({ type: 'SET_FILTER', payload: { id, value } })
    })
  }, [])

  const clearFilters = useCallback(() => {
    dispatch({ type: 'CLEAR_FILTERS' })
  }, [])

  // Sort actions
  const setSort = useCallback((sort: DataGridSortState) => {
    dispatch({ type: 'SET_SORT', payload: sort })
  }, [])

  const toggleSort = useCallback(
    (column: string) => {
      dispatch({
        type: 'SET_SORT',
        payload: {
          column,
          direction: state.sort.column === column && state.sort.direction === 'asc' ? 'desc' : 'asc'
        }
      })
    },
    [state.sort]
  )

  // Pagination actions
  const setPage = useCallback((page: number) => {
    dispatch({ type: 'SET_PAGE', payload: page })
  }, [])

  const setPageSize = useCallback((pageSize: number) => {
    dispatch({ type: 'SET_PAGE_SIZE', payload: pageSize })
  }, [])

  const resetPage = useCallback(() => {
    dispatch({ type: 'SET_PAGE', payload: 1 })
  }, [])

  // Selection actions
  const toggleSelection = useCallback((id: string | number) => {
    dispatch({ type: 'TOGGLE_SELECTION', payload: id })
  }, [])

  const setSelection = useCallback((ids: (string | number)[]) => {
    dispatch({ type: 'SET_SELECTION', payload: ids })
  }, [])

  const clearSelection = useCallback(() => {
    dispatch({ type: 'CLEAR_SELECTION' })
  }, [])

  const selectAll = useCallback((ids: (string | number)[]) => {
    dispatch({ type: 'SELECT_ALL', payload: ids })
  }, [])

  const isSelected = useCallback((id: string | number) => state.selectedIds.has(id), [state.selectedIds])

  // Data processing
  const processData = useCallback(
    <T extends DataGridRowBase>(data: T[], columns: DataGridColumn<T>[]) => {
      // 1. Filter by search term
      let filteredData = data
      if (state.search) {
        const searchLower = state.search.toLowerCase()
        filteredData = data.filter((row) => {
          return columns.some((col) => {
            const value = row[col.field as keyof T]
            if (value == null) return false
            return String(value).toLowerCase().includes(searchLower)
          })
        })
      }

      // 2. Apply filters
      Object.entries(state.filters).forEach(([field, filterValue]) => {
        if (filterValue === undefined || filterValue === '') return

        filteredData = filteredData.filter((row) => {
          const value = row[field as keyof T]
          if (value == null) return false

          if (typeof filterValue === 'boolean') {
            return Boolean(value) === filterValue
          }

          return String(value).toLowerCase().includes(String(filterValue).toLowerCase())
        })
      })

      // 3. Sort
      const sortedData = [...filteredData]
      if (state.sort.column) {
        const column = state.sort.column
        const direction = state.sort.direction

        sortedData.sort((a, b) => {
          const aValue = a[column as keyof T]
          const bValue = b[column as keyof T]

          if (aValue == null && bValue == null) return 0
          if (aValue == null) return 1
          if (bValue == null) return -1

          let comparison = 0
          if (typeof aValue === 'number' && typeof bValue === 'number') {
            comparison = aValue - bValue
          } else if (typeof aValue === 'string' && typeof bValue === 'string') {
            comparison = aValue.localeCompare(bValue, 'de')
          } else {
            comparison = String(aValue).localeCompare(String(bValue), 'de')
          }

          return direction === 'desc' ? -comparison : comparison
        })
      }

      // 4. Paginate
      const totalItems = sortedData.length
      const startIndex = (state.page - 1) * state.pageSize
      const paginatedData = sortedData.slice(startIndex, startIndex + state.pageSize)

      return {
        filteredData,
        sortedData,
        paginatedData,
        totalItems
      }
    },
    [state.search, state.filters, state.sort, state.page, state.pageSize]
  )

  return {
    state,
    setSearch,
    clearSearch,
    setFilter,
    setFilters,
    clearFilters,
    setSort,
    toggleSort,
    setPage,
    setPageSize,
    resetPage,
    toggleSelection,
    setSelection,
    clearSelection,
    selectAll,
    isSelected,
    processData
  }
}
