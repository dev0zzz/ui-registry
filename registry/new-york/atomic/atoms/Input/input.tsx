'use client'

import * as React from 'react'

import { cva, type VariantProps } from 'class-variance-authority'
import { X } from 'lucide-react'

import { Button as BaseButton } from '@/components/ui/button'
import { Input as BaseInput } from '@/components/ui/input'
import { cn } from '@/lib/utils'

const inputVariants = cva('', {
  variants: {
    variant: {
      default: '',
      error: 'border-destructive focus-visible:ring-destructive text-destructive placeholder:text-destructive/60',
      success: 'border-success focus-visible:ring-success text-success placeholder:text-success/60',
      search: 'bg-background border-border shadow-sm',
      ghost: 'h-auto border-0 bg-transparent p-0 shadow-none focus-visible:ring-0',
    },
    inputSize: {
      sm: 'h-8 text-sm px-2',
      default: '',
      lg: 'h-11 text-base px-4',
      auto: 'h-auto p-0',
    },
  },
  defaultVariants: {
    variant: 'default',
    inputSize: 'default',
  },
})

export interface InputProps
  extends Omit<React.ComponentProps<'input'>, 'size'>,
    VariantProps<typeof inputVariants> {
  ref?: React.Ref<HTMLInputElement>
  startIcon?: React.ReactNode
  endIcon?: React.ReactNode
  error?: string
  wrapperClassName?: string
  isClearable?: boolean
  onClear?: () => void
}

function Input({
  className,
  variant,
  inputSize,
  startIcon,
  endIcon,
  error,
  wrapperClassName,
  isClearable,
  onClear,
  value,
  defaultValue,
  onChange,
  ref,
  ...props
}: InputProps): React.JSX.Element {
  const [internalValue, setInternalValue] = React.useState(defaultValue ?? '')
  const isControlled = value !== undefined
  const currentValue = isControlled ? value : internalValue

  const effectiveVariant = error ? 'error' : variant
  const showClearButton = isClearable && currentValue && String(currentValue).length > 0

  function handleChange(e: React.ChangeEvent<HTMLInputElement>): void {
    if (!isControlled) {
      setInternalValue(e.target.value)
    }
    onChange?.(e)
  }

  function handleClear(): void {
    if (!isControlled) {
      setInternalValue('')
    }
    onClear?.()
  }

  const needsWrapper = startIcon || endIcon || isClearable || error

  if (!needsWrapper) {
    return (
      <BaseInput
        className={cn(inputVariants({ variant: effectiveVariant, inputSize }), className)}
        ref={ref}
        value={isControlled ? value : undefined}
        defaultValue={!isControlled ? defaultValue : undefined}
        onChange={handleChange}
        {...props}
      />
    )
  }

  return (
    <div className={cn('relative', wrapperClassName)}>
      <div className="relative">
        {startIcon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">
            {startIcon}
          </div>
        )}
        <BaseInput
          className={cn(
            inputVariants({ variant: effectiveVariant, inputSize }),
            startIcon && 'pl-10',
            (endIcon || showClearButton) && 'pr-10',
            className
          )}
          ref={ref}
          value={isControlled ? value : undefined}
          defaultValue={!isControlled ? defaultValue : undefined}
          onChange={handleChange}
          {...props}
        />
        {showClearButton && !endIcon && (
          <BaseButton
            type="button"
            variant="ghost"
            size="icon"
            onClick={handleClear}
            className="absolute right-3 top-1/2 h-6 w-6 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            tabIndex={-1}
            aria-label="Clear input"
          >
            <X className="h-4 w-4" />
          </BaseButton>
        )}
        {endIcon && !showClearButton && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">
            {endIcon}
          </div>
        )}
        {endIcon && showClearButton && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
            <BaseButton
              type="button"
              variant="ghost"
              size="icon"
              onClick={handleClear}
              className="h-6 w-6 text-muted-foreground hover:text-foreground"
              tabIndex={-1}
              aria-label="Clear input"
            >
              <X className="h-4 w-4" />
            </BaseButton>
            <div className="text-muted-foreground pointer-events-none">
              {endIcon}
            </div>
          </div>
        )}
      </div>
      {error && <p className="mt-1 text-sm text-destructive">{error}</p>}
    </div>
  )
}

export { Input, inputVariants }
