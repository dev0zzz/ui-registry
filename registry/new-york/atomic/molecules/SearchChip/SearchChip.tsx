'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { X, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/atomic/atoms/Button'
import {
  type SearchEntityType,
  getEntityColorClasses,
} from '@/components/atomic/atoms/EntityIcon'

// Re-export for backwards compatibility
export type { SearchEntityType }

// ============================================
// Variants
// ============================================

const searchChipVariants = cva(
  'inline-flex items-center gap-1 rounded-md border px-2 py-1 text-sm font-medium transition-colors',
  {
    variants: {
      size: {
        sm: 'h-6 gap-1 px-2 py-1 text-xs',
        default: 'h-7 gap-1 px-2 py-1 text-sm',
        lg: 'h-8 gap-2 px-3 py-2 text-sm',
      },
      variant: {
        default: '',
        compact: '',
        /** Filled variant with stronger background colors for better visibility */
        filled: 'shadow-sm',
      },
    },
    defaultVariants: {
      size: 'default',
      variant: 'default',
    },
  }
)

// Icon size mapping
const iconSizeMap = {
  sm: 'h-3 w-3',
  default: 'h-4 w-4',
  lg: 'h-4 w-4',
} as const

// ============================================
// Props
// ============================================

export interface SearchChipProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'>,
    VariantProps<typeof searchChipVariants> {
  /** Ref to the chip element (React 19: ref as prop) */
  ref?: React.Ref<HTMLDivElement>
  /** Display label for the chip */
  label: string
  /** Optional sublabel shown after the main label */
  sublabel?: string
  /** Entity type label (e.g., "Kunde", "Artikel") */
  entityLabel?: string
  /** Entity type for styling */
  entityType: SearchEntityType
  /** Icon to display (Lucide icon component) */
  icon?: LucideIcon
  /** Image URL (takes precedence over icon) - displayed as square */
  image?: string
  /** Whether the chip cannot be removed */
  isLocked?: boolean
  /** Callback when remove button is clicked */
  onRemove?: () => void
}

// ============================================
// Component
// ============================================

function SearchChip({
  className,
  entityType,
  size = 'default',
  variant = 'default',
  label,
  sublabel,
  entityLabel,
  icon: Icon,
  image,
  isLocked = false,
  onRemove,
  ref,
  ...props
}: SearchChipProps) {
  const iconSize = iconSizeMap[size ?? 'default']
  const isCompact = variant === 'compact'

  // Get entity color classes from EntityIcon atom
  const colorClasses = getEntityColorClasses(entityType)

  // Image size mapping for square product images
  const imageSizeMap = {
    sm: 'h-4 w-4',
    default: 'h-5 w-5',
    lg: 'h-6 w-6',
  } as const

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation()
    onRemove?.()
  }

  return (
    <div
      ref={ref}
      className={cn(
        searchChipVariants({ size, variant }),
        colorClasses.bg,
        colorClasses.border,
        colorClasses.text,
        className
      )}
      data-entity-type={entityType}
      data-variant={variant}
      {...props}
    >
      {/* Icon or Image */}
      {image ? (
        <img
          src={image}
          alt={label}
          className={cn(
            'shrink-0 rounded object-cover',
            imageSizeMap[size ?? 'default']
          )}
        />
      ) : Icon ? (
        <Icon className={cn(iconSize, 'shrink-0')} />
      ) : null}

      {/* Content */}
      <span className="flex items-center gap-1 truncate">
        {!isCompact && entityLabel && (
          <span className="opacity-70">{entityLabel}:</span>
        )}
        <span className="font-semibold">{label}</span>
        {!isCompact && sublabel && (
          <span className="hidden text-xs opacity-70 sm:inline">
            - {sublabel.length > 20 ? `${sublabel.slice(0, 20)}...` : sublabel}
          </span>
        )}
      </span>

      {/* Remove Button */}
      {!isLocked && onRemove && (
        <Button
          variant="ghost"
          size="icon"
          tabIndex={-1}
          onClick={handleRemove}
          className={cn(
            'ml-1 shrink-0 rounded-full p-1 opacity-70 hover:bg-muted/50 hover:opacity-100',
            size === 'sm' && 'h-4 w-4',
            size === 'default' && 'h-5 w-5',
            size === 'lg' && 'h-6 w-6'
          )}
          aria-label={`${label} entfernen`}
        >
          <X className={cn(size === 'sm' ? 'h-3 w-3' : 'h-3 w-3')} />
        </Button>
      )}
    </div>
  )
}

SearchChip.displayName = 'SearchChip'

export { SearchChip, searchChipVariants }
