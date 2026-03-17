import { CalendarDate } from '@internationalized/date'
import { ReactNode } from 'react'

export type FilterType =
  | 'switch'
  | 'dropdown'
  | 'text'
  | 'dropdownOutline'
  | 'autocomplete'
  | 'mainText'
  | 'sortDropdown'
  | 'date'
  | 'custom'

export type GridFilterOption = { key: string; value: string; label?: string; azureId?: string }

export type EntityType = 'customer' | 'product' | 'supplier' | 'order' | 'offer' | 'contract' | 'contact'

export type GridFilterParam = {
  key: string
  title: string
  value: string | boolean | undefined
  type: FilterType
  floatingFilter?: boolean
  placement: 'left-top' | 'right-top' | 'left-bottom' | 'right-bottom' | 'sidepanel'
  position: number
  options?: GridFilterOption[]
  isHidden?: boolean
  isLoading?: boolean
  isDisabled?: boolean
  autocompleteValue?: string
  showImage?: boolean
  multiSelect?: boolean
  hasResetButton?: boolean
  handleChange?: (value: unknown) => void
  handleFilterTextChange?: (value: unknown) => void
  handleButtonPress?: () => void
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>
  notClearable?: boolean
  useKeys?: boolean
  minDate?: string
  maxDate?: string
  customComponent?: ReactNode
  entityType?: EntityType
}

export interface IColumnFilter {
  colId: string
  hide: boolean
  name: string
  filter?: string
}

export interface IFilterState {
  [key: string]: string | boolean | undefined | number

  column: string
  value: string | boolean | number
  label: string
  hidden?: boolean
  isDisabled?: boolean
  ignoreRequest?: boolean
}

export type DateRange = {
  start: CalendarDate
  end: CalendarDate
}

export interface IDefaultGridSortOptions {
  sortColumn: string
  sortOrder: 'asc' | 'desc'
}
