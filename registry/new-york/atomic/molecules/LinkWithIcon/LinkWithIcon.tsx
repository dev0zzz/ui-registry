'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { ArrowRight, ExternalLink, Copy } from 'lucide-react'
import Link from 'next/link'
import type { JSX, ReactNode } from 'react'
import { toast } from 'react-toastify'

import { cn } from '@/lib/utils'
import { Button } from '@/components/atomic/atoms/Button'

// ============================================
// Variants
// ============================================

const linkWithIconVariants = cva(
  'inline-flex items-center gap-1 transition-colors underline-offset-4 hover:underline',
  {
    variants: {
      variant: {
        default: 'text-foreground hover:text-primary',
        primary: 'text-primary hover:text-primary/80',
        muted: 'text-muted-foreground hover:text-foreground',
      },
      size: {
        sm: 'text-xs',
        default: 'text-sm',
        lg: 'text-base',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'default',
    },
  }
)

const iconSizeMap = {
  sm: 12,
  default: 14,
  lg: 16,
} as const

// ============================================
// Types
// ============================================

export interface LinkWithIconProps extends VariantProps<typeof linkWithIconVariants> {
  /** Link destination URL */
  href: string
  /** Link content */
  children: ReactNode
  /** Icon type to show */
  icon?: 'arrow' | 'external' | 'none'
  /** Is this an external link? (auto-determines icon if not specified) */
  external?: boolean
  /** Enable copy to clipboard functionality */
  copyable?: boolean
  /** Custom value to copy (defaults to children if string) */
  copyValue?: string
  /** Additional class name */
  className?: string
  /** Ref to the link element */
  ref?: React.Ref<HTMLAnchorElement>
}

// ============================================
// Component
// ============================================

/**
 * LinkWithIcon - Link with trailing icon and optional copy functionality
 *
 * Displays a link with an icon (arrow for internal, external for external links).
 * Optionally supports copying the link text to clipboard on hover.
 *
 * @example
 * ```tsx
 * // Internal link with arrow
 * <LinkWithIcon href="/orders/123">
 *   Bestellung #123
 * </LinkWithIcon>
 *
 * // External link
 * <LinkWithIcon href="https://example.com" external>
 *   Visit Website
 * </LinkWithIcon>
 *
 * // With copy functionality
 * <LinkWithIcon href="/products/123" copyable copyValue="123">
 *   Artikel 123
 * </LinkWithIcon>
 * ```
 */
export function LinkWithIcon({
  href,
  children,
  icon,
  external,
  copyable,
  copyValue,
  variant = 'primary',
  size = 'default',
  className,
  ref,
}: LinkWithIconProps): JSX.Element {
  const [isHovered, setIsHovered] = React.useState(false)

  // Determine if external
  const isExternal = external ?? href.startsWith('http')

  // Determine icon to show
  const iconType = icon ?? (isExternal ? 'external' : 'arrow')
  const iconSize = iconSizeMap[size || 'default']

  // Handle copy
  function handleCopy(e: React.MouseEvent): void {
    e.preventDefault()
    e.stopPropagation()
    const textToCopy = copyValue || (typeof children === 'string' ? children : '')
    if (textToCopy) {
      navigator.clipboard.writeText(textToCopy)
      toast.success('In die Zwischenablage kopiert')
    }
  }

  // Render icon
  function renderIcon() {
    if (iconType === 'none') return null
    if (iconType === 'external') {
      return <ExternalLink size={iconSize} className="shrink-0" />
    }
    return <ArrowRight size={iconSize} className="shrink-0" />
  }

  // External link uses regular anchor
  if (isExternal) {
    return (
      <span
        className="inline-flex items-center gap-1"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <a
          ref={ref}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(linkWithIconVariants({ variant, size }), className)}
        >
          {children}
          {renderIcon()}
        </a>
        {copyable && isHovered && (
          <Button
            variant="ghost"
            size="icon"
            onClick={handleCopy}
            className="h-5 w-5 hover:opacity-70"
            aria-label="Kopieren"
          >
            <Copy size={iconSize} className="text-muted-foreground" />
          </Button>
        )}
      </span>
    )
  }

  // Internal link uses Next.js Link
  return (
    <span
      className="inline-flex items-center gap-1"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link
        ref={ref}
        href={href}
        className={cn(linkWithIconVariants({ variant, size }), className)}
      >
        {children}
        {renderIcon()}
      </Link>
      {copyable && isHovered && (
        <Button
          variant="ghost"
          size="icon"
          onClick={handleCopy}
          className="h-5 w-5 hover:opacity-70"
          aria-label="Kopieren"
        >
          <Copy size={iconSize} className="text-muted-foreground" />
        </Button>
      )}
    </span>
  )
}
