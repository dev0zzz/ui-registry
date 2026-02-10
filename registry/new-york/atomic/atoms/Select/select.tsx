'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'

import {
  Select as BaseSelect,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger as BaseSelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'

const selectTriggerVariants = cva('', {
  variants: {
    size: {
      sm: 'h-8 text-xs px-2',
      default: '',
      lg: 'h-11 text-base px-4',
    },
    error: {
      true: 'border-destructive focus:ring-destructive',
      false: '',
    },
  },
  defaultVariants: {
    size: 'default',
    error: false,
  },
})

export interface SelectTriggerProps
  extends React.ComponentProps<typeof BaseSelectTrigger>,
    VariantProps<typeof selectTriggerVariants> {
  ref?: React.Ref<HTMLButtonElement>
}

function SelectTrigger({
  className,
  size,
  error,
  ref,
  ...props
}: SelectTriggerProps): React.ReactElement {
  return (
    <BaseSelectTrigger
      ref={ref}
      className={cn(selectTriggerVariants({ size, error, className }))}
      {...props}
    />
  )
}

export interface SelectOption {
  value: string
  label: string
  renderLabel?: React.ReactNode
  disabled?: boolean
}

export interface SelectOptionGroup {
  label: string
  options: SelectOption[]
}

export interface SelectProps extends VariantProps<typeof selectTriggerVariants> {
  placeholder?: string
  options?: SelectOption[]
  groups?: SelectOptionGroup[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  disabled?: boolean
  name?: string
  className?: string
  ref?: React.Ref<HTMLButtonElement>
}

function Select({
  placeholder = 'Select...',
  options,
  groups,
  value,
  defaultValue,
  onValueChange,
  disabled,
  name,
  size,
  error,
  className,
  ref,
}: SelectProps): React.ReactElement {
  return (
    <BaseSelect
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      disabled={disabled}
      name={name}
    >
      <SelectTrigger ref={ref} size={size} error={error} className={className}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options?.map((option) => (
          <SelectItem key={option.value} value={option.value} disabled={option.disabled}>
            {option.renderLabel ?? option.label}
          </SelectItem>
        ))}
        {groups?.map((group, index) => (
          <React.Fragment key={group.label}>
            {index > 0 && <SelectSeparator />}
            <SelectGroup>
              <SelectLabel>{group.label}</SelectLabel>
              {group.options.map((option) => (
                <SelectItem
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                >
                  {option.renderLabel ?? option.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </React.Fragment>
        ))}
      </SelectContent>
    </BaseSelect>
  )
}

export {
  Select,
  SelectTrigger,
  selectTriggerVariants,
  BaseSelect as SelectRoot,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectValue,
}
