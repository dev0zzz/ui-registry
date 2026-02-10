'use client'

import type { JSX } from 'react'
import parse from 'html-react-parser'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { cleanProductHtml, stripHtmlTags } from '@/lib/html-utils'
import { Badge } from '@/components/atomic/atoms/Badge'
import { CopyButton } from '@/components/atomic/molecules/CopyButton'

/** Item for list/specs variant */
export interface DataDisplayItem {
  /** Label/key */
  label: string
  /** Value (string or ReactNode) */
  value: string | React.ReactNode
  /** Optional unit suffix */
  unit?: string
  /** Make this item copyable (default: inherits from component's copyable prop) */
  copyable?: boolean
}

/** Tag item for tags variant */
export interface DataDisplayTag {
  /** Tag text */
  value: string
  /** Optional variant for the badge */
  variant?: 'default' | 'secondary' | 'outline' | 'success' | 'warning' | 'destructive'
}

const dataDisplayVariants = cva('relative', {
  variants: {
    /**
     * Display variant
     * - description: HTML/text content with copy button
     * - list: Key-value pairs (like specifications)
     * - tags: Badge/chip list
     */
    variant: {
      description: '',
      list: '',
      tags: '',
    },
    /**
     * Size variant for text
     */
    size: {
      xs: 'text-xs',
      sm: 'text-sm',
      default: 'text-base',
    },
    /**
     * Line height variant (for description)
     */
    lineHeight: {
      tight: 'leading-tight',
      snug: 'leading-snug',
      normal: 'leading-normal',
    },
  },
  defaultVariants: {
    variant: 'list',
    size: 'xs',
    lineHeight: 'snug',
  },
})

export interface DataDisplayProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'>,
    VariantProps<typeof dataDisplayVariants> {
  /** Ref to the element */
  ref?: React.Ref<HTMLDivElement>

  // ============================================
  // Description variant props
  // ============================================
  /** HTML description content (for variant="description") */
  description?: string | null
  /** Plain text content (alternative to HTML) */
  plainText?: string
  /** Custom HTML cleaning function */
  cleanHtml?: (html: string) => string

  // ============================================
  // List variant props
  // ============================================
  /** Items for list/specs variant */
  items?: DataDisplayItem[]
  /** Label width for list variant (e.g., "w-28", "w-[40%]") */
  labelWidth?: string
  /** Label style for list variant */
  labelStyle?: 'muted' | 'bold' | 'normal'

  // ============================================
  // Tags variant props
  // ============================================
  /** Tags for tags variant */
  tags?: DataDisplayTag[] | string[]
  /** Tag separator - if string tags contain this, they'll be split */
  tagSeparator?: string | RegExp

  // ============================================
  // Common props
  // ============================================
  /** Maximum height before scrolling */
  maxHeight?: string
  /** Show copy button(s) */
  copyable?: boolean
  /** Empty state message */
  emptyMessage?: string
}

function parseTags(
  tags: DataDisplayTag[] | string[] | undefined,
  separator?: string | RegExp
): DataDisplayTag[] {
  if (!tags || tags.length === 0) return []

  const result: DataDisplayTag[] = []

  for (const tag of tags) {
    // Skip null/undefined tags
    if (tag == null) continue

    if (typeof tag === 'string') {
      if (separator) {
        // Split the string by separator and create individual tags
        const parts = tag.split(separator).map((s) => s.trim()).filter(Boolean)
        for (const part of parts) {
          result.push({ value: part })
        }
      } else {
        result.push({ value: tag })
      }
    } else {
      // Already a DataDisplayTag object
      if (separator && typeof tag.value === 'string') {
        const parts = tag.value.split(separator).map((s) => s.trim()).filter(Boolean)
        for (const part of parts) {
          result.push({ ...tag, value: part })
        }
      } else {
        result.push(tag)
      }
    }
  }

  return result
}

