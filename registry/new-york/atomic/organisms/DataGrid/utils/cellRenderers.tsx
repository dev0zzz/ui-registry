'use client'

import type { ReactNode } from 'react'
import dynamic from 'next/dynamic'
import { Check, X, MoreHorizontal } from 'lucide-react'
import { cn } from '@/lib/utils'

// Atomic components
import { Badge } from '@/components/atomic/atoms/Badge'
import { Button } from '@/components/atomic/atoms/Button'
import { CopyableText } from '@/components/atomic/atoms/CopyableText'
import { CopyableLink } from '@/components/atomic/atoms/CopyableLink'
import { Dash } from '@/components/atomic/atoms/Dash'
import { Tooltip } from '@/components/atomic/atoms/Tooltip'
import { YoyChangeBadge } from '@/components/atomic/atoms/YoyChangeBadge'
import { EntityIcon, getEntityColorClasses } from '@/components/atomic/atoms/EntityIcon'
import { GridThumbnail } from '@/components/atomic/atoms/GridThumbnail'
import { MultiValueCell } from '@/components/atomic/atoms/MultiValueCell'
import { ProductImage } from '@/components/atomic/molecules/ProductImage'
import { EmployeePopoverWithData } from '@/components/atomic/organisms/EmployeePopoverWithData'

// Lazy load SparklineChart (uses Recharts)
const SparklineChart = dynamic(
  () => import('@/components/atomic/atoms/SparklineChart').then((mod) => mod.SparklineChart),
  { ssr: false }
)
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/atomic/atoms/DropdownMenu'

// Utilities
import { formatAB } from '@/utilities/format'
import { formatDate } from '@/utilities/date'

// Types
import type { DataGridColumn, DataGridRowBase, DataGridAction } from '../types'

// ============================================
// Product Name Renderer (shared helper)
// ============================================

/**
 * Renders a product name with proper formatting.
 * Uses formatAB helper for consistent product name display.
 * @param value - The product name value
 * @returns Formatted product name or Dash for empty values
 */
export function renderProductName(value: unknown): ReactNode {
  if (!value) return <Dash size='sm' />
  return (
    <span className='truncate' title={String(value)}>
      {formatAB(String(value))}
    </span>
  )
}

// ============================================
// Shared Value Renderers
// ============================================

/**
 * Renders a currency value with optional currency symbol.
 * Uses German locale formatting.
 *
 * @param value - The numeric value to format
 * @param currency - Currency code (default: 'EUR')
 * @returns Formatted currency string or Dash for invalid values
 */
export function renderCurrency(value: unknown, currency: string = 'EUR'): ReactNode {
  if (value == null || value === '') return <Dash size='sm' />
  const numValue = typeof value === 'number' ? value : parseFloat(String(value))
  if (isNaN(numValue)) return <Dash size='sm' />
  return numValue.toLocaleString('de-DE', { style: 'currency', currency })
}

/**
 * Renders a numeric value with optional link when > 0.
 * Shows Dash for zero/null values.
 *
 * @param value - The numeric value to display
 * @param href - Optional URL for the link
 * @param options - Additional options
 * @returns Formatted number with optional link or Dash
 */
export function renderNumericWithLink(
  value: unknown,
  href?: string,
  options?: { showZero?: boolean; className?: string }
): ReactNode {
  if (value == null || value === '') return <Dash size='sm' />
  const num = typeof value === 'number' ? value : parseFloat(String(value))
  if (isNaN(num)) return <Dash size='sm' />
  if (num === 0 && !options?.showZero) return <Dash size='sm' />

  if (href && num > 0) {
    return (
      <a href={href} target='_blank' rel='noopener noreferrer' className={cn('hover:underline', options?.className)}>
        {num.toLocaleString('de-DE')}
      </a>
    )
  }
  return num.toLocaleString('de-DE')
}

/**
 * Renders a percentage value with configurable decimals.
 * Shows Dash for zero/null values.
 *
 * @param value - The numeric value to display
 * @param options - Additional options
 * @returns Formatted percentage string or Dash
 */
export function renderPercent(
  value: unknown,
  options?: { decimals?: number; showZero?: boolean; showSign?: boolean }
): ReactNode {
  if (value == null || value === '') return <Dash size='sm' />
  const num = typeof value === 'number' ? value : parseFloat(String(value))
  if (isNaN(num)) return <Dash size='sm' />
  if (num === 0 && !options?.showZero) return <Dash size='sm' />
  const decimals = options?.decimals ?? 1
  const sign = options?.showSign && num > 0 ? '+' : ''
  return `${sign}${num.toFixed(decimals)}%`
}

