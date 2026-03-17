'use client'

import { useMemo } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Inbox, SearchX, AlertCircle, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { DataGridFilter, DataGridFilterValues } from '../types'

// ============================================
// Variants
// ============================================

const dataGridEmptyVariants = cva('flex flex-col items-center justify-center py-12 px-4 text-center', {
  variants: {
    variant: {
      default: 'text-muted-foreground',
      search: 'text-muted-foreground',
      error: 'text-destructive'
    }
  },
  defaultVariants: {
    variant: 'default'
  }
})

// ============================================
// Types
// ============================================

export interface DataGridEmptyProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof dataGridEmptyVariants> {
  /** Custom message */
  message?: string
  /** Custom description */
  description?: string
  /** Custom icon */
  icon?: LucideIcon
  /** Action button */
  action?: React.ReactNode
  /** Active filter values for display */
  activeFilters?: DataGridFilterValues
  /** Filter definitions for labels */
  filters?: DataGridFilter[]
}

// ============================================
// Default Messages
// ============================================

const defaultMessages: Record<string, { message: string; description: string; icon: LucideIcon }> = {
  default: {
    message: 'Keine Daten vorhanden',
    description: 'Es wurden keine Einträge gefunden.',
    icon: Inbox
  },
  search: {
    message: 'Keine Ergebnisse',
    description: 'Versuchen Sie es mit anderen Suchbegriffen oder Filtern.',
    icon: SearchX
  },
  error: {
    message: 'Fehler beim Laden',
    description: 'Die Daten konnten nicht geladen werden.',
    icon: AlertCircle
  }
}

// ============================================
// Component
// ============================================

function DataGridEmpty({
  className,
  variant = 'default',
  message,
  description,
  icon: CustomIcon,
  action,
  activeFilters,
  filters,
  ...props
}: DataGridEmptyProps) {
  const defaults = defaultMessages[variant || 'default']
  const Icon = CustomIcon || defaults.icon

  // Format active filters for display
  const activeFilterLabels = useMemo(() => {
    if (!activeFilters || !filters) return []

    return Object.entries(activeFilters)
      .filter(([key, value]) => {
        // Only show filters with actual values (not empty, undefined, or "Alle")
        if (value === undefined || value === '' || value === 'Alle') return false
        // Only show filters that have a definition
        return filters.some((f) => f.id === key)
      })
      .map(([key, value]) => {
        const filter = filters.find((f) => f.id === key)
        if (!filter) return null

        // For select/multiselect filters: show option label instead of value
        if ((filter.type === 'select' || filter.type === 'multiselect') && filter.options) {
          const option = filter.options.find((o) => o.value === value)
          return { label: filter.label, value: option?.label ?? String(value) }
        }

        // For boolean filters: show "Ja" or "Nein"
        if (filter.type === 'boolean' || filter.type === 'checkbox') {
          return { label: filter.label, value: value ? 'Ja' : 'Nein' }
        }

        return { label: filter.label, value: String(value) }
      })
      .filter(Boolean) as Array<{ label: string; value: string }>
  }, [activeFilters, filters])

  return (
    <div className={cn(dataGridEmptyVariants({ variant, className }))} {...props}>
      <div className='rounded-full bg-muted p-4 mb-4'>
        <Icon className='h-8 w-8' />
      </div>
      <h3 className='text-base font-medium text-foreground mb-1'>{message || defaults.message}</h3>
      <p className='text-sm max-w-sm'>{description || defaults.description}</p>

      {/* Active filters display */}
      {activeFilterLabels.length > 0 && (
        <div className='mt-4 pt-4 border-t border-border text-xs text-muted-foreground max-w-sm'>
          <p className='font-medium mb-2'>Aktive Filter:</p>
          <ul className='space-y-1'>
            {activeFilterLabels.map((item, i) => (
              <li key={i} className='flex justify-between gap-4'>
                <span>{item.label}:</span>
                <span className='font-medium text-foreground'>{item.value}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {action && <div className='mt-4'>{action}</div>}
    </div>
  )
}

export { DataGridEmpty, dataGridEmptyVariants }
