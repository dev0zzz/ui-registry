'use client'

import * as React from 'react'

import { cva, type VariantProps } from 'class-variance-authority'

import { Textarea as BaseTextarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

const textareaVariants = cva('', {
  variants: {
    variant: {
      default: '',
      error: 'border-destructive focus-visible:ring-destructive text-destructive placeholder:text-destructive/60',
      success: 'border-success focus-visible:ring-success text-success placeholder:text-success/60',
    },
    textareaSize: {
      sm: 'min-h-[80px] text-sm px-2 py-2',
      default: '',
      lg: 'min-h-[120px] text-base px-4 py-3',
    },
  },
  defaultVariants: {
    variant: 'default',
    textareaSize: 'default',
  },
})

export interface TextareaProps
  extends Omit<React.ComponentProps<'textarea'>, 'size'>,
    VariantProps<typeof textareaVariants> {
  ref?: React.Ref<HTMLTextAreaElement>
  error?: string
  showCount?: boolean
  wrapperClassName?: string
}

function Textarea({
  className,
  variant,
  textareaSize,
  error,
  showCount,
  maxLength,
  wrapperClassName,
  value,
  defaultValue,
  onChange,
  ref,
  ...props
}: TextareaProps): React.ReactElement {
  const [internalValue, setInternalValue] = React.useState(defaultValue ?? '')
  const isControlled = value !== undefined
  const currentValue = isControlled ? value : internalValue
  const currentLength = String(currentValue).length
  const effectiveVariant = error ? 'error' : variant

  function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>): void {
    if (!isControlled) {
      setInternalValue(e.target.value)
    }
    onChange?.(e)
  }

  const textareaElement = (
    <BaseTextarea
      className={cn(textareaVariants({ variant: effectiveVariant, textareaSize }), className)}
      ref={ref}
      value={isControlled ? value : undefined}
      defaultValue={!isControlled ? defaultValue : undefined}
      onChange={handleChange}
      maxLength={maxLength}
      {...props}
    />
  )

  const hasWrapper = error || showCount
  if (!hasWrapper) {
    return textareaElement
  }

  const isAtLimit = maxLength !== undefined && currentLength >= maxLength

  return (
    <div className={cn('relative', wrapperClassName)}>
      {textareaElement}
      <div className="flex justify-between mt-2">
        {error ? <p className="text-sm text-destructive">{error}</p> : <span />}
        {showCount && (
          <p className={cn('text-xs text-muted-foreground', isAtLimit && 'text-destructive')}>
            {currentLength}
            {maxLength ? `/${maxLength}` : ''}
          </p>
        )}
      </div>
    </div>
  )
}

export { Textarea, textareaVariants }