/**
 * Renders a value with currency prefix (e.g., "€ 1.234,56").
 * For cases where currency symbol comes before the value.
 *
 * @param value - The numeric value to format
 * @param currencySymbol - Currency symbol (default: '€')
 * @param options - Additional formatting options
 * @returns Formatted currency string or Dash for invalid values
 */
export function renderCurrencyWithPrefix(
  value: unknown,
  currencySymbol: string = '€',
  options?: { decimals?: number }
): ReactNode {
  if (value == null || value === '') return <Dash size='sm' />
  const num = typeof value === 'number' ? value : parseFloat(String(value))
  if (isNaN(num)) return <Dash size='sm' />
  const decimals = options?.decimals ?? 2
  return `${currencySymbol} ${num.toLocaleString('de-DE', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`
}

/**
 * Renders an empty dash for null/undefined/empty values.
 * Use as a standardized "no value" indicator.
 *
 * @param value - The value to check and display
 * @returns String value or Dash for empty values
 */
export function renderEmptyAsDash(value: unknown): ReactNode {
  if (value == null || value === '') return <Dash size='sm' />
  return String(value)
}

// ============================================
// Highlight Renderer (Meilisearch)
// ============================================

/**
 * Parses Meilisearch highlight HTML (only <mark> tags) into safe React elements.
 * Uses string splitting — no innerHTML, no XSS risk.
 */
export function renderHighlightedText(html: string): ReactNode {
  const parts = html.split(/(<mark>.*?<\/mark>)/g)
  return parts.map((part, i) => {
    if (part.startsWith('<mark>') && part.endsWith('</mark>')) {
      const text = part.slice(6, -7)
      return (
        <mark key={i} className='rounded-sm bg-primary/20 text-primary'>
          {text}
        </mark>
      )
    }
    return <span key={i}>{part}</span>
  })
}

// ============================================
// Cell Renderers
// ============================================

