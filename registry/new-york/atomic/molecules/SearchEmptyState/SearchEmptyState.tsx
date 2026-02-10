'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import {
  Search,
  SearchX,
  AlertCircle,
  HelpCircle,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/atomic/atoms/Button'

// ============================================
// Variants
// ============================================

const searchEmptyStateVariants = cva(
  'flex flex-col items-center justify-center text-center',
  {
    variants: {
      size: {
        sm: 'gap-2 py-4',
        default: 'gap-3 py-8',
        lg: 'gap-4 py-12',
      },
    },
    defaultVariants: {
      size: 'default',
    },
  }
)

const iconSizeMap = {
  sm: 'h-8 w-8',
  default: 'h-12 w-12',
  lg: 'h-16 w-16',
} as const

const titleSizeMap = {
  sm: 'text-sm font-medium',
  default: 'text-base font-medium',
  lg: 'text-lg font-semibold',
} as const

const descriptionSizeMap = {
  sm: 'text-xs',
  default: 'text-sm',
  lg: 'text-base',
} as const

// ============================================
// State Configurations
// ============================================

export type SearchEmptyStateType = 'initial' | 'no-results' | 'error' | 'no-match'

interface StateConfig {
  icon: LucideIcon
  iconClassName: string
  title: string
  description: string
}

const stateConfigs: Record<SearchEmptyStateType, StateConfig> = {
  initial: {
    icon: Search,
    iconClassName: 'text-muted-foreground',
    title: 'Suche starten',
    description: 'Gib einen Suchbegriff ein, um Ergebnisse zu finden.',
  },
  'no-results': {
    icon: SearchX,
    iconClassName: 'text-muted-foreground',
    title: 'Keine Ergebnisse',
    description: 'Für deine Suche wurden keine Ergebnisse gefunden.',
  },
  error: {
    icon: AlertCircle,
    iconClassName: 'text-destructive',
    title: 'Fehler bei der Suche',
    description: 'Bei der Suche ist ein Fehler aufgetreten. Bitte versuche es erneut.',
  },
  'no-match': {
    icon: HelpCircle,
    iconClassName: 'text-muted-foreground',
    title: 'Keine Übereinstimmung',
    description: 'Versuche andere Filter oder Suchbegriffe.',
  },
}

// ============================================
// Props
// ============================================

export interface SearchEmptyStateProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof searchEmptyStateVariants> {
  /** Ref to the container element (React 19: ref as prop) */
  ref?: React.Ref<HTMLDivElement>
  /** Type of empty state to display */
  type?: SearchEmptyStateType
  /** Custom icon (overrides type default) */
  icon?: LucideIcon
  /** Custom title (overrides type default) */
  title?: string
  /** Custom description (overrides type default) */
  description?: string
  /** The search query that produced no results */
  query?: string
  /** Action button label */
  actionLabel?: string
  /** Action button callback */
  onAction?: () => void
  /** Secondary action label */
  secondaryActionLabel?: string
  /** Secondary action callback */
  onSecondaryAction?: () => void
}

// ============================================
// Component
// ============================================

function SearchEmptyState({
  className,
  size = 'default',
  type = 'no-results',
  icon: CustomIcon,
  title: customTitle,
  description: customDescription,
  query,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
  ref,
  ...props
}: SearchEmptyStateProps) {
  const config = stateConfigs[type]
  const Icon = CustomIcon ?? config.icon
  const title = customTitle ?? config.title
  const description = customDescription ?? config.description

  // Build description with query if provided
  const finalDescription = query
    ? `${description.replace('.', '')} für "${query}".`
    : description

  return (
    <div
      ref={ref}
      className={cn(searchEmptyStateVariants({ size, className }))}
      role="status"
      aria-live="polite"
      {...props}
    >
      {/* Icon */}
      <div className="rounded-full bg-muted p-3">
        <Icon
          className={cn(
            iconSizeMap[size ?? 'default'],
            CustomIcon ? 'text-muted-foreground' : config.iconClassName
          )}
        />
      </div>

      {/* Content */}
      <div className="space-y-1">
        <h3 className={cn(titleSizeMap[size ?? 'default'], 'text-foreground')}>
          {title}
        </h3>
        <p className={cn(descriptionSizeMap[size ?? 'default'], 'text-muted-foreground max-w-xs')}>
          {finalDescription}
        </p>
      </div>

      {/* Actions */}
      {(actionLabel || secondaryActionLabel) && (
        <div className="flex items-center gap-2 mt-2">
          {secondaryActionLabel && onSecondaryAction && (
            <Button
              variant="ghost"
              size={size === 'lg' ? 'default' : 'sm'}
              onClick={onSecondaryAction}
            >
              {secondaryActionLabel}
            </Button>
          )}
          {actionLabel && onAction && (
            <Button
              variant="outline"
              size={size === 'lg' ? 'default' : 'sm'}
              onClick={onAction}
            >
              {actionLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

SearchEmptyState.displayName = 'SearchEmptyState'

export { SearchEmptyState, searchEmptyStateVariants }
