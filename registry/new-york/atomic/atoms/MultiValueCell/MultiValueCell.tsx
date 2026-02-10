import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type MultiValueCellVariant = 'stacked' | 'inline'

export interface MultiValueCellProps {
  /** Primary value (main content) */
  primary: ReactNode
  /** Secondary value (supplementary content) */
  secondary?: ReactNode
  /** Layout variant: 'stacked' (vertical) or 'inline' (horizontal with parentheses) */
  variant?: MultiValueCellVariant
  /** CSS class for secondary value */
  secondaryClassName?: string
  /** CSS class for the container */
  className?: string
}

export function MultiValueCell({
  primary,
  secondary,
  variant = 'stacked',
  secondaryClassName = 'text-sm text-muted-foreground',
  className,
}: MultiValueCellProps) {
  if (!secondary) {
    return <span className={className}>{primary}</span>
  }

  if (variant === 'inline') {
    return (
      <span className={className}>
        {primary} <span className={secondaryClassName}>({secondary})</span>
      </span>
    )
  }

  return (
    <div className={cn('flex flex-col', className)}>
      <span>{primary}</span>
      <span className={secondaryClassName}>{secondary}</span>
    </div>
  )
}