export function renderCellValue<T extends DataGridRowBase>(
  column: DataGridColumn<T>,
  value: unknown,
  row: T
): ReactNode {
  // Custom renderer takes priority
  if (column.render) {
    return column.render(value, row)
  }

  // Type-based rendering
  switch (column.type) {
    case 'boolean':
      return value ? <Check className='h-4 w-4 text-success' /> : <X className='h-4 w-4 text-muted-foreground' />

    case 'badge': {
      if (value == null || value === '') return <Dash size='sm' />
      const badgeVariant = column.badgeVariant?.(value, row) || 'default'
      const badgeLabel = column.badgeLabel?.(value, row) ?? String(value)
      return <Badge variant={badgeVariant}>{badgeLabel}</Badge>
    }

    case 'status': {
      if (value == null || value === '') return <Dash size='sm' />
      const statusVariant = column.status?.variant?.(value, row) || column.badgeVariant?.(value, row) || 'default'
      const statusLabel = column.status?.label?.(value, row) ?? String(value)
      return <Badge variant={statusVariant}>{statusLabel}</Badge>
    }

    case 'copyable': {
      if (value == null || value === '') return <Dash size='sm' />
      const copyConfig = column.copyable || {}
      const copyElement = (
        <CopyableText
          variant={copyConfig.variant}
          size='sm'
          showIconOnHover={copyConfig.showIconOnHover ?? true}
          copyValue={copyConfig.copyValue?.(row)}
        >
          {String(value)}
        </CopyableText>
      )

      if (copyConfig.entityIcon) {
        const entityIconType =
          typeof copyConfig.entityIcon === 'function' ? copyConfig.entityIcon(value, row) : copyConfig.entityIcon

        if (entityIconType) {
          const colorClasses = getEntityColorClasses(entityIconType)
          return (
            <span className='inline-flex items-center gap-1'>
              <EntityIcon entityType={entityIconType} size='sm' className={colorClasses.text} />
              {copyElement}
            </span>
          )
        }
      }

      return copyElement
    }

    case 'copyableLink': {
      if (value == null || value === '' || !column.copyableLink?.href) return <Dash size='sm' />
      const linkConfig = column.copyableLink
      const displayValue = linkConfig.valueFormatter ? linkConfig.valueFormatter(value, row) : String(value)
      // Default copyValue: raw value instead of href
      const copyValue = linkConfig.copyValue ? linkConfig.copyValue(row) : String(value)

      const linkElement = (
        <CopyableLink
          href={linkConfig.href(row)}
          variant={linkConfig.variant}
          size='sm'
          external={linkConfig.external}
          internal={linkConfig.internal}
          showExternalIcon={linkConfig.showExternalIcon ?? linkConfig.external}
          showInternalIcon={linkConfig.internal}
          copyValue={copyValue}
        >
          {displayValue}
        </CopyableLink>
      )

      // If entityIcon is specified, wrap with icon in entity color
      // entityIcon can be a static type or a function that returns the type
      if (linkConfig.entityIcon) {
        const entityIconType =
          typeof linkConfig.entityIcon === 'function' ? linkConfig.entityIcon(value, row) : linkConfig.entityIcon

        if (entityIconType) {
          const colorClasses = getEntityColorClasses(entityIconType)
          return (
            <span className='inline-flex items-center gap-1'>
              <EntityIcon entityType={entityIconType} size='sm' className={colorClasses.text} />
              {linkElement}
            </span>
          )
        }
      }

      return linkElement
    }

    case 'yoyChange': {
      const yoyConfig = column.yoyChange || {}
      const yoyValue = yoyConfig.getValue
        ? yoyConfig.getValue(row)
        : typeof value === 'number'
          ? value
          : parseFloat(String(value))
      if (isNaN(yoyValue)) return <Dash size='sm' />
      return (
        <YoyChangeBadge
          value={yoyValue}
          decimals={yoyConfig.decimals}
          positiveIsBad={yoyConfig.positiveIsBad}
          showSign={yoyConfig.showSign}
          suffix={yoyConfig.suffix}
          neutralThreshold={yoyConfig.neutralThreshold}
          hideIcon={yoyConfig.hideIcon}
        />
      )
    }

    case 'currency': {
      if (value == null || value === '') return <Dash size='sm' />
      const numValue = typeof value === 'number' ? value : parseFloat(String(value))
      if (isNaN(numValue)) return <Dash size='sm' />
      return numValue.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })
    }

    case 'number': {
      if (value == null || value === '') return <Dash size='sm' />
      const num = typeof value === 'number' ? value : parseFloat(String(value))
      if (isNaN(num) || num === 0) return <Dash size='sm' />
      return num.toLocaleString('de-DE')
    }

    case 'date': {
      if (value == null || value === '') return <Dash size='sm' />
      return formatDate(String(value))
    }

    case 'link':
      if (value == null || !column.href) return <Dash size='sm' />
      return (
        <CopyableLink href={column.href(row)} size='sm' internal>
          {String(value)}
        </CopyableLink>
      )

    case 'sparkline': {
      const sparklineConfig = column.sparkline
      if (!sparklineConfig) return <Dash size='sm' />
      const data = sparklineConfig.getData(row)
      if (!data || data.length === 0) return <Dash size='sm' />
      return (
        <SparklineChart
          data={data}
          color={sparklineConfig.color}
          size={sparklineConfig.size}
          showValue={sparklineConfig.showValue}
          currentValue={sparklineConfig.getCurrentValue?.(row)}
          formatValue={sparklineConfig.formatValue}
        />
      )
    }

    case 'image': {
      const imageConfig = column.image
      if (!imageConfig) return null
      const src = imageConfig.getSrc(row)
      if (!src && imageConfig.fallback) return imageConfig.fallback

      // Use GridThumbnail for simple grid thumbnails (16px, optimized for row height)
      // Use ProductImage only when lightbox is needed
      if (imageConfig.showLightbox) {
        return (
          <ProductImage
            src={src}
            alt={imageConfig.getAlt?.(row) ?? String(value ?? '')}
            size={imageConfig.size ?? 'sm'}
            showLightbox
            productId={imageConfig.getProductId?.(row)}
            showCount={imageConfig.showCount ?? false}
          />
        )
      }

      return <GridThumbnail src={src} alt={imageConfig.getAlt?.(row) ?? String(value ?? '')} />
    }

    case 'employeePopover': {
      if (!value || value === '00') {
        return <Dash size='sm' />
      }

      const employeeElement = <EmployeePopoverWithData id={String(value)} size='sm' />

      // If entityIcon is specified, wrap with icon in entity color
      const employeeConfig = column.employeePopover
      if (employeeConfig?.entityIcon) {
        const colorClasses = getEntityColorClasses(employeeConfig.entityIcon)
        return (
          <span className='inline-flex items-center gap-1'>
            <EntityIcon entityType={employeeConfig.entityIcon} size='sm' className={colorClasses.text} />
            {employeeElement}
          </span>
        )
      }

      return employeeElement
    }

    case 'actions':
      if (!column.actions) return <Dash size='sm' />
      return <ActionCell actions={column.actions} row={row} />

    case 'percent': {
      if (value == null || value === '') return <Dash size='sm' />
      const num = typeof value === 'number' ? value : parseFloat(String(value))
      if (isNaN(num)) return <Dash size='sm' />
      const percentConfig = column.percent || {}
      if (percentConfig.hideZero !== false && num === 0) return <Dash size='sm' />
      const decimals = percentConfig.decimals ?? 1
      const sign = percentConfig.showSign && num > 0 ? '+' : ''
      return `${sign}${num.toFixed(decimals)}%`
    }

    case 'countUnit': {
      if (value == null || value === '') return <Dash size='sm' />
      const num = typeof value === 'number' ? value : parseFloat(String(value))
      if (isNaN(num)) return <Dash size='sm' />
      const countConfig = column.countUnit || {}
      if (countConfig.hideZero !== false && num === 0) return <Dash size='sm' />
      const unit = countConfig.unit ?? ''
      return `${num.toLocaleString('de-DE')}${unit}`
    }

    case 'multiLine': {
      if (value == null || value === '') return <Dash size='sm' />
      const multiConfig = column.multiLine
      if (!multiConfig) return String(value)

      // Format primary value (use formatPrimary if provided, else String)
      const primary = multiConfig.formatPrimary ? multiConfig.formatPrimary(value) : String(value)

      const secondary = multiConfig.getSecondary(row)

      return (
        <MultiValueCell primary={primary} secondary={secondary} secondaryClassName={multiConfig.secondaryClassName} />
      )
    }

    default:
      if (value == null || value === '') return <Dash size='sm' />
      return String(value)
  }
}