function DataDisplay({
  ref,
  variant = 'list',
  size = 'xs',
  lineHeight = 'snug',
  // Description props
  description,
  plainText,
  cleanHtml = cleanProductHtml,
  // List props
  items,
  labelWidth: _labelWidth = 'w-[40%]',
  labelStyle = 'muted',
  // Tags props
  tags,
  tagSeparator,
  // Common props
  maxHeight: _maxHeight,
  copyable = true,
  emptyMessage,
  className,
  ...props
}: DataDisplayProps): JSX.Element | null {
  if (variant === 'description') {
    const hasContent = plainText
      ? plainText.trim().length > 0
      : description && description.trim() !== '' && description !== '\n\n'

    const copyText = plainText || stripHtmlTags(description)

    const renderContent = () => {
      if (plainText) return <p>{plainText}</p>
      if (!description || !hasContent) {
        return (
          <span className="text-muted-foreground italic">
            {emptyMessage || 'Keine Beschreibung vorhanden'}
          </span>
        )
      }
      return parse(cleanHtml(description))
    }

    const content = (
      <div className="group flex items-start gap-2">
        <div
          className={cn(
            'desc-content flex-1 select-text',
            // Size classes for all content
            size === 'xs' && '[&_*]:text-xs',
            size === 'sm' && '[&_*]:text-sm',
            size === 'default' && '[&_*]:text-base',
            // Line height classes
            lineHeight === 'tight' && '[&_*]:leading-tight',
            lineHeight === 'snug' && '[&_*]:leading-snug',
            lineHeight === 'normal' && '[&_*]:leading-normal',
            // List styling - preserve bullet points
            '[&_ul]:list-disc [&_ul]:pl-4 [&_ul]:my-1',
            '[&_ol]:list-decimal [&_ol]:pl-4 [&_ol]:my-1',
            '[&_li]:my-1',
            // Paragraph spacing
            '[&_p]:my-1 [&_p:first-child]:mt-0 [&_p:last-child]:mb-0',
            // Line breaks
            '[&_br]:block [&_br]:my-1'
          )}
        >
          {renderContent()}
        </div>
        {copyable && hasContent && (
          <CopyButton
            value={copyText}
            size="sm"
            showToast={false}
            className="flex-shrink-0 h-5 w-5 sticky top-0 opacity-0 group-hover:opacity-100 transition-opacity"
          />
        )}
      </div>
    )

    return (
      <div
        ref={ref}
        className={cn(dataDisplayVariants({ variant, size, lineHeight }), className)}
        {...props}
      >
        {content}
      </div>
    )
  }

  if (variant === 'tags') {
    const parsedTags = parseTags(tags, tagSeparator)

    if (parsedTags.length === 0) {
      return (
        <p className={cn('text-muted-foreground italic', size === 'xs' ? 'text-xs' : size === 'sm' ? 'text-sm' : 'text-base', className)}>
          {emptyMessage || 'Keine Tags vorhanden'}
        </p>
      )
    }

    const content = (
      <div className="flex flex-wrap gap-1">
        {parsedTags.map((tag, index) => (
          <Badge
            key={`${tag.value}-${index}`}
            variant={tag.variant || 'outline'}
            size="sm"
            className="text-[10px] px-2 py-0"
          >
            {tag.value}
          </Badge>
        ))}
      </div>
    )

    return (
      <div ref={ref} className={cn(className)} {...props}>
        {content}
      </div>
    )
  }

  function getSizeClasses(s: typeof size): string {
    switch (s) {
      case 'xs': return 'text-xs'
      case 'sm': return 'text-sm'
      default: return 'text-base'
    }
  }

  function getLabelStyleClasses(style: typeof labelStyle): string {
    switch (style) {
      case 'muted': return 'text-muted-foreground'
      case 'bold': return 'font-semibold'
      default: return ''
    }
  }

  if (!items || items.length === 0) {
    return (
      <p className={cn('text-muted-foreground italic', getSizeClasses(size), className)}>
        {emptyMessage || 'Keine Daten vorhanden'}
      </p>
    )
  }

  const labelStyleClasses = getLabelStyleClasses(labelStyle)
  const sizeClasses = getSizeClasses(size)

  const content = (
    <div className={cn('space-y-1', sizeClasses)}>
      {items.map((item, index) => {
        const itemCopyable = item.copyable !== undefined ? item.copyable : copyable
        const valueStr = typeof item.value === 'string' ? item.value : ''

        return (
          <div key={`${item.label}-${index}`} className="group/row">
            <div className="flex items-start w-full">
              <span className={cn('flex-shrink-0 mr-2', labelStyleClasses)}>
                {item.label}
              </span>
              {itemCopyable && valueStr && valueStr !== '–' && (
                <CopyButton value={valueStr} size="sm" showToast={false} className="h-4 w-4 flex-shrink-0 ml-auto mr-1 opacity-0 group-hover/row:opacity-100 transition-opacity" />
              )}
              <span className={cn('text-right break-words hyphens-auto', !itemCopyable || !valueStr || valueStr === '–' ? 'ml-auto' : '')} style={{ wordBreak: 'break-word' }}>
                {item.value}
                {item.unit && <span className="text-muted-foreground ml-1">{item.unit}</span>}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )

  return (
    <div ref={ref} className={cn('relative', className)} {...props}>
      {content}
    </div>
  )
}

DataDisplay.displayName = 'DataDisplay'

export { DataDisplay, dataDisplayVariants }
