'use client'

import * as React from 'react'
import { Filter, X, RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils'

// Atomic components
import { Button } from '@/components/atomic/atoms/Button'
import { Input } from '@/components/atomic/atoms/Input'
import { Badge } from '@/components/atomic/atoms/Badge'
import { FilterChip } from '@/components/atomic/molecules/FilterChip'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
  SheetClose
} from '@/components/atomic/atoms/Sheet'
import { Select } from '@/components/atomic/atoms/Select'
import { Checkbox } from '@/components/atomic/atoms/Checkbox'
import { Label } from '@/components/atomic/atoms/Label'
import { ScrollArea } from '@/components/atomic/atoms/ScrollArea'
import { Separator } from '@/components/atomic/atoms/Separator'
import { DatePicker } from '@/components/atomic/atoms/DatePicker'
import { Combobox } from '@/components/atomic/atoms/Combobox'
import { MultiSelectCombobox } from '@/components/atomic/atoms/MultiSelectCombobox'
import { Tooltip } from '@/components/atomic/atoms/Tooltip'

// Types
import type { DataGridFilter, DataGridFilterValues } from '../types'
import { getActiveFilters } from '../utils/getActiveFilters'

// ============================================
// Types
// ============================================

export interface DataGridFilterDrawerProps {
  /** Filter definitions */
  filters: DataGridFilter[]
  /** Current filter values */
  values: DataGridFilterValues
  /** Callback when filters change */
  onValuesChange: (values: DataGridFilterValues) => void
  /** Controlled open state */
  open?: boolean
  /** Callback when open state changes */
  onOpenChange?: (open: boolean) => void
  /** Custom trigger element (will be wrapped in SheetTrigger) - should NOT include Tooltip */
  trigger?: React.ReactNode
  /** Side of the sheet */
  side?: 'left' | 'right'
  /** Sheet size */
  size?: 'sm' | 'default' | 'lg'
  /** Title text */
  title?: string
  /** Description text */
  description?: string
  /** Apply button text */
  applyText?: string
  /** Reset button text */
  resetText?: string
  /** Default values to restore on reset (instead of clearing all) */
  defaultValues?: DataGridFilterValues
  /** Show active filter count on trigger */
  showActiveCount?: boolean
  /** Tooltip content for trigger button */
  tooltipContent?: string
  /** Hide tooltip on trigger */
  hideTooltip?: boolean
  /** Loading/disabled state */
  disabled?: boolean
  /** Additional className for content */
  className?: string
  /** Custom content rendered at the top of the filter sidebar (before filters) */
  headerContent?: React.ReactNode
}

// ============================================
// Filter Input Components
// ============================================

interface FilterInputProps {
  filter: DataGridFilter
  value: string | boolean | undefined
  onChange: (value: string | boolean | undefined) => void
  disabled?: boolean
}

