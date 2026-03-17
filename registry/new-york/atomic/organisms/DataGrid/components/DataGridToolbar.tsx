'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { Search, X, Download, Columns3, SlidersHorizontal } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/atomic/atoms/Button'
import { Input } from '@/components/atomic/atoms/Input'
import { Badge } from '@/components/atomic/atoms/Badge'
import { Select } from '@/components/atomic/atoms/Select'
import { SearchChip } from '@/components/atomic/molecules/SearchChip'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/atomic/atoms/DropdownMenu'
import { Tooltip } from '@/components/atomic/atoms/Tooltip'
import { DataGridSearch } from './DataGridSearch'
import { DataGridMultiFieldSearch } from './DataGridMultiFieldSearch'
import { DataGridFilterDrawer } from './DataGridFilterDrawer'
import { ActiveFilterBadges } from '@/components/atomic/molecules/ActiveFilterBadges'
import {
  getEntityColorClasses,
  getEntityIcon,
  getEntityPluralLabel,
  type SearchEntityType
} from '@/components/atomic/atoms/EntityIcon'
import { getPresetEntities } from '@/components/atomic/organisms/UnifiedSearch/config/presets'
import { getActiveFilters } from '@/components/atomic/organisms/DataGrid/utils/getActiveFilters'
import type {
  DataGridColumn,
  DataGridFilter,
  DataGridFilterValues,
  DataGridUnifiedSearchConfig,
  DataGridFilterSidebarConfig
} from '../types'

// ============================================
// Types
// ============================================

export interface DataGridToolbarProps<T> {
  /** Column definitions for column visibility toggle */
  columns?: DataGridColumn<T>[]
  /** Visible columns */
  visibleColumns?: string[]
  /** Column visibility change handler */
  onColumnVisibilityChange?: (columns: string[]) => void

  /** Enable search (legacy mode) */
  searchable?: boolean
  /** Search value (legacy mode) */
  searchValue?: string
  /** Search change handler (legacy mode) */
  onSearchChange?: (value: string) => void
  /** Search placeholder */
  searchPlaceholder?: string

  /** UnifiedSearch configuration (replaces legacy search when set) */
  unifiedSearch?: DataGridUnifiedSearchConfig
  /** Callback when free-text search is triggered (Enter key in UnifiedSearch) */
  onFreeTextSearch?: (query: string) => void

  /** Filter sidebar configuration */
  filterSidebar?: DataGridFilterSidebarConfig

  /** Filter definitions (legacy inline filters) */
  filters?: DataGridFilter[]
  /** Filter values (legacy inline filters) */
  filterValues?: DataGridFilterValues
  /** Filter change handler (legacy inline filters) */
  onFilterChange?: (values: DataGridFilterValues) => void

  /** Enable export */
  exportable?: boolean
  /** Export handler */
  onExport?: () => void
  /** Export loading state */
  isExporting?: boolean

  /** Enable column toggle */
  columnToggle?: boolean

  /** Custom start content */
  startContent?: React.ReactNode
  /** Custom end content */
  endContent?: React.ReactNode

  /** Loading state */
  isLoading?: boolean
  /** Additional className */
  className?: string
}

// ============================================
// Component
// ============================================

