'use client'

import { cn } from '@/lib/utils'
import {
  type SearchEntityType,
  getEntityIcon,
  getEntityPluralLabel,
  getEntityColorClasses
} from '@/components/atomic/atoms/EntityIcon'

// ============================================
// Types
// ============================================

export interface SearchEntityTabsProps {
  /** Available entity types to filter by */
  entities: SearchEntityType[]
  /** Currently active entity filter (null = "Alle") */
  activeEntity: SearchEntityType | null
  /** Callback when entity filter changes */
  onEntityChange: (entity: SearchEntityType | null) => void
  /** Size variant */
  size?: 'sm' | 'default'
}

// ============================================
// Component
// ============================================

function SearchEntityTabs({ entities, activeEntity, onEntityChange, size = 'sm' }: SearchEntityTabsProps) {
  if (entities.length < 2) return null

  const isSmall = size === 'sm'

  return (
    <div className='flex items-center gap-1 px-3 py-2' role='tablist' aria-label='Ergebnisse filtern'>
      {/* "Alle" tab */}
      <button
        role='tab'
        aria-selected={activeEntity === null}
        onClick={() => onEntityChange(null)}
        className={cn(
          'flex items-center gap-1 rounded-md border px-2 py-1 transition-colors',
          isSmall ? 'text-xs' : 'text-sm',
          activeEntity === null
            ? 'bg-primary text-primary-foreground border-primary'
            : 'bg-transparent text-muted-foreground border-border hover:bg-muted/50 hover:text-foreground'
        )}
      >
        Alle
      </button>

      {/* Entity tabs */}
      {entities.map((entityType) => {
        const Icon = getEntityIcon(entityType)
        const label = getEntityPluralLabel(entityType)
        const isActive = activeEntity === entityType
        const colorClasses = getEntityColorClasses(entityType)

        return (
          <button
            key={entityType}
            role='tab'
            aria-selected={isActive}
            onClick={() => onEntityChange(entityType)}
            className={cn(
              'flex items-center gap-1 rounded-md border px-2 py-1 transition-colors',
              isSmall ? 'text-xs' : 'text-sm',
              isActive
                ? [colorClasses.bg, colorClasses.text, colorClasses.border]
                : 'bg-transparent text-muted-foreground border-border hover:bg-muted/50 hover:text-foreground'
            )}
          >
            <Icon className={cn(isSmall ? 'h-3 w-3' : 'h-4 w-4')} />
            {label}
          </button>
        )
      })}
    </div>
  )
}

SearchEntityTabs.displayName = 'SearchEntityTabs'

export { SearchEntityTabs }
