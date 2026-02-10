'use client'

import * as React from 'react'
import { Check, ChevronDown, ChevronsUpDown, Loader2, X } from 'lucide-react'
import { Button } from '@/components/atomic/atoms/Button'
import { Badge } from '@/components/atomic/atoms/Badge'
import {
  PopoverRoot as Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/atomic/atoms/Popover'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { cn } from '@/lib/utils'

export interface MultiSelectOption {
  /** Unique identifier */
  value: string
  /** Display label */
  label: string
  /** Optional description */
  description?: string
  /** Disabled state */
  disabled?: boolean
}

export interface MultiSelectGroup {
  /** Group label (e.g., "2026") */
  label: string
  /** Options in this group */
  options: MultiSelectOption[]
  /** Expanded by default? */
  defaultExpanded?: boolean
}

export interface MultiSelectComboboxProps {
  /** Available options (flat list) */
  options?: MultiSelectOption[]
  /** Grouped options (alternative to flat options) */
  groups?: MultiSelectGroup[]
  /** Selected values */
  value: string[]
  /** Callback when values change */
  onChange: (value: string[]) => void
  /** Placeholder text when no selection */
  placeholder?: string
  /** Search placeholder */
  searchPlaceholder?: string
  /** Empty state message */
  emptyMessage?: string
  /** Disabled state */
  disabled?: boolean
  /** Loading state */
  isLoading?: boolean
  /** Maximum number of selections to show as badges (rest shows as "+X more") */
  maxDisplayedSelections?: number
  /** Size variant */
  size?: 'sm' | 'default' | 'lg'
  /** Additional className */
  className?: string
}

function MultiSelectCombobox({
  options,
  groups,
  value,
  onChange,
  placeholder = 'Auswählen...',
  searchPlaceholder = 'Suchen...',
  emptyMessage = 'Keine Ergebnisse gefunden.',
  disabled = false,
  isLoading = false,
  maxDisplayedSelections = 2,
  size = 'default',
  className,
}: MultiSelectComboboxProps) {
  const [open, setOpen] = React.useState(false)
  const [searchValue, setSearchValue] = React.useState('')

  // Initialize expanded state from groups' defaultExpanded
  const [expandedGroups, setExpandedGroups] = React.useState<Record<string, boolean>>(() => {
    if (!groups) return {}
    return groups.reduce(
      (acc, group) => {
        acc[group.label] = group.defaultExpanded ?? false
        return acc
      },
      {} as Record<string, boolean>
    )
  })

  // Flatten all options for selection lookup
  const allOptions = React.useMemo(() => {
    if (groups) {
      return groups.flatMap((g) => g.options)
    }
    return options ?? []
  }, [groups, options])

  const selectedOptions = React.useMemo(
    () => allOptions.filter((opt) => value.includes(opt.value)),
    [allOptions, value]
  )

  const toggleGroup = React.useCallback((label: string) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [label]: !prev[label],
    }))
  }, [])

  const handleToggle = React.useCallback(
    (optionValue: string) => {
      const newValue = value.includes(optionValue)
        ? value.filter((v) => v !== optionValue)
        : [...value, optionValue]
      onChange(newValue)
    },
    [value, onChange]
  )

  const handleClearAll = React.useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      onChange([])
    },
    [onChange]
  )

  const sizeClasses: Record<typeof size, string> = {
    sm: 'min-h-8 text-sm',
    default: 'min-h-10',
    lg: 'min-h-11 text-base',
  }

  const displayedSelections = selectedOptions.slice(0, maxDisplayedSelections)
  const remainingCount = selectedOptions.length - maxDisplayedSelections

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            'w-full justify-between font-normal h-auto py-1.5',
            sizeClasses[size],
            selectedOptions.length === 0 && 'text-muted-foreground',
            className
          )}
          disabled={disabled}
        >
          <div className="flex flex-wrap gap-1 items-center flex-1 min-w-0">
            {selectedOptions.length === 0 ? (
              <span>{placeholder}</span>
            ) : (
              <>
                {displayedSelections.map((option) => (
                  <Badge key={option.value} variant="secondary" size="sm" className="shrink-0">
                    <span className="truncate max-w-[180px]">{option.label}</span>
                  </Badge>
                ))}
                {remainingCount > 0 && (
                  <Badge variant="secondary" size="sm" className="shrink-0">
                    +{remainingCount}
                  </Badge>
                )}
              </>
            )}
          </div>
          <div className="flex items-center gap-1 shrink-0 ml-2">
            {selectedOptions.length > 0 && (
              <button
                type="button"
                className="rounded-full p-0.5 hover:bg-muted focus:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                onClick={handleClearAll}
                aria-label="Alle entfernen"
              >
                <X className="h-4 w-4 opacity-50" />
              </button>
            )}
            {isLoading ? (
              <Loader2 className="h-4 w-4 shrink-0 animate-spin opacity-50" />
            ) : (
              <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
            )}
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
        <Command shouldFilter>
          <CommandInput
            placeholder={searchPlaceholder}
            value={searchValue}
            onValueChange={setSearchValue}
          />
          <CommandList
            data-radix-scroll-area-viewport
            data-scroll-lock-scrollable
            onWheelCapture={(e) => {
              // Manually handle scroll to bypass react-remove-scroll blocking
              const target = e.currentTarget
              if (target.scrollHeight > target.clientHeight) {
                target.scrollTop += e.deltaY
                e.stopPropagation()
              }
            }}
          >
            {isLoading ? (
              <div className="flex items-center justify-center py-6">
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <>
                <CommandEmpty>{emptyMessage}</CommandEmpty>
                {groups ? (
                  // Grouped rendering with collapsible sections
                  groups.map((group) => {
                    const groupSelectedCount = group.options.filter((opt) =>
                      value.includes(opt.value)
                    ).length
                    const isExpanded = expandedGroups[group.label]

                    return (
                      <div key={group.label}>
                        {/* Clickable group header */}
                        <div
                          className="flex items-center justify-between px-2 py-1.5 cursor-pointer hover:bg-muted/50"
                          onClick={() => toggleGroup(group.label)}
                        >
                          <span className="text-xs font-semibold text-muted-foreground">
                            {group.label}
                          </span>
                          <div className="flex items-center gap-1">
                            {groupSelectedCount > 0 && (
                              <Badge variant="secondary" size="sm">
                                {groupSelectedCount}
                              </Badge>
                            )}
                            <Badge variant="outline" size="sm">
                              {group.options.length}
                            </Badge>
                            <ChevronDown
                              className={cn(
                                'h-3 w-3 text-muted-foreground transition-transform',
                                !isExpanded && '-rotate-90'
                              )}
                            />
                          </div>
                        </div>

                        {/* Options (only when expanded) */}
                        {isExpanded && (
                          <CommandGroup>
                            {group.options.map((option) => {
                              const isSelected = value.includes(option.value)
                              return (
                                <CommandItem
                                  key={option.value}
                                  value={option.value}
                                  keywords={[option.label, option.description ?? '', group.label]}
                                  onSelect={() => handleToggle(option.value)}
                                  disabled={option.disabled}
                                  className="cursor-pointer"
                                >
                                  <div
                                    className={cn(
                                      'mr-2 flex h-4 w-4 items-center justify-center rounded-sm border border-primary',
                                      isSelected
                                        ? 'bg-primary text-primary-foreground'
                                        : 'opacity-50 [&_svg]:invisible'
                                    )}
                                  >
                                    <Check className="h-3 w-3" />
                                  </div>
                                  <div className="flex flex-col flex-1 min-w-0">
                                    <span className="truncate">{option.label}</span>
                                    {option.description && (
                                      <span className="text-xs text-muted-foreground truncate">
                                        {option.description}
                                      </span>
                                    )}
                                  </div>
                                </CommandItem>
                              )
                            })}
                          </CommandGroup>
                        )}
                      </div>
                    )
                  })
                ) : (
                  // Flat rendering (existing behavior)
                  <CommandGroup>
                    {(options ?? []).map((option) => {
                      const isSelected = value.includes(option.value)
                      return (
                        <CommandItem
                          key={option.value}
                          value={option.value}
                          keywords={[option.label, option.description ?? '']}
                          onSelect={() => handleToggle(option.value)}
                          disabled={option.disabled}
                          className="cursor-pointer"
                        >
                          <div
                            className={cn(
                              'mr-2 flex h-4 w-4 items-center justify-center rounded-sm border border-primary',
                              isSelected
                                ? 'bg-primary text-primary-foreground'
                                : 'opacity-50 [&_svg]:invisible'
                            )}
                          >
                            <Check className="h-3 w-3" />
                          </div>
                          <div className="flex flex-col flex-1 min-w-0">
                            <span className="truncate">{option.label}</span>
                            {option.description && (
                              <span className="text-xs text-muted-foreground truncate">
                                {option.description}
                              </span>
                            )}
                          </div>
                        </CommandItem>
                      )
                    })}
                  </CommandGroup>
                )}
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

MultiSelectCombobox.displayName = 'MultiSelectCombobox'

export { MultiSelectCombobox }