function DataGridToolbar<T>({
  columns,
  visibleColumns,
  onColumnVisibilityChange,
  searchable = true,
  searchValue = '',
  onSearchChange,
  searchPlaceholder = 'Suchen...',
  unifiedSearch,
  onFreeTextSearch,
  filterSidebar,
  filters,
  filterValues = {},
  onFilterChange,
  exportable = false,
  onExport,
  isExporting = false,
  columnToggle = false,
  startContent,
  endContent,
  isLoading = false,
  className
}: DataGridToolbarProps<T>) {
  const router = useRouter()

  // Filter sidebar state
  const [filterDrawerOpen, setFilterDrawerOpen] = React.useState(false)

  // Determine if we're using UnifiedSearch mode
  const useUnifiedSearchMode = !!unifiedSearch
  // Count active filters
  const activeFilterCount = Object.values(filterValues).filter((v) => v !== undefined && v !== '').length

  const unifiedFilters = React.useMemo(() => unifiedSearch?.filters ?? [], [unifiedSearch?.filters])
  const lockedUnifiedFilters = React.useMemo(() => unifiedSearch?.lockedFilters ?? [], [unifiedSearch?.lockedFilters])
  const enabledEntities = React.useMemo(() => {
    if (!unifiedSearch) return []
    return getPresetEntities(unifiedSearch.preset) as SearchEntityType[]
  }, [unifiedSearch])
  const activeSearchTypes = React.useMemo(
    () => new Set(unifiedFilters.map((filter) => filter.entityType)),
    [unifiedFilters]
  )
  const visibleSearchEntities = React.useMemo(
    () => enabledEntities.filter((entityType) => entityType !== 'freeText' && !activeSearchTypes.has(entityType)),
    [enabledEntities, activeSearchTypes]
  )
  const removableSearchFilters = React.useMemo(
    () =>
      unifiedFilters.filter(
        (filter) =>
          !lockedUnifiedFilters.some((locked) => locked.id === filter.id && locked.entityType === filter.entityType)
      ),
    [unifiedFilters, lockedUnifiedFilters]
  )
  const hasSearchIndicators = useUnifiedSearchMode && visibleSearchEntities.length > 0
  const hasSearchChips = useUnifiedSearchMode && removableSearchFilters.length > 0
  const activeSidebarFilters = React.useMemo(
    () => (filterSidebar ? getActiveFilters(filterSidebar.values ?? {}, filterSidebar.filters) : []),
    [filterSidebar]
  )
  const hasFilterBadges = activeSidebarFilters.length > 0
  // Multi-field search mode
  const isMultiFieldMode = !!unifiedSearch?.multiFieldSearch
  const multiFieldEntityFields = isMultiFieldMode && unifiedSearch?.multiFieldSearch
    ? unifiedSearch.multiFieldSearch.fields.filter((f) => !f.isFreeText)
    : []
  // Fields with active filter values → shown as SearchChips
  const multiFieldActiveFilters = multiFieldEntityFields
    .filter((f) => f.filterKey && filterValues[f.filterKey])
    .map((f) => ({ field: f, value: String(filterValues[f.filterKey!]) }))
  const hasMultiFieldChips = multiFieldActiveFilters.length > 0 || !!searchValue
  const hasActionButtons = !!(
    endContent
    || (filterSidebar && filterSidebar.filters.length > 0)
    || (columnToggle && columns && columns.length > 0)
    || exportable
  )
  const showCombinedRow =
    (!isMultiFieldMode && (hasSearchIndicators || hasSearchChips))
    || hasFilterBadges
    || (isMultiFieldMode && hasMultiFieldChips)
    || hasActionButtons

  const handleRemoveSearchFilter = React.useCallback(
    (filterId: string) => {
      if (!unifiedSearch?.onFiltersChange) return
      const filterToRemove = unifiedFilters.find((filter) => filter.id === filterId)
      if (!filterToRemove) return
      const isLocked = lockedUnifiedFilters.some(
        (locked) => locked.id === filterToRemove.id && locked.entityType === filterToRemove.entityType
      )
      if (isLocked) return

      const nextFilters = unifiedFilters.filter((filter) => filter.id !== filterId)
      unifiedSearch.onFiltersChange(nextFilters)

      if (filterToRemove.entityType === 'freeText') {
        onFreeTextSearch?.('')
      }
    },
    [unifiedSearch, unifiedFilters, lockedUnifiedFilters, onFreeTextSearch]
  )

  const handleClearSearchFilters = React.useCallback(() => {
    if (!unifiedSearch?.onFiltersChange) return
    const remainingFilters = unifiedFilters.filter((filter) =>
      lockedUnifiedFilters.some((locked) => locked.id === filter.id && locked.entityType === filter.entityType)
    )
    unifiedSearch.onFiltersChange(remainingFilters)
    onFreeTextSearch?.('')
  }, [unifiedSearch, unifiedFilters, lockedUnifiedFilters, onFreeTextSearch])

  const handleClearAllFilters = () => {
    handleClearSearchFilters()
    if (filterSidebar) {
      filterSidebar.onChange?.(filterSidebar.defaultValues ?? {})
    }
    // Clear multi-field search filters
    if (isMultiFieldMode && unifiedSearch?.multiFieldSearch) {
      const clearedValues = { ...filterValues }
      for (const field of unifiedSearch.multiFieldSearch.fields) {
        if (!field.isFreeText && field.filterKey) {
          delete clearedValues[field.filterKey]
        }
      }
      onFilterChange?.(clearedValues)
      onFreeTextSearch?.('')
    }
  }

  // Handle filter change
  const handleFilterChange = (id: string, value: string | boolean | undefined) => {
    onFilterChange?.({
      ...filterValues,
      [id]: value
    })
  }

  // Reset filters to defaults
  const handleClearFilters = () => {
    onFilterChange?.(filterSidebar?.defaultValues ?? {})
  }

  // Toggle column visibility
  const handleColumnToggle = (field: string, visible: boolean) => {
    if (!visibleColumns || !onColumnVisibilityChange) return

    if (visible) {
      onColumnVisibilityChange([...visibleColumns, field])
    } else {
      onColumnVisibilityChange(visibleColumns.filter((c) => c !== field))
    }
  }

  // Show all columns
  const handleShowAllColumns = () => {
    if (!columns || !onColumnVisibilityChange) return
    onColumnVisibilityChange(columns.map((c) => String(c.field)))
  }

  return (
    <div className={cn('flex flex-col gap-2 px-4 py-3 border-b bg-muted/30', className)}>
      {/* Main toolbar row: Search takes full width */}
      <div className='flex items-center gap-3'>
        {/* Start content */}
        {startContent}

        {/* UnifiedSearch Mode - full width */}
        {useUnifiedSearchMode && unifiedSearch && (
          <div className='flex-1 min-w-0'>
            {unifiedSearch.multiFieldSearch ? (
              <DataGridMultiFieldSearch
                fields={unifiedSearch.multiFieldSearch.fields}
                filterValues={filterValues}
                onFilterChange={(key, value) => {
                  onFilterChange?.({ ...filterValues, [key]: value })
                }}
                onClearFilter={(key) => {
                  const next = { ...filterValues }
                  delete next[key]
                  onFilterChange?.(next)
                }}
                onFreeTextSearch={onFreeTextSearch ?? (() => {})}
                searchValue={searchValue}
                disabled={isLoading}
                size='sm'
                onDirectProductNavigation={
                  unifiedSearch.enableDirectProductNavigation
                    ? (id) => router.push(`/info/product/${id}`)
                    : undefined
                }
              />
            ) : (
              <DataGridSearch
                preset={unifiedSearch.preset}
                filters={unifiedSearch.filters}
                onFiltersChange={unifiedSearch.onFiltersChange}
                lockedFilters={unifiedSearch.lockedFilters}
                onFreeTextSearch={onFreeTextSearch}
                onSearchSubmit={unifiedSearch.onSearchSubmit}
                onResultSelect={unifiedSearch.onResultSelect}
                placeholder={unifiedSearch.placeholder ?? searchPlaceholder}
                showEntityIndicators={false}
                useMockData={unifiedSearch.useMockData}
                disabled={isLoading}
                isLoading={isLoading}
                size='sm'
                enableDirectProductNavigation={unifiedSearch.enableDirectProductNavigation}
              />
            )}
          </div>
        )}

        {/* Legacy Search Mode */}
        {!useUnifiedSearchMode && searchable && (
          <div className='flex-1 max-w-sm'>
            <Input
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => onSearchChange?.(e.target.value)}
              startIcon={<Search className='h-4 w-4 text-muted-foreground' />}
              isClearable
              onClear={() => onSearchChange?.('')}
              inputSize='sm'
              disabled={isLoading}
            />
          </div>
        )}

        {/* Legacy Quick filters (inline) - only in legacy mode */}
        {!useUnifiedSearchMode && filters && filters.length > 0 && (
          <div className='flex items-center gap-2'>
            {filters.slice(0, 3).map((filter) => {
              if (filter.type === 'select' && filter.options) {
                const currentValue = filterValues[filter.id]
                return (
                  <Select
                    key={filter.id}
                    placeholder={filter.placeholder || filter.label}
                    options={[{ value: '__all__', label: `Alle ${filter.label}` }, ...filter.options]}
                    value={currentValue ? String(currentValue) : '__all__'}
                    onValueChange={(value) => handleFilterChange(filter.id, value === '__all__' ? undefined : value)}
                    size='sm'
                    className='w-[140px]'
                    disabled={isLoading}
                  />
                )
              }
              return null
            })}

            {/* More filters button (if more than 3) */}
            {filters.length > 3 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant='outline' size='sm' disabled={isLoading}>
                    <SlidersHorizontal className='h-4 w-4 mr-2' />
                    Mehr Filter
                    {activeFilterCount > 0 && (
                      <Badge variant='secondary' size='sm' className='ml-2'>
                        {activeFilterCount}
                      </Badge>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align='start' className='w-56'>
                  <DropdownMenuLabel>Weitere Filter</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {filters.slice(3).map((filter) => {
                    const currentValue = filterValues[filter.id]
                    return (
                      <div key={filter.id} className='px-2 py-2'>
                        <label className='text-xs font-medium text-muted-foreground'>{filter.label}</label>
                        {filter.type === 'select' && filter.options && (
                          <Select
                            placeholder={filter.placeholder || 'Auswählen...'}
                            options={[{ value: '__all__', label: 'Alle' }, ...filter.options]}
                            value={currentValue ? String(currentValue) : '__all__'}
                            onValueChange={(value) =>
                              handleFilterChange(filter.id, value === '__all__' ? undefined : value)
                            }
                            size='sm'
                            className='mt-1'
                          />
                        )}
                      </div>
                    )
                  })}
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {/* Clear filters */}
            {activeFilterCount > 0 && (
              <Button variant='ghost' size='sm' onClick={handleClearFilters} disabled={isLoading}>
                <X className='h-4 w-4 mr-1' />
                Filter löschen
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Combined search + filter line */}
      {showCombinedRow && (
        <div className='flex flex-wrap items-center gap-3'>
          {!isMultiFieldMode && hasSearchIndicators && (
            <div className='flex flex-wrap items-center gap-2'>
              <span className='text-xs font-medium text-muted-foreground'>Suchen nach</span>
              {visibleSearchEntities.map((entityType) => {
                const Icon = getEntityIcon(entityType)
                const label = getEntityPluralLabel(entityType)
                const colorClasses = getEntityColorClasses(entityType)
                return (
                  <span
                    key={entityType}
                    className={cn(
                      'flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-xs h-6',
                      colorClasses.bg,
                      colorClasses.border,
                      colorClasses.text,
                      'opacity-60'
                    )}
                    title={label}
                  >
                    <Icon className='h-3 w-3' />
                    <span className='hidden lg:inline'>{label}</span>
                  </span>
                )
              })}
            </div>
          )}

          {!isMultiFieldMode && hasSearchIndicators && (hasSearchChips || hasFilterBadges) && (
            <span className='h-5 w-px bg-border' aria-hidden='true' />
          )}

          {!isMultiFieldMode && hasSearchChips && (
            <div className='flex flex-wrap items-center gap-2'>
              {removableSearchFilters.map((filter) => {
                const Icon = getEntityIcon(filter.entityType)
                return (
                  <SearchChip
                    key={`${filter.entityType}-${filter.id}`}
                    entityType={filter.entityType}
                    label={filter.label}
                    sublabel={filter.sublabel}
                    image={filter.image}
                    icon={Icon}
                    onRemove={() => handleRemoveSearchFilter(filter.id)}
                    size='sm'
                    variant='compact'
                  />
                )
              })}
            </div>
          )}

          {/* Multi-field active value chips */}
          {isMultiFieldMode && hasMultiFieldChips && (
            <>
              {searchValue && (
                <SearchChip
                  entityType='freeText'
                  label={searchValue}
                  icon={Search}
                  onRemove={() => onFreeTextSearch?.('')}
                  size='sm'
                  variant='compact'
                />
              )}
              {multiFieldActiveFilters.map(({ field, value }) => {
                const Icon = field.entityType ? getEntityIcon(field.entityType) : undefined
                return (
                  <SearchChip
                    key={field.filterKey}
                    entityType={field.entityType ?? 'freeText'}
                    label={value}
                    entityLabel={field.label}
                    icon={Icon}
                    onRemove={() => {
                      if (field.filterKey) {
                        const next = { ...filterValues }
                        delete next[field.filterKey]
                        onFilterChange?.(next)
                      }
                    }}
                    size='sm'
                    variant='compact'
                  />
                )
              })}
            </>
          )}

          {filterSidebar && filterSidebar.filters.length > 0 && (
            <ActiveFilterBadges
              filters={filterSidebar.filters}
              values={filterSidebar.values ?? {}}
              onRemove={(filterId) => {
                const newValues = { ...filterSidebar.values }
                delete newValues[filterId]
                filterSidebar.onChange?.(newValues)
              }}
            />
          )}

          {(hasSearchChips || hasFilterBadges || hasMultiFieldChips) && (
            <Button
              variant='ghost'
              size='sm'
              onClick={handleClearAllFilters}
              className='h-6 gap-1 px-2 text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10'
            >
              <X className='h-3 w-3' />
              <span className='hidden sm:inline'>Alle entfernen</span>
            </Button>
          )}

          {/* Action buttons — pushed to the right */}
          {hasActionButtons && (
            <div className='flex items-center gap-2 ml-auto shrink-0'>
              {endContent}

              {filterSidebar && filterSidebar.filters.length > 0 && (
                <DataGridFilterDrawer
                  filters={filterSidebar.filters}
                  values={filterSidebar.values ?? {}}
                  defaultValues={filterSidebar.defaultValues}
                  onValuesChange={filterSidebar.onChange ?? (() => {})}
                  open={filterDrawerOpen}
                  onOpenChange={setFilterDrawerOpen}
                  title={filterSidebar.title ?? 'Erweiterte Filter'}
                  disabled={isLoading}
                  showActiveCount
                  headerContent={filterSidebar.headerContent}
                />
              )}

              {columnToggle && columns && columns.length > 0 && (
                <DropdownMenu>
                  <Tooltip content='Spalten ein-/ausblenden'>
                    <DropdownMenuTrigger asChild>
                      <Button variant='outline' size='icon' disabled={isLoading}>
                        <Columns3 className='h-4 w-4' />
                      </Button>
                    </DropdownMenuTrigger>
                  </Tooltip>
                  <DropdownMenuContent align='end' className='w-48'>
                    <DropdownMenuLabel>Sichtbare Spalten</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {columns
                      .filter((col) => col.type !== 'actions')
                      .map((column) => {
                        const field = String(column.field)
                        const isVisible = visibleColumns?.includes(field) ?? !column.hidden

                        return (
                          <DropdownMenuCheckboxItem
                            key={field}
                            checked={isVisible}
                            onCheckedChange={(checked) => handleColumnToggle(field, checked)}
                          >
                            {column.header}
                          </DropdownMenuCheckboxItem>
                        )
                      })}
                    <DropdownMenuSeparator />
                    <Button variant='ghost' size='sm' className='w-full justify-start' onClick={handleShowAllColumns}>
                      Alle anzeigen
                    </Button>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}

              {exportable && (
                <Tooltip content='Als Excel exportieren'>
                  <Button
                    variant='outline'
                    size='icon'
                    onClick={onExport}
                    disabled={isLoading || isExporting}
                    isLoading={isExporting}
                  >
                    <Download className='h-4 w-4' />
                  </Button>
                </Tooltip>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export { DataGridToolbar }
