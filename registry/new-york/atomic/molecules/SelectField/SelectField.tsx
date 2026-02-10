'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { Label } from '@/components/atomic/atoms/Label'
import { Select, type SelectOption, type SelectOptionGroup } from '@/components/atomic/atoms/Select'
import { Spinner } from '@/components/atomic/atoms/Spinner'

// ============================================
// Variants
// ============================================

const selectFieldVariants = cva('', {
  variants: {
    /** Spacing between label and select */
    spacing: {
      sm: 'space-y-1',
      default: 'space-y-2',
      lg: 'space-y-3',
    },
  },
  defaultVariants: {
    spacing: 'default',
  },
})

// ============================================
// Types
// ============================================

export interface SelectFieldProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'>,
    VariantProps<typeof selectFieldVariants> {
  /** Ref to the container element */
  ref?: React.Ref<HTMLDivElement>
  /** Label text */
  label: string
  /** HTML id for the select */
  htmlFor?: string
  /** Show required indicator (*) */
  required?: boolean
  /** Show optional text */
  optional?: boolean
  /** Error message */
  error?: string
  /** Description/hint text */
  description?: string
  /** Placeholder text */
  placeholder?: string
  /** Options array */
  options?: SelectOption[]
  /** Grouped options */
  groups?: SelectOptionGroup[]
  /** Selected value */
  value?: string
  /** Default selected value */
  defaultValue?: string
  /** Change handler */
  onValueChange?: (value: string) => void
  /** Disabled state */
  disabled?: boolean
  /** Loading state - shows spinner in trigger */
  loading?: boolean
  /** Select size */
  size?: 'sm' | 'default' | 'lg'
  /** Additional classes for the label */
  labelClassName?: string
  /** Additional classes for the select */
  selectClassName?: string
}

// ============================================
// Component
// ============================================

/**
 * SelectField - Label + Select wrapper molecule
 *
 * Provides consistent spacing and layout for select fields.
 * Supports loading state, error messages, and all Select props.
 *
 * @example
 * ```tsx
 * // Basic usage
 * <SelectField
 *   label="Audience"
 *   options={[
 *     { value: 'new', label: 'Neukunden' },
 *     { value: 'existing', label: 'Bestandskunden' },
 *   ]}
 *   value={audience}
 *   onValueChange={setAudience}
 * />
 *
 * // With loading state
 * <SelectField
 *   label="Filialen"
 *   loading={isLoadingBranches}
 *   options={branches}
 *   placeholder="Filiale wählen..."
 * />
 *
 * // With error
 * <SelectField
 *   label="Status"
 *   required
 *   error="Bitte Status auswählen"
 *   options={statusOptions}
 * />
 *
 * // With grouped options
 * <SelectField
 *   label="Kategorie"
 *   groups={[
 *     { label: 'Aktiv', options: activeCategories },
 *     { label: 'Archiviert', options: archivedCategories },
 *   ]}
 * />
 * ```
 */
function SelectField({
  className,
  spacing = 'default',
  label,
  htmlFor,
  required,
  optional,
  error,
  description,
  placeholder = 'Auswählen...',
  options,
  groups,
  value,
  defaultValue,
  onValueChange,
  disabled,
  loading,
  size,
  labelClassName,
  selectClassName,
  ref,
  ...props
}: SelectFieldProps): React.JSX.Element {
  const generatedId = React.useId()
  const id = htmlFor || generatedId

  return (
    <div
      ref={ref}
      className={cn(selectFieldVariants({ spacing }), className)}
      {...props}
    >
      <Label
        htmlFor={id}
        required={required}
        optional={optional}
        error={!!error}
        className={labelClassName}
      >
        {label}
      </Label>

      {description && (
        <p className="text-xs text-muted-foreground -mt-1">{description}</p>
      )}

      {loading ? (
        <div className={cn(
          'flex items-center justify-center border rounded-md bg-muted/50',
          size === 'sm' ? 'h-8' : size === 'lg' ? 'h-11' : 'h-10'
        )}>
          <Spinner size="sm" />
        </div>
      ) : (
        <Select
          placeholder={placeholder}
          options={options}
          groups={groups}
          value={value}
          defaultValue={defaultValue}
          onValueChange={onValueChange}
          disabled={disabled}
          size={size}
          error={!!error}
          className={selectClassName}
        />
      )}

      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}
    </div>
  )
}

SelectField.displayName = 'SelectField'

// ============================================
// Exports
// ============================================

export { SelectField, selectFieldVariants }
