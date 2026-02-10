'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Search, X } from 'lucide-react'

import { Button } from '@/components/atomic/atoms/Button'
import {
  type SearchEntityType,
  getEntityIcon,
  getEntityLabel,
  getEntityColorClasses,
} from '@/components/atomic/atoms/EntityIcon'
import { Input } from '@/components/atomic/atoms/Input'
import { Kbd } from '@/components/atomic/atoms/Kbd'
import { Spinner } from '@/components/atomic/atoms/Spinner'
import { cn } from '@/lib/utils'

const searchBarVariants = cva(
  'group/searchbar relative grid w-full grid-cols-[auto_1fr_auto] items-center gap-2 overflow-hidden rounded-md border border-input bg-card transition-colors focus-within:ring-1 focus-within:ring-ring',
  {
    variants: {
      size: {
        sm: 'h-8 px-2 text-sm',
        default: 'h-10 px-3',
        lg: 'h-12 px-4 text-base',
      },
      variant: {
        default: '',
        ghost: 'border-transparent bg-muted/50',
      },
    },
    defaultVariants: {
      size: 'default',
      variant: 'default',
    },
  }
)

const iconSizeMap = {
  sm: 'h-4 w-4',
  default: 'h-4 w-4',
  lg: 'h-5 w-5',
} as const

const spinnerSizeMap = {
  sm: 'xs',
  default: 'sm',
  lg: 'default',
} as const

export interface SearchBarProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'>,
    VariantProps<typeof searchBarVariants> {
  /** Ref to the container element (React 19: ref as prop) */
  ref?: React.Ref<HTMLDivElement>
  /** Ref to the input element */
  inputRef?: React.Ref<HTMLInputElement>
  /** Current search value (controlled) */
  value?: string
  /** Default search value (uncontrolled) */
  defaultValue?: string
  /** Callback when value changes */
  onChange?: (value: string) => void
  /** Callback when input is focused */
  onFocus?: () => void
  /** Callback when input loses focus */
  onBlur?: () => void
  /** Callback for keydown events */
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void
  /** Placeholder text */
  placeholder?: string
  /** Whether search is loading */
  isLoading?: boolean
  /** Show keyboard shortcut hint */
  showShortcut?: boolean
  /** Keyboard shortcut to display */
  shortcut?: string
  /** Chips to display inline (e.g., SearchChips) */
  chips?: React.ReactNode
  /** Entity types to show as indicators when input is empty */
  enabledEntities?: SearchEntityType[]
  /** Entity types already active as filters (will be hidden from indicators) */
  activeFilterTypes?: SearchEntityType[]
  /** Show only icons without labels for entity indicators */
  compactLabels?: boolean
  /** Where to render entity indicators: 'overlay' (inside input) or 'right' (in right column) */
  entityIndicatorPosition?: 'overlay' | 'right'
  /** Whether input is disabled */
  disabled?: boolean
  /** Auto focus input on mount */
  autoFocus?: boolean
  /** Content to render on the right side (before clear/shortcut) */
  rightContent?: React.ReactNode
}