function FilterInput({ filter, value, onChange, disabled }: FilterInputProps) {
  // State for autocomplete async options
  const [asyncOptions, setAsyncOptions] = React.useState<typeof filter.options>([])
  const [isSearching, setIsSearching] = React.useState(false)

  // Handle async search for autocomplete
  const handleAsyncSearch = React.useCallback(
    async (query: string) => {
      if (!filter.onSearch) return
      setIsSearching(true)
      try {
        const results = await filter.onSearch(query)
        setAsyncOptions(results)
      } finally {
        setIsSearching(false)
      }
    },
    [filter]
  )

  switch (filter.type) {
    case 'text':
      return (
        <Input
          type='text'
          placeholder={filter.placeholder ?? `${filter.label} eingeben...`}
          value={typeof value === 'string' ? value : ''}
          onChange={(e) => onChange(e.target.value || undefined)}
          disabled={disabled}
        />
      )

    case 'select':
      return (
        <Select
          placeholder={filter.placeholder ?? `${filter.label} wählen...`}
          options={filter.options?.map((opt) => ({
            value: opt.value,
            label: opt.label,
            renderLabel: opt.renderLabel,
            disabled: undefined
          }))}
          value={typeof value === 'string' ? value : undefined}
          onValueChange={(v) => onChange(v || undefined)}
          disabled={disabled}
        />
      )

    case 'boolean':
      return (
        <Select
          placeholder={filter.placeholder ?? 'Alle'}
          options={[
            { value: 'true', label: 'Ja' },
            { value: 'false', label: 'Nein' }
          ]}
          value={value === true ? 'true' : value === false ? 'false' : undefined}
          onValueChange={(v) => {
            if (v === 'true') onChange(true)
            else if (v === 'false') onChange(false)
            else onChange(undefined)
          }}
          disabled={disabled}
        />
      )

    case 'date':
      return (
        <DatePicker
          value={typeof value === 'string' ? value : undefined}
          onChange={(v) => onChange(v)}
          placeholder={filter.placeholder ?? 'Datum wählen...'}
          minDate={filter.minDate}
          maxDate={filter.maxDate}
          disabled={disabled}
        />
      )

    case 'daterange': {
      // Date range stores two values as "startDate|endDate"
      const [startDate, endDate] = typeof value === 'string' ? value.split('|') : ['', '']
      return (
        <div className='flex flex-col gap-2'>
          <div className='space-y-1'>
            <Label className='text-xs text-muted-foreground'>Von</Label>
            <DatePicker
              value={startDate || undefined}
              onChange={(v) => {
                const newValue = `${v || ''}|${endDate || ''}`
                onChange(newValue === '|' ? undefined : newValue)
              }}
              placeholder='Startdatum...'
              minDate={filter.minDate}
              maxDate={endDate || filter.maxDate}
              size='sm'
              disabled={disabled}
            />
          </div>
          <div className='space-y-1'>
            <Label className='text-xs text-muted-foreground'>Bis</Label>
            <DatePicker
              value={endDate || undefined}
              onChange={(v) => {
                const newValue = `${startDate || ''}|${v || ''}`
                onChange(newValue === '|' ? undefined : newValue)
              }}
              placeholder='Enddatum...'
              minDate={startDate || filter.minDate}
              maxDate={filter.maxDate}
              size='sm'
              disabled={disabled}
            />
          </div>
        </div>
      )
    }

    case 'checkbox':
      return (
        <div className='flex items-center space-x-2'>
          <Checkbox
            id={filter.id}
            checked={value === true}
            onCheckedChange={(checked) => onChange(checked === true ? true : undefined)}
            disabled={disabled}
          />
          <Label
            htmlFor={filter.id}
            className={cn('text-sm font-normal cursor-pointer', disabled && 'opacity-50 cursor-not-allowed')}
          >
            {filter.placeholder ?? 'Aktiviert'}
          </Label>
        </div>
      )

    case 'multiselect': {
      // For multiselect, value is stored as comma-separated string
      const selectedValues = typeof value === 'string' ? value.split(',').filter(Boolean) : []

      // Support both flat options and grouped options
      if (filter.groups && filter.groups.length > 0) {
        // Use grouped rendering
        const groups = filter.groups.map((group) => ({
          label: group.label,
          options: group.options.map((opt) => ({
            value: opt.value,
            label: opt.label,
            description: opt.description
          })),
          defaultExpanded: group.defaultExpanded
        }))

        return (
          <MultiSelectCombobox
            groups={groups}
            value={selectedValues}
            onChange={(newValues) => onChange(newValues.length > 0 ? newValues.join(',') : undefined)}
            placeholder={filter.placeholder ?? `${filter.label} wählen...`}
            searchPlaceholder='Suchen...'
            emptyMessage='Keine Optionen verfügbar'
            disabled={disabled}
            isLoading={filter.isLoading}
          />
        )
      }

      // Flat options (existing behavior)
      const options =
        filter.options?.map((opt) => ({
          value: opt.value,
          label: opt.label,
          description: opt.description
        })) ?? []

      return (
        <MultiSelectCombobox
          options={options}
          value={selectedValues}
          onChange={(newValues) => onChange(newValues.length > 0 ? newValues.join(',') : undefined)}
          placeholder={filter.placeholder ?? `${filter.label} wählen...`}
          searchPlaceholder='Suchen...'
          emptyMessage='Keine Optionen verfügbar'
          disabled={disabled}
          isLoading={filter.isLoading}
        />
      )
    }

    case 'autocomplete': {
      // Use async options if onSearch is provided, otherwise use static options
      const options = filter.onSearch
        ? (asyncOptions?.map((opt) => ({
            value: opt.value,
            label: opt.label,
            description: opt.description,
            image: opt.image
          })) ?? [])
        : (filter.options?.map((opt) => ({
            value: opt.value,
            label: opt.label,
            description: opt.description,
            image: opt.image
          })) ?? [])

      return (
        <Combobox
          options={options}
          value={typeof value === 'string' ? value : undefined}
          onChange={(v) => onChange(v)}
          placeholder={filter.placeholder ?? `${filter.label} suchen...`}
          searchPlaceholder='Suchen...'
          emptyMessage='Keine Ergebnisse gefunden.'
          isLoading={isSearching || filter.isLoading}
          onSearchChange={filter.onSearch ? handleAsyncSearch : undefined}
          disabled={disabled}
        />
      )
    }

    default:
      return null
  }
}

