'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { Label } from '@/components/atomic/atoms/Label'

// ============================================
// Variants
// ============================================

const formFieldVariants = cva('', {
  variants: {
    /** Spacing between label and input */
    spacing: {
      sm: 'space-y-1',
      default: 'space-y-2',
      lg: 'space-y-3',
    },
    /** Layout direction */
    direction: {
      vertical: 'flex flex-col',
      horizontal: 'flex flex-row items-center gap-3',
    },
  },
  defaultVariants: {
    spacing: 'default',
    direction: 'vertical',
  },
})

// ============================================
// Types
// ============================================

export interface FormFieldProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'>,
    VariantProps<typeof formFieldVariants> {
  /** Ref to the container element */
  ref?: React.Ref<HTMLDivElement>
  /** Label text */
  label: string
  /** HTML id for the input (used for htmlFor) */
  htmlFor?: string
  /** Show required indicator (*) */
  required?: boolean
  /** Show optional text */
  optional?: boolean
  /** Error message to display below the field */
  error?: string
  /** Description/hint text below the label */
  description?: string
  /** The form control (Input, Select, Textarea, etc.) */
  children: React.ReactNode
  /** Additional classes for the label */
  labelClassName?: string
}

// ============================================
// Component
// ============================================

/**
 * FormField - Label + Input wrapper molecule
 *
 * Provides consistent spacing and layout for form fields.
 * Combines a Label with any form control (Input, Select, Textarea, etc.)
 *
 * @example
 * ```tsx
 * // Basic usage with Input
 * <FormField label="Name" htmlFor="name" required>
 *   <Input id="name" {...register('name')} error={errors.name?.message} />
 * </FormField>
 *
 * // With description
 * <FormField
 *   label="Email"
 *   htmlFor="email"
 *   description="We'll never share your email"
 * >
 *   <Input id="email" type="email" {...register('email')} />
 * </FormField>
 *
 * // Horizontal layout (for switches/checkboxes)
 * <FormField label="Enable notifications" htmlFor="notifications" direction="horizontal">
 *   <Switch id="notifications" />
 * </FormField>
 *
 * // With Select
 * <FormField label="Audience" htmlFor="audience" required>
 *   <Select id="audience" options={audiences} />
 * </FormField>
 *
 * // With external error (when Input doesn't handle it)
 * <FormField label="Date" htmlFor="date" error={errors.date?.message}>
 *   <DatePicker id="date" {...register('date')} />
 * </FormField>
 * ```
 */
function FormField({
  className,
  spacing = 'default',
  direction = 'vertical',
  label,
  htmlFor,
  required,
  optional,
  error,
  description,
  children,
  labelClassName,
  ref,
  ...props
}: FormFieldProps): React.JSX.Element {
  const isHorizontal = direction === 'horizontal'

  return (
    <div
      ref={ref}
      className={cn(
        formFieldVariants({ spacing: isHorizontal ? undefined : spacing, direction }),
        className
      )}
      {...props}
    >
      <Label
        htmlFor={htmlFor}
        required={required}
        optional={optional}
        error={!!error}
        className={cn(isHorizontal && 'mb-0', labelClassName)}
      >
        {label}
      </Label>

      {description && !isHorizontal && (
        <p className="text-xs text-muted-foreground -mt-1">{description}</p>
      )}

      {children}

      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}
    </div>
  )
}

FormField.displayName = 'FormField'

// ============================================
// Exports
// ============================================

export { FormField, formFieldVariants }
