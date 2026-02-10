'use client'

import * as React from 'react'

import { Check, Copy } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Badge } from '@/components/atomic/atoms/Badge'
import {
  type SearchEntityType,
  entityColorClasses,
  entityColors,
  entityIcons,
  entityPluralLabels,
} from '@/components/atomic/atoms/EntityIcon'
import { Tabs, TabsList, TabsTrigger } from '@/components/atomic/atoms/Tabs'

interface ManualIconTabItem {
  id: string
  label: string
  icon: LucideIcon
  disabled?: boolean
  badge?: string | number
  copyValue?: string
  entityType?: never
}

interface EntityTabItem {
  id: string
  label?: string
  entityType: SearchEntityType
  disabled?: boolean
  badge?: string | number
  copyValue?: string
  icon?: never
}

export type IconTabItem = ManualIconTabItem | EntityTabItem

export interface IconTabsProps {
  ref?: React.Ref<HTMLDivElement>
  tabs: IconTabItem[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  showEntityColors?: boolean
  iconOnly?: boolean
  /** Enable horizontal scrolling when tabs overflow */
  scrollable?: boolean
  size?: 'sm' | 'default' | 'lg'
  variant?: 'default' | 'pills' | 'underline'
  className?: string
  listClassName?: string
}

function CopyIconSpan({ value }: { value: string }): React.ReactElement {
  const [copied, setCopied] = React.useState(false)

  function handleCopy(e: React.MouseEvent | React.KeyboardEvent): void {
    e.stopPropagation()
    e.preventDefault()
    navigator.clipboard.writeText(value)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleKeyDown(e: React.KeyboardEvent): void {
    if (e.key === 'Enter' || e.key === ' ') {
      handleCopy(e)
    }
  }

  return (
    <span
      role="button"
      tabIndex={-1}
      onClick={handleCopy}
      onKeyDown={handleKeyDown}
      className="ml-1 opacity-60 hover:opacity-100 cursor-pointer inline-flex items-center justify-center size-5"
      aria-label={copied ? 'Kopiert' : 'In Zwischenablage kopieren'}
    >
      {copied ? <Check className="h-3 w-3 text-success" /> : <Copy className="h-3 w-3" />}
    </span>
  )
}

function IconTabs({
  ref,
  tabs,
  value,
  defaultValue,
  onValueChange,
  variant = 'underline',
  size = 'default',
  showEntityColors = true,
  iconOnly = false,
  scrollable = false,
  className,
  listClassName,
}: IconTabsProps): React.ReactElement {
  const [internalValue, setInternalValue] = React.useState(defaultValue ?? tabs[0]?.id ?? '')
  const activeValue = value ?? internalValue

  // Scroll state for fade indicators
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = React.useState(false)
  const [canScrollRight, setCanScrollRight] = React.useState(false)

  const updateScrollState = React.useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    setCanScrollLeft(el.scrollLeft > 1)
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1)
  }, [])

  // Update scroll state on mount, resize, and scroll
  React.useEffect(() => {
    if (!scrollable) return
    const el = scrollRef.current
    if (!el) return

    updateScrollState()

    el.addEventListener('scroll', updateScrollState, { passive: true })

    const observer = new ResizeObserver(updateScrollState)
    observer.observe(el)

    return () => {
      el.removeEventListener('scroll', updateScrollState)
      observer.disconnect()
    }
  }, [scrollable, updateScrollState])

  function handleValueChange(newValue: string): void {
    if (value === undefined) {
      setInternalValue(newValue)
    }
    onValueChange?.(newValue)

    // Auto-scroll active tab into view
    if (scrollable) {
      requestAnimationFrame(() => {
        const el = scrollRef.current
        if (!el) return
        const activeTab = el.querySelector<HTMLElement>(`[data-state="active"]`)
        activeTab?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' })
      })
    }
  }

  const tabsContent = (
    <Tabs
      ref={ref}
      value={activeValue}
      onValueChange={handleValueChange}
      variant={variant}
      size={size}
      className={cn(scrollable && 'min-w-0', className)}
    >
      <TabsList className={cn(scrollable && 'flex-nowrap', listClassName)}>
        {tabs.map((tab) => {
          const isActive = activeValue === tab.id
          const isEntityTab = 'entityType' in tab && tab.entityType

          // Get icon - from entityType or manual
          const Icon = isEntityTab
            ? entityIcons[tab.entityType]
            : tab.icon

          // Get label - from manual or entity plural label
          const label = tab.label ?? (isEntityTab ? entityPluralLabels[tab.entityType] : '')

          // Get entity color classes if applicable
          const colorClasses = isEntityTab && showEntityColors
            ? entityColorClasses[entityColors[tab.entityType]]
            : null

          return (
            <TabsTrigger
              key={tab.id}
              value={tab.id}
              disabled={tab.disabled}
              className={cn(
                scrollable && 'shrink-0',
                // Apply entity color to active tab
                isActive && colorClasses && colorClasses.text
              )}
            >
              <Icon
                className={cn(
                  'shrink-0',
                  // Size-aware icon sizing
                  size === 'sm' ? 'size-4' : size === 'lg' ? 'size-5' : 'size-4',
                  // Apply entity color to icon (always, not just when active)
                  colorClasses && colorClasses.text
                )}
              />
              <span
                className={cn(
                  // iconOnly mode: hidden on tablet, visible on desktop (lg+)
                  iconOnly && 'hidden lg:inline',
                  // Default mode: hidden < md, visible >= md
                  !iconOnly && 'hidden md:inline',
                  // Always visible when active
                  isActive && '!inline'
                )}
              >
                {label}
              </span>
              {tab.badge !== undefined && (
                <Badge
                  size="sm"
                  variant="secondary"
                  className={cn(
                    // iconOnly mode: badge hidden on tablet, visible on desktop (lg+)
                    iconOnly && !isActive && 'hidden lg:inline-flex',
                    // Default mode: badge hidden < md for inactive tabs
                    !iconOnly && !isActive && 'hidden md:inline-flex',
                    isActive && '!inline-flex'
                  )}
                >
                  {tab.badge}
                </Badge>
              )}
              {tab.copyValue && isActive && (
                <CopyIconSpan value={tab.copyValue} />
              )}
            </TabsTrigger>
          )
        })}
      </TabsList>
    </Tabs>
  )

  if (!scrollable) return tabsContent

  return (
    <div className="relative min-w-0">
      {/* Left fade */}
      {canScrollLeft && (
        <div className="pointer-events-none absolute left-0 top-0 bottom-0 z-10 w-6 bg-gradient-to-r from-background to-transparent" />
      )}
      {/* Scroll container */}
      <div
        ref={scrollRef}
        className="overflow-x-auto scrollbar-hide"
      >
        {tabsContent}
      </div>
      {/* Right fade */}
      {canScrollRight && (
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 z-10 w-6 bg-gradient-to-l from-background to-transparent" />
      )}
    </div>
  )
}

export { IconTabs }
