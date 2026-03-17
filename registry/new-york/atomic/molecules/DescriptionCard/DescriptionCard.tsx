'use client'

import * as React from 'react'
import parse from 'html-react-parser'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { cleanProductHtml, stripHtmlTags } from '@/lib/html-utils'

// Atomic Components
import { ScrollArea } from '@/components/atomic/atoms/ScrollArea'
import { CopyButton } from '@/components/atomic/molecules/CopyButton'

// ============================================
// Variants
// ============================================

const descriptionCardVariants = cva('relative bg-card rounded-lg border border-input p-3', {
  variants: {
    /**
     * Size variant for text
     */
    size: {
      xs: '[&_.desc-content]:text-xs [&_.desc-content_*]:text-xs',
      sm: '[&_.desc-content]:text-sm [&_.desc-content_*]:text-sm',
      default: '[&_.desc-content]:text-base [&_.desc-content_*]:text-base'
    },
    /**
     * Line height variant
     */
    lineHeight: {
      tight: '[&_.desc-content]:leading-tight [&_.desc-content_*]:leading-tight',
      snug: '[&_.desc-content]:leading-snug [&_.desc-content_*]:leading-snug',
      normal: '[&_.desc-content]:leading-normal [&_.desc-content_*]:leading-normal'
    }
  },
  defaultVariants: {
    size: 'xs',
    lineHeight: 'snug'
  }
})

// ============================================
// Types
// ============================================

export interface DescriptionCardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof descriptionCardVariants> {
  /** Ref to the card element */
  ref?: React.Ref<HTMLDivElement>
  /** HTML description content (will be parsed) */
  description: string | null | undefined
  /** Plain text content (alternative to HTML) */
  plainText?: string
  /** Maximum height before scrolling */
  maxHeight?: string
  /** Show copy button */
  showCopy?: boolean
  /** Custom empty message */
  emptyMessage?: string
  /** Custom HTML cleaning function */
  cleanHtml?: (html: string) => string
}

// ============================================
// Component
// ============================================

function DescriptionCard({
  ref,
  description,
  plainText,
  maxHeight = 'max-h-64',
  showCopy = true,
  emptyMessage = 'Keine Beschreibung vorhanden',
  cleanHtml = cleanProductHtml,
  size = 'xs',
  lineHeight = 'snug',
  className,
  ...props
}: DescriptionCardProps) {
  // Check if there's actual content
  const hasContent = React.useMemo(() => {
    if (plainText) return plainText.trim().length > 0
    if (!description) return false
    return description.trim() !== '' && description !== '\n\n'
  }, [description, plainText])

  // Get text for copying (plain text, no HTML)
  const copyText = React.useMemo((): string => {
    if (plainText) return plainText
    if (description) return stripHtmlTags(description)
    return ''
  }, [plainText, description])

  // Render content
  const renderContent = React.useCallback(() => {
    if (plainText) {
      return <p>{plainText}</p>
    }
    if (!description || !hasContent) {
      return <span className='text-muted-foreground italic'>{emptyMessage}</span>
    }
    const cleaned = cleanHtml(description)
    return parse(cleaned)
  }, [plainText, description, hasContent, emptyMessage, cleanHtml])

  const content = (
    <div className='flex items-start gap-2'>
      <div className={cn('desc-content flex-1 select-text', descriptionCardVariants({ size, lineHeight }))}>
        {renderContent()}
      </div>
      {showCopy && hasContent && (
        <CopyButton value={copyText} size='sm' showToast={false} className='flex-shrink-0 h-5 w-5 sticky top-0' />
      )}
    </div>
  )

  return (
    <div ref={ref} className={cn(descriptionCardVariants({ size, lineHeight }), className)} {...props}>
      {maxHeight ? <ScrollArea className={maxHeight}>{content}</ScrollArea> : content}
    </div>
  )
}

DescriptionCard.displayName = 'DescriptionCard'

export { DescriptionCard, descriptionCardVariants }