// ============================================
// Action Column Width Calculator
// ============================================

/**
 * Calculate optimal width for actions column based on action count.
 * - Button: 32px (w-8)
 * - Gap: 4px (gap-1)
 * - Padding: 16px (px-2 on each side)
 *
 * @param actionCount Number of actions defined
 * @returns Width in pixels
 */
export function calculateActionsWidth(actionCount: number): number {
  if (actionCount === 0) return 48
  if (actionCount > 3) return 48 // Only menu button
  // Direct buttons: (count * 32) + ((count - 1) * 4) + 16 padding
  return actionCount * 32 + (actionCount - 1) * 4 + 16
}

// ============================================
// Action Cell Component
// ============================================

interface ActionCellProps<T> {
  actions: DataGridAction<T>[]
  row: T
}

export function ActionCell<T>({ actions, row }: ActionCellProps<T>) {
  const visibleActions = actions.filter((action) => !action.hidden?.(row))

  if (visibleActions.length === 0) return null

  // If more than 3 actions: show ALL in overflow menu
  // If 3 or fewer: show as direct icon buttons
  const showAllInMenu = visibleActions.length > 3

  if (showAllInMenu) {
    return (
      <div className='flex items-center justify-end'>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant='ghost' size='icon' className='h-8 w-8'>
              <MoreHorizontal className='h-4 w-4' />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end'>
            {visibleActions.map((action, index) => {
              const Icon = action.icon
              return (
                <DropdownMenuItem
                  key={index}
                  onClick={(e) => {
                    e.stopPropagation()
                    action.onClick(row)
                  }}
                  disabled={action.disabled?.(row)}
                  className={cn(action.variant === 'destructive' && 'text-destructive focus:text-destructive')}
                >
                  <Icon className='h-4 w-4 mr-2' />
                  {action.label}
                </DropdownMenuItem>
              )
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    )
  }

  // Show direct icon buttons (3 or fewer actions)
  return (
    <div className='flex items-center justify-end gap-1'>
      {visibleActions.map((action, index) => {
        const Icon = action.icon
        const isDisabled = action.disabled?.(row)

        return (
          <Tooltip key={index} content={action.label}>
            <Button
              variant={action.variant === 'destructive' ? 'ghost' : 'ghost'}
              size='icon'
              className={cn('h-8 w-8', action.variant === 'destructive' && 'text-destructive hover:text-destructive')}
              onClick={(e) => {
                e.stopPropagation()
                action.onClick(row)
              }}
              disabled={isDisabled}
            >
              <Icon className='h-4 w-4' />
            </Button>
          </Tooltip>
        )
      })}
    </div>
  )
}
