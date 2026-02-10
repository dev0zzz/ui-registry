'use client'

import * as React from 'react'

import { cva, type VariantProps } from 'class-variance-authority'
import { X, type LucideIcon } from 'lucide-react'

import { Button } from '@/components/atomic/atoms/Button'
import { cn } from '@/lib/utils'

const filterChipVariants = cva(
  [
    'inline-flex items-center gap-2 rounded-lg border px-3 py-2',
    'text-sm font-medium transition-all duration-200',
    'cursor-pointer select-none',
  ].join(' '),
  {
    variants: {
      variant: {
        default: [
          'bg-muted/50 border-border/80 text-foreground',
          'hover:bg-muted hover:border-border',
        ].join(' '),
        primary: [
          'bg-primary/10 border-primary/30 text-primary',
          'hover:bg-primary/15 hover:border-primary/40',
        ].join(' '),
        success: [
          'bg-success/10 border-success/30 text-success',
          'hover:bg-success/15 hover:border-success/40',
        ].join(' '),
        warning: [
          'bg-warning/10 border-warning/30 text-warning',
          'hover:bg-warning/15 hover:border-warning/40',
        ].join(' '),
        violet: [
          'bg-violet/10 border-violet/30 text-violet',
          'hover:bg-violet/15 hover:border-violet/40',
        ].join(' '),
      },
      size: {
        sm: 'h-7 text-xs px-2 py-1 gap-1 rounded-md',
        default: 'h-8 text-sm px-3 py-2 gap-2 rounded-lg',
        lg: 'h-9 text-sm px-4 py-2 gap-2 rounded-lg',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

export interface FilterChipProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'>,
    VariantProps<typeof filterChipVariants> {
  ref?: React.Ref<HTMLDivElement>
  label: string
  value: string
  icon?: LucideIcon
  onRemove?: () => void
  removable?: boolean
}

function FilterChip({
  className,
  variant,
  size,
  label,
  value,
  icon: Icon,
  onRemove,
  removable = true,
  onClick,
  ref,
  ...props
}: FilterChipProps): React.JSX.Element {
  const iconSize = size === 'sm' ? 'h-3 w-3' : 'h-4 w-4'
  const closeButtonSize = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'
  const closeIconSize = 'h-3 w-3'

  function handleRemove(e: React.MouseEvent): void {
    e.stopPropagation()
    onRemove?.()
  }

  function handleClick(e: React.MouseEvent<HTMLDivElement>): void {
    if (removable && !onClick && onRemove) {
      onRemove()
    } else {
      onClick?.(e)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent): void {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (removable && onRemove) {
        onRemove()
      }
    }
    if (e.key === 'Backspace' || e.key === 'Delete') {
      e.preventDefault()
      onRemove?.()
    }
  }

  return (
    <div
      ref={ref}
      className={cn(filterChipVariants({ variant, size }), className)}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      {...props}
    >
      {Icon && <Icon className={cn(iconSize, 'shrink-0 opacity-70')} />}

      <span className="flex items-center gap-1 truncate">
        <span className="opacity-60">{label}:</span>
        <span className="font-semibold truncate">{value}</span>
      </span>

      {removable && onRemove && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={handleRemove}
          className={cn(
            'shrink-0 rounded-full',
            'opacity-60 hover:opacity-100 transition-opacity',
            'hover:bg-foreground/10',
            closeButtonSize
          )}
          aria-label={`${label} ${value} entfernen`}
        >
          <X className={closeIconSize} />
        </Button>
      )}
    </div>
  )
}

FilterChip.displayName = 'FilterChip'

export { FilterChip, filterChipVariants }
