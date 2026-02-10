'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { Label } from '@/components/atomic/atoms/Label'
import { Switch } from '@/components/atomic/atoms/Switch'

// ============================================
// Variants
// ============================================

const switchFieldVariants = cva('flex items-center', {
  variants: {
    /** Spacing between switch and label */
    spacing: {
      sm: 'gap-2',
      default: 'gap-2',
      lg: 'gap-3',
    },
    /** Size of the switch */
    size: {
      sm: '',
      default: '',
      lg: '',
    },
  },
  defaultVariants: {
    spacing: 'default',
    size: 'default',
  },
})

// ============================================
// Types
// ============================================

export interface SwitchFieldProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'>,
    VariantProps<typeof switchFieldVariants> {
  /** Ref to the container element */
  ref?: React.Ref<HTMLDivElement>
  /** Label text */
  label: string
  /** HTML id for the switch (used for htmlFor) */
  htmlFor?: string
  /** Controlled checked state */
  checked?: boolean
  /** Default checked state (uncontrolled) */
  defaultChecked?: boolean
  /** Change handler */
  onCheckedChange?: (checked: boolean) => void
  /** Disabled state */
  disabled?: boolean
  /** Description text below the switch row */
  description?: string
  /** Additional classes for the label */
  labelClassName?: string
}

// ============================================
// Component
// ============================================

/**
 * SwitchField - Switch + Label combination molecule
 *
 * Horizontal layout with switch first, then label.
 * Common pattern in forms for boolean options.
 *
 * @example
 * ```tsx
 * // Basic usage
 * <SwitchField
 *   label="Benachrichtigungen aktivieren"
 *   htmlFor="notifications"
 *   checked={enabled}
 *   onCheckedChange={setEnabled}
 * />
 *
 * // With description
 * <SwitchField
 *   label="Newsletter"
 *   description="Wöchentliche Updates per E-Mail erhalten"
 *   checked={newsletter}
 *   onCheckedChange={setNewsletter}
 * />
 *
 * // Uncontrolled
 * <SwitchField
 *   label="Dark Mode"
 *   defaultChecked={true}
 * />
 *
 * // Disabled
 * <SwitchField
 *   label="Premium Feature"
 *   disabled
 * />
 * ```
 */
function SwitchField({
  className,
  spacing = 'default',
  size = 'default',
  label,
  htmlFor,
  checked,
  defaultChecked,
  onCheckedChange,
  disabled,
  description,
  labelClassName,
  ref,
  ...props
}: SwitchFieldProps): React.JSX.Element {
  // Generate ID if not provided
  const generatedId = React.useId()
  const id = htmlFor || generatedId

  return (
    <div ref={ref} className={cn('space-y-1', className)} {...props}>
      <div className={cn(switchFieldVariants({ spacing, size }))}>
        <Switch
          id={id}
          size={size}
          checked={checked}
          defaultChecked={defaultChecked}
          onCheckedChange={onCheckedChange}
          disabled={disabled}
        />
        <Label
          htmlFor={id}
          className={cn(
            disabled && 'opacity-50 cursor-not-allowed',
            labelClassName
          )}
        >
          {label}
        </Label>
      </div>
      {description && (
        <p className={cn(
          'text-xs text-muted-foreground ml-[calc(2.25rem+0.5rem)]',
          disabled && 'opacity-50'
        )}>
          {description}
        </p>
      )}
    </div>
  )
}

SwitchField.displayName = 'SwitchField'

// ============================================
// Exports
// ============================================

export { SwitchField, switchFieldVariants }