// ============================================
// Main Component
// ============================================

function DataGridFilterDrawer({
  filters,
  values,
  onValuesChange,
  open,
  onOpenChange,
  trigger,
  side = 'right',
  size = 'sm',
  title = 'Tabelle filtern',
  description = 'Daten nach Kriterien filtern',
  applyText = 'Anwenden',
  resetText = 'Zurücksetzen',
  defaultValues = {},
  showActiveCount = true,
  tooltipContent = 'Erweiterte Filter',
  hideTooltip = false,
  disabled = false,
  className,
  headerContent
}: DataGridFilterDrawerProps) {
  // Local state for draft values
  const [draftValues, setDraftValues] = React.useState<DataGridFilterValues>(values)

  // Sync draft values when external values change
  React.useEffect(() => {
    setDraftValues(values)
  }, [values])

  // Get active filters with labels for display (using shared utility)
  const activeFilters = React.useMemo(() => getActiveFilters(values, filters), [values, filters])

  const activeFilterCount = activeFilters.length

  // Handle filter change
  const handleFilterChange = (filterId: string, value: string | boolean | undefined) => {
    setDraftValues((prev) => ({
      ...prev,
      [filterId]: value
    }))
  }

  // Apply filters
  const handleApply = () => {
    // Clean up empty values
    const cleanedValues: DataGridFilterValues = {}
    Object.entries(draftValues).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        cleanedValues[key] = value
      }
    })
    onValuesChange(cleanedValues)
    onOpenChange?.(false)
  }

  // Reset filters to defaults
  const handleReset = () => {
    setDraftValues(defaultValues)
    onValuesChange(defaultValues)
  }

  // Clear single filter (from chip or input)
  const handleClearFilter = (filterId: string) => {
    // Clear from both draft and actual values
    setDraftValues((prev) => {
      const next = { ...prev }
      delete next[filterId]
      return next
    })
    // Also clear from actual values immediately (for chip removal)
    const newValues = { ...values }
    delete newValues[filterId]
    onValuesChange(newValues)
  }

  // Handle opening the drawer
  const handleOpen = () => {
    if (!disabled) {
      onOpenChange?.(true)
    }
  }

  // Default trigger button (icon-only with external badge)
  // Note: We use onClick instead of SheetTrigger to avoid conflicts with Tooltip's asChild pattern
  const defaultTriggerContent = (
    <div className='relative'>
      <Button variant='outline' size='icon' disabled={disabled} onClick={handleOpen} aria-label={tooltipContent}>
        <Filter className='h-4 w-4' />
      </Button>
      {showActiveCount && activeFilterCount > 0 && (
        <Badge
          variant='default'
          size='sm'
          className='absolute -top-2 -right-2 h-4 min-w-4 justify-center rounded-full px-1 pointer-events-none'
        >
          {activeFilterCount}
        </Badge>
      )}
    </div>
  )

  // If custom trigger provided, clone it with onClick handler
  const triggerContent = trigger ? <div onClick={handleOpen}>{trigger}</div> : defaultTriggerContent

  // Wrap with Tooltip if not hidden
  const triggerWithTooltip = hideTooltip ? triggerContent : <Tooltip content={tooltipContent}>{triggerContent}</Tooltip>

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      {/* Render trigger outside of Sheet's control - we manage open state manually */}
      {triggerWithTooltip}
      <SheetContent side={side} size={size} className={cn('flex flex-col', className)}>
        <SheetHeader className='mt-6'>
          <SheetTitle className='heading-1'>{title}</SheetTitle>
          <SheetDescription className='sr-only'>{description}</SheetDescription>
        </SheetHeader>

        <ScrollArea className='flex-1 min-h-0 -mx-6 px-6' orientation='vertical'>
          <div className='py-4 space-y-4'>
            {/* Custom Header Content */}
            {headerContent && (
              <>
                {headerContent}
                <Separator />
              </>
            )}

            {/* Active Filters Section */}
            {activeFilters.length > 0 && (
              <>
                <div className='space-y-3'>
                  <div className='flex items-center justify-between'>
                    <span className='text-xs font-medium text-muted-foreground'>
                      Aktive Filter ({activeFilters.length})
                    </span>
                    {activeFilters.length > 1 && (
                      <Button
                        type='button'
                        variant='ghost'
                        size='sm'
                        className='h-6 px-2 text-xs text-destructive hover:text-destructive hover:bg-destructive/10'
                        onClick={handleReset}
                      >
                        Alle entfernen
                      </Button>
                    )}
                  </div>
                  <div className='flex flex-wrap gap-2'>
                    {activeFilters.map((filter) => (
                      <FilterChip
                        key={filter.id}
                        label={filter.label}
                        value={filter.displayValue}
                        variant='primary'
                        size='sm'
                        onRemove={() => handleClearFilter(filter.id)}
                      />
                    ))}
                  </div>
                </div>
                <Separator />
              </>
            )}

            {/* Filter Inputs */}
            {filters.map((filter) => {
              const filterValue = draftValues[filter.id]
              const hasValue = filterValue !== undefined && filterValue !== ''
              // Evaluate disabled state - can be boolean or function
              const isDisabled =
                typeof filter.disabled === 'function' ? filter.disabled(draftValues) : (filter.disabled ?? false)

              return (
                <div key={filter.id} className={cn('space-y-2', isDisabled && 'opacity-60')}>
                  <div className='flex items-center justify-between'>
                    <label className={cn('text-sm font-medium text-foreground', isDisabled && 'text-muted-foreground')}>
                      {filter.label}
                    </label>
                    {hasValue && !isDisabled && (
                      <Button
                        type='button'
                        variant='ghost'
                        size='sm'
                        className='h-6 px-2 text-muted-foreground hover:text-foreground'
                        onClick={() => handleClearFilter(filter.id)}
                      >
                        <X className='h-3 w-3' />
                      </Button>
                    )}
                  </div>
                  <FilterInput
                    filter={filter}
                    value={filterValue}
                    onChange={(value) => handleFilterChange(filter.id, value)}
                    disabled={isDisabled}
                  />
                </div>
              )
            })}

            {filters.length === 0 && (
              <div className='text-center py-8 text-muted-foreground'>Keine Filter verfügbar</div>
            )}
          </div>
        </ScrollArea>

        {/* Footer Actions */}
        <SheetFooter className='border-t pt-4 flex-shrink-0'>
          <div className='flex w-full gap-2'>
            <Button
              type='button'
              variant='outline'
              className='flex-1'
              onClick={handleReset}
              disabled={Object.keys(draftValues).length === 0 && activeFilterCount === 0}
            >
              <RotateCcw className='h-4 w-4 mr-2' />
              {resetText}
            </Button>
            <SheetClose asChild>
              <Button type='button' className='flex-1' onClick={handleApply}>
                {applyText}
              </Button>
            </SheetClose>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

export { DataGridFilterDrawer }
