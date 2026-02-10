'use client'

import * as React from 'react'
import { Check, ChevronsUpDown, Loader2 } from 'lucide-react'
import { Button } from '@/components/atomic/atoms/Button'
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

export interface ComboboxOption {
  /** Unique identifier */
  value: string
  /** Display label */
  label: string
  /** Optional description */
  description?: string
  /** Optional image URL */
  image?: string
  /** Disabled state */
  disabled?: boolean
}

export interface ComboboxProps {
  /** Available options */
  options: ComboboxOption[]
  /** Selected value */
  value?: string
  /** Callback when value changes */
  onChange?: (value: string | undefined) => void
  /** Placeholder text */
  placeholder?: string
  /** Search placeholder */
  searchPlaceholder?: string
  /** Empty state message */
  emptyMessage?: string
  /** Disabled state */
  disabled?: boolean
  /** Loading state */
  isLoading?: boolean
  /** Callback when search text changes (for async search) */
  onSearchChange?: (search: string) => void
  /** Size variant */
  size?: 'sm' | 'default' | 'lg'
  /** Additional className */
  className?: string
}

function Combobox({
  options,
  value,
  onChange,
  placeholder = 'Auswählen...',
  searchPlaceholder = 'Suchen...',
  emptyMessage = 'Keine Ergebnisse gefunden.',
  disabled = false,
  isLoading = false,
  onSearchChange,
  size = 'default',
  className,
}: ComboboxProps) {
  const [open, setOpen] = React.useState(false)
  const [searchValue, setSearchValue] = React.useState('')

  const selectedOption = React.useMemo(
    () => options.find((opt) => opt.value === value),
    [options, value]
  )

  const handleSearchChange = React.useCallback(
    (search: string) => {
      setSearchValue(search)
      onSearchChange?.(search)
    },
    [onSearchChange]
  )

  const handleSelect = React.useCallback(
    (selectedValue: string) => {
      const newValue = selectedValue === value ? undefined : selectedValue
      onChange?.(newValue)
      setOpen(false)
      setSearchValue('')
    },
    [value, onChange]
  )

  const sizeClasses: Record<typeof size, string> = {
    sm: 'h-8 text-sm',
    default: 'h-10',
    lg: 'h-11 text-base',
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            'w-full justify-between font-normal',
            sizeClasses[size],
            !selectedOption && 'text-muted-foreground',
            className
          )}
          disabled={disabled}
        >
          {selectedOption ? (
            <span className="truncate">{selectedOption.label}</span>
          ) : (
            <span>{placeholder}</span>
          )}
          {isLoading ? (
            <Loader2 className="ml-2 h-4 w-4 shrink-0 animate-spin opacity-50" />
          ) : (
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
        <Command shouldFilter={!onSearchChange}>
          <CommandInput
            placeholder={searchPlaceholder}
            value={searchValue}
            onValueChange={handleSearchChange}
          />
          <CommandList>
            {isLoading ? (
              <div className="flex items-center justify-center py-6">
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <>
                <CommandEmpty>{emptyMessage}</CommandEmpty>
                <CommandGroup>
                  {options.map((option) => (
                    <CommandItem
                      key={option.value}
                      value={option.value}
                      onSelect={() => handleSelect(option.value)}
                      disabled={option.disabled}
                      className="cursor-pointer"
                    >
                      {option.image && (
                        <img
                          src={option.image}
                          alt=""
                          className="h-6 w-6 rounded-full object-cover mr-2"
                        />
                      )}
                      <div className="flex flex-col flex-1 min-w-0">
                        <span className="truncate">{option.label}</span>
                        {option.description && (
                          <span className="text-xs text-muted-foreground truncate">
                            {option.description}
                          </span>
                        )}
                      </div>
                      <Check
                        className={cn(
                          'ml-auto h-4 w-4 shrink-0',
                          value === option.value ? 'opacity-100' : 'opacity-0'
                        )}
                      />
                    </CommandItem>
                  ))}
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

Combobox.displayName = 'Combobox'

export { Combobox }
