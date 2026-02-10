'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { ChevronDown, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/atomic/atoms/Badge'
import { Button } from '@/components/atomic/atoms/Button'
import { Separator } from '@/components/atomic/atoms/Separator'
import {
  type SearchEntityType,
  getEntityColorClasses,
} from '@/components/atomic/atoms/EntityIcon'

// ============================================
// Variants
// ============================================

const searchResultGroupVariants = cva('', {
  variants: {
    variant: {
      default: '',
      compact: '',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
})

// ============================================
// Props
// ============================================

export interface SearchResultGroupProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof searchResultGroupVariants> {
  /** Ref to the group element (React 19: ref as prop) */
  ref?: React.Ref<HTMLDivElement>
  /** Group label (e.g., "Kunden") */
  label: string
  /** Icon to display in header */
  icon: LucideIcon
  /** Number of results in this group */
  count: number
  /** Entity type for coloring (optional) */
  entityType?: SearchEntityType
  /** Group content (SearchResultItems) */
  children: React.ReactNode
  /** Whether the group can be collapsed */
  isCollapsible?: boolean
  /** Controlled collapsed state */
  isCollapsed?: boolean
  /** Callback when collapse state changes */
  onCollapsedChange?: (collapsed: boolean) => void
  /** Default collapsed state (uncontrolled) */
  defaultCollapsed?: boolean
  /** Show separator before group */
  showSeparator?: boolean
}

// ============================================
// Component
// ============================================

function SearchResultGroup({
  className,
  variant,
  label,
  icon: Icon,
  count,
  entityType,
  children,
  isCollapsible = false,
  isCollapsed: controlledCollapsed,
  onCollapsedChange,
  defaultCollapsed = false,
  showSeparator = true,
  ref,
  ...props
}: SearchResultGroupProps) {
  // Internal collapsed state (uncontrolled mode)
  const [internalCollapsed, setInternalCollapsed] = React.useState(defaultCollapsed)

  // Determine if controlled or uncontrolled
  const isControlled = controlledCollapsed !== undefined
  const collapsed = isControlled ? controlledCollapsed : internalCollapsed

  // Get entity color classes if entityType is provided
  const colorClasses = entityType ? getEntityColorClasses(entityType) : null

  const handleToggle = () => {
    if (isCollapsible) {
      const newCollapsed = !collapsed
      if (!isControlled) {
        setInternalCollapsed(newCollapsed)
      }
      onCollapsedChange?.(newCollapsed)
    }
  }

  // Don't render if no results
  if (count === 0) {
    return null
  }

  return (
    <div
      ref={ref}
      className={cn(searchResultGroupVariants({ variant, className }))}
      {...props}
    >
      {/* Separator */}
      {showSeparator && <Separator className="my-1" />}

      {/* Header */}
      <div
        className={cn(
          'flex items-center gap-2 px-3 py-2',
          isCollapsible && 'cursor-pointer hover:bg-muted/50 rounded-md'
        )}
        onClick={isCollapsible ? handleToggle : undefined}
        role={isCollapsible ? 'button' : undefined}
        aria-expanded={isCollapsible ? !collapsed : undefined}
      >
        {/* Icon */}
        <Icon className={cn('h-4 w-4 shrink-0', colorClasses ? colorClasses.text : 'text-muted-foreground')} />

        {/* Label */}
        <span className="text-sm font-medium text-muted-foreground">{label}</span>

        {/* Count Badge */}
        <Badge variant="outline" size="sm" className="ml-auto">
          {count}
        </Badge>

        {/* Collapse Toggle */}
        {isCollapsible && (
          <Button
            variant="ghost"
            size="icon"
            tabIndex={-1}
            className="h-5 w-5 shrink-0 p-0"
            aria-label={collapsed ? 'Erweitern' : 'Zuklappen'}
          >
            <ChevronDown
              className={cn(
                'h-4 w-4 transition-transform',
                collapsed && '-rotate-90'
              )}
            />
          </Button>
        )}
      </div>

      {/* Content */}
      {!collapsed && (
        <div className="py-1" role="group" aria-label={label}>
          {children}
        </div>
      )}
    </div>
  )
}

SearchResultGroup.displayName = 'SearchResultGroup'

export { SearchResultGroup, searchResultGroupVariants }
