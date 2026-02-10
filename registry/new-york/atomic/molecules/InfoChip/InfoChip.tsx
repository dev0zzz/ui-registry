'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Info, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PopoverRoot, PopoverContent, PopoverTrigger } from '@/components/atomic/atoms/Popover'
import { entityIcons, type SearchEntityType } from '@/types/entities'

// ============================================
// Variants
// ============================================

const infoChipVariants = cva(
  'inline-flex items-center gap-1 rounded-md border px-2 py-0 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        /** Default muted style */
        default: 'bg-muted border-muted text-muted-foreground hover:bg-muted/80',
        /** Outline style with subtle border */
        outline: 'bg-transparent border-border text-foreground hover:bg-muted/50',
        /** Secondary style with stronger background */
        secondary: 'bg-secondary border-secondary text-secondary-foreground hover:bg-secondary/80',
        /** Primary accent style */
        primary: 'bg-primary/10 border-primary/30 text-primary hover:bg-primary/20',
        /** Warning style for ADM/IDM (Entity-based) */
        warning: 'bg-warning/10 border-warning/30 text-warning hover:bg-warning/20',
        /** Success style (Entity-based) */
        success: 'bg-success/10 border-success/30 text-success hover:bg-success/20',
        /** Destructive style (Entity-based) */
        destructive: 'bg-destructive/10 border-destructive/30 text-destructive hover:bg-destructive/20',
        /** Violet style for Lieferant (Entity-based) */
        violet: 'bg-violet/10 border-violet/30 text-violet hover:bg-violet/20',
        /** Spiral Brand style (Logo-Farbe) */
        brand: 'bg-spiral-brand/10 border-spiral-brand/30 text-spiral-brand hover:bg-spiral-brand/20',
        /** Promoted style - black/yellow for marketing/catalog tags */
        promoted: 'bg-black border-black text-promoted-foreground hover:bg-black/90 [&_svg]:text-promoted-foreground',
      },
      size: {
        sm: 'h-5 px-2 py-0 text-[10px] gap-1',
        default: 'h-6 px-2 py-0 text-xs gap-1',
        lg: 'h-7 px-3 py-1 text-sm gap-1',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

// Icon size mapping
const iconSizeMap = {
  sm: 'h-2.5 w-2.5',
  default: 'h-3 w-3',
  lg: 'h-3.5 w-3.5',
} as const

// ============================================
// Types
// ============================================

export interface InfoChipProps
  extends Omit<React.HTMLAttributes<HTMLButtonElement>, 'children'>,
    VariantProps<typeof infoChipVariants> {
  /** Ref to the chip element (React 19: ref as prop) */
  ref?: React.Ref<HTMLButtonElement>
  /** Label prefix (e.g., "ADM", "IDM", "Konzern") */
  label: string
  /** Value to display after the label */
  value: string
  /** Entity type for automatic icon resolution (preferred over icon prop) */
  entityType?: SearchEntityType
  /** Icon to display at the start of the chip (Lucide icon component) - use entityType instead when possible */
  icon?: LucideIcon
  /** Show info icon (triggers popover) */
  showInfoIcon?: boolean
  /** Popover content (required if showInfoIcon is true) */
  popoverContent?: React.ReactNode
  /** Popover alignment */
  popoverAlign?: 'start' | 'center' | 'end'
  /** Popover side */
  popoverSide?: 'top' | 'right' | 'bottom' | 'left'
  /** Click handler for clickable chips */
  onClick?: () => void
  /** Additional content to render at the end (e.g., Switch, Badge) */
  trailingContent?: React.ReactNode
}

// ============================================
// Component
// ============================================

/**
 * InfoChip - A compact chip with optional info popover
 *
 * Displays a label-value pair in a chip format with an optional info icon
 * that opens a popover with additional details on click.
 *
 * @example
 * ```tsx
 * // Simple chip without popover
 * <InfoChip label="Status" value="Aktiv" />
 *
 * // Chip with popover
 * <InfoChip
 *   label="ADM"
 *   value="MM"
 *   showInfoIcon
 *   popoverContent={
 *     <div className="p-2">
 *       <p className="font-semibold">Max Mustermann</p>
 *       <p className="text-xs text-muted-foreground">Account Manager</p>
 *     </div>
 *   }
 * />
 *
 * // Different variants
 * <InfoChip label="Konzern" value="12345" variant="secondary" showInfoIcon popoverContent={...} />
 * ```
 */
function InfoChip({
  className,
  variant,
  size,
  label,
  value,
  entityType,
  icon: iconProp,
  showInfoIcon = false,
  popoverContent,
  popoverAlign = 'start',
  popoverSide = 'bottom',
  onClick,
  trailingContent,
  ref,
  ...props
}: InfoChipProps): React.JSX.Element {
  const iconSize = iconSizeMap[size ?? 'default']
  // Resolve icon: entityType takes precedence over direct icon prop
  const Icon = entityType ? entityIcons[entityType] : iconProp

  // Chip content (shared between all render paths)
  const chipContent = (
    <>
      {Icon && <Icon className={cn(iconSize, 'shrink-0')} />}
      {/* Only show colon if there's a value */}
      {value ? (
        <>
          <span className="opacity-70">{label}:</span>
          <span className="font-semibold">{value}</span>
        </>
      ) : (
        <span className="font-semibold">{label}</span>
      )}
      {showInfoIcon && popoverContent && <Info className={cn(iconSize, 'text-primary shrink-0')} />}
      {trailingContent}
    </>
  )

  // Clickable chip without popover - entire chip is clickable
  if (onClick && !popoverContent) {
    return (
      <button
        ref={ref}
        type="button"
        onClick={onClick}
        className={cn(
          infoChipVariants({ variant, size }),
          'cursor-pointer hover:opacity-80 active:opacity-70 select-none',
          // Ensure children don't capture pointer events
          '[&>*]:pointer-events-none',
          className
        )}
        {...props}
      >
        {chipContent}
      </button>
    )
  }

  // If no popover content, just render the chip as static span
  if (!showInfoIcon || !popoverContent) {
    return (
      <span
        ref={ref as React.Ref<HTMLSpanElement>}
        className={cn(infoChipVariants({ variant, size }), 'cursor-default', className)}
        {...(props as React.HTMLAttributes<HTMLSpanElement>)}
      >
        {chipContent}
      </span>
    )
  }

  // With popover - modal={false} allows clicking links inside popover content
  // onInteractOutside prevents closing when clicking on links that navigate away
  // See: https://github.com/radix-ui/primitives/issues/3038
  return (
    <PopoverRoot modal={false}>
      <PopoverTrigger asChild>
        <button
          ref={ref}
          type="button"
          className={cn(infoChipVariants({ variant, size }), 'cursor-pointer', className)}
          {...props}
        >
          {chipContent}
        </button>
      </PopoverTrigger>
      <PopoverContent
        align={popoverAlign}
        side={popoverSide}
        className="w-auto min-w-[200px]"
        onInteractOutside={(e) => {
          // Allow clicks on links and buttons inside the popover to work
          const target = e.target as HTMLElement
          if (target.closest('a, button')) {
            e.preventDefault()
          }
        }}
      >
        {popoverContent}
      </PopoverContent>
    </PopoverRoot>
  )
}

InfoChip.displayName = 'InfoChip'

export { InfoChip, infoChipVariants }