function SearchBar({
  className,
  size = 'default',
  variant,
  value,
  defaultValue,
  onChange,
  onFocus,
  onBlur,
  onKeyDown,
  placeholder = 'Suchen...',
  isLoading = false,
  showShortcut = false,
  shortcut = '⌘K',
  chips,
  enabledEntities,
  activeFilterTypes = [],
  compactLabels = false,
  entityIndicatorPosition = 'overlay',
  disabled = false,
  autoFocus = false,
  rightContent,
  inputRef,
  ref,
  ...props
}: SearchBarProps): React.ReactElement {
  const [internalValue, setInternalValue] = React.useState(defaultValue ?? '')
  const isControlled = value !== undefined
  const currentValue = isControlled ? value : internalValue

  const resolvedSize = size ?? 'default'
  const iconSize = iconSizeMap[resolvedSize]
  const spinnerSize = spinnerSizeMap[resolvedSize]

  function handleChange(e: React.ChangeEvent<HTMLInputElement>): void {
    const newValue = e.target.value
    if (!isControlled) {
      setInternalValue(newValue)
    }
    onChange?.(newValue)
  }

  function handleClear(): void {
    if (!isControlled) {
      setInternalValue('')
    }
    onChange?.('')
  }

  const hasValue = currentValue && currentValue.length > 0

  const visibleEntities = React.useMemo(() => {
    if (!enabledEntities || enabledEntities.length === 0) return []
    const activeSet = new Set(activeFilterTypes)
    return enabledEntities.filter(
      (type) => type !== 'freeText' && !activeSet.has(type)
    )
  }, [enabledEntities, activeFilterTypes])

  const entityIconSizeMap = { sm: 'h-3 w-3', default: 'h-4 w-4', lg: 'h-4 w-4' } as const
  const entityLabelSizeMap = { sm: 'text-[10px]', default: 'text-xs', lg: 'text-sm' } as const
  const entityIconSize = entityIconSizeMap[resolvedSize]
  const entityLabelSize = entityLabelSizeMap[resolvedSize]

  const clearButtonSizeMap = { sm: 'h-5 w-5', default: 'h-6 w-6', lg: 'h-7 w-7' } as const
  const clearIconSize = resolvedSize === 'sm' ? 'h-3 w-3' : 'h-4 w-4'

  return (
    <div
      ref={ref}
      className={cn(searchBarVariants({ size, variant, className }))}
      {...props}
    >
      {/* Column 1: Icon + Chips */}
      <div className="flex shrink-0 items-center gap-2">
        <Search className={cn(iconSize, 'text-muted-foreground')} />
        {chips && <div className="flex shrink-0 items-center gap-1">{chips}</div>}
      </div>

      {/* Column 2: Input area with indicator underlayer */}
      <div className="relative flex min-w-0 items-center">
        {/* Indicators - overlay mode (inside input, fades on focus) */}
        {entityIndicatorPosition === 'overlay' &&
          !hasValue &&
          !isLoading &&
          visibleEntities.length > 0 && (
            <div
              className={cn(
                'absolute inset-y-0 right-0 flex items-center gap-2 pr-2',
                'pointer-events-none',
                'opacity-60 transition-opacity duration-200',
                'group-focus-within/searchbar:opacity-0'
              )}
              aria-hidden="true"
            >
              {visibleEntities.map((entityType) => {
                const Icon = getEntityIcon(entityType)
                const label = getEntityLabel(entityType)
                const colorClasses = getEntityColorClasses(entityType)
                return (
                  <span
                    key={entityType}
                    className={cn(
                      'flex items-center gap-1 rounded-md border px-1.5 py-0.5',
                      colorClasses.bg,
                      colorClasses.border,
                      colorClasses.text
                    )}
                    title={label}
                  >
                    <Icon className={entityIconSize} />
                    {!compactLabels && (
                      <span className={cn('hidden lg:inline', entityLabelSize)}>
                        {label}
                      </span>
                    )}
                  </span>
                )
              })}
            </div>
          )}

        {/* Input - foreground layer */}
        <Input
          ref={inputRef}
          type="text"
          variant="ghost"
          inputSize="auto"
          value={currentValue}
          onChange={handleChange}
          onFocus={onFocus}
          onBlur={onBlur}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          autoFocus={autoFocus}
          className={cn(
            'relative z-10 min-w-0 flex-1 bg-transparent',
            resolvedSize === 'sm' && 'text-sm',
            resolvedSize === 'lg' && 'text-base'
          )}
          aria-label="Suche"
        />
      </div>

      {/* Column 3: Right content + controls */}
      <div className="flex shrink-0 items-center gap-1">
        {rightContent}

        {/* Indicators - right mode (in right column, always visible) */}
        {entityIndicatorPosition === 'right' &&
          !hasValue &&
          !isLoading &&
          visibleEntities.length > 0 && (
            <div className="flex items-center gap-1" aria-hidden="true">
              {visibleEntities.map((entityType) => {
                const Icon = getEntityIcon(entityType)
                const label = getEntityLabel(entityType)
                const colorClasses = getEntityColorClasses(entityType)
                return (
                  <span
                    key={entityType}
                    className={cn(
                      'flex items-center gap-1 rounded-md border px-1.5 py-0.5',
                      colorClasses.bg,
                      colorClasses.border,
                      colorClasses.text
                    )}
                    title={label}
                  >
                    <Icon className={entityIconSize} />
                    {!compactLabels && (
                      <span className={cn('hidden lg:inline', entityLabelSize)}>
                        {label}
                      </span>
                    )}
                  </span>
                )
              })}
            </div>
          )}

        {isLoading && (
          <Spinner size={spinnerSize} variant="muted" label="Suche läuft..." />
        )}

        {hasValue && !isLoading && (
          <Button
            variant="ghost"
            size="icon"
            onClick={handleClear}
            disabled={disabled}
            tabIndex={-1}
            className={cn(
              'shrink-0 rounded-full p-1 opacity-70 hover:bg-muted/50 hover:opacity-100',
              clearButtonSizeMap[resolvedSize]
            )}
            aria-label="Suche leeren"
          >
            <X className={clearIconSize} />
          </Button>
        )}

        {showShortcut && !hasValue && !isLoading && (
          <Kbd size={resolvedSize}>{shortcut}</Kbd>
        )}
      </div>
    </div>
  )
}

SearchBar.displayName = 'SearchBar'

export { SearchBar, searchBarVariants }
