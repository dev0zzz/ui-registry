'use client'

import * as React from 'react'
import Link from 'next/link'
import { Check, Copy, CornerRightUp, ExternalLink } from 'lucide-react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Tooltip } from '@/components/atomic/atoms/Tooltip'
import { cn } from '@/lib/utils'

const copyableLinkVariants = cva(
  'inline-flex items-center gap-1 transition-colors underline-offset-4 whitespace-nowrap cursor-pointer',
  {
    variants: {
      variant: {
        default: 'text-primary hover:underline',
        muted: 'text-muted-foreground hover:text-foreground hover:underline',
        subtle: 'text-foreground hover:text-primary',
      },
      size: {
        sm: 'text-xs',
        default: 'text-sm',
        lg: 'text-base',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

export interface CopyableLinkProps
  extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'children' | 'onCopy'>,
    VariantProps<typeof copyableLinkVariants> {
  ref?: React.Ref<HTMLAnchorElement>
  href: string
  children: React.ReactNode
  copyValue?: string
  showCopyOnHover?: boolean
  hideCopyIcon?: boolean
  showExternalIcon?: boolean
  showInternalIcon?: boolean
  external?: boolean
  onCopySuccess?: (value: string) => void
  internal?: boolean
  copyTooltipText?: string
  copiedText?: string
}

function CopyableLink({
  href,
  children,
  copyValue,
  showCopyOnHover = true,
  hideCopyIcon = false,
  showExternalIcon = false,
  showInternalIcon = false,
  external = false,
  onCopySuccess,
  internal = false,
  copyTooltipText = 'Link kopieren',
  copiedText = 'Kopiert!',
  variant,
  size,
  className,
  ref,
  ...props
}: CopyableLinkProps) {
  const [copied, setCopied] = React.useState(false)

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()

    const textToCopy = copyValue ?? href

    try {
      await navigator.clipboard.writeText(textToCopy)
      setCopied(true)
      onCopySuccess?.(textToCopy)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  function getIconSize(): string {
    if (size === 'sm') return 'h-3 w-3'
    if (size === 'lg') return 'h-4 w-4'
    return 'h-4 w-4'
  }
  const iconSize = getIconSize()

  const linkContent = (
    <>
      <span className="cursor-pointer">{children}</span>
      {showInternalIcon && (
        <CornerRightUp className={cn(iconSize, 'shrink-0 opacity-70 cursor-pointer')} />
      )}
      {showExternalIcon && (
        <ExternalLink className={cn(iconSize, 'shrink-0 opacity-70 cursor-pointer')} />
      )}
      {!hideCopyIcon && (
        <Tooltip content={copied ? copiedText : copyTooltipText}>
          <button
            type="button"
            onClick={handleCopy}
            className={cn(
              'shrink-0 p-1 rounded hover:bg-muted transition-all',
              showCopyOnHover && !copied && 'opacity-0 group-hover:opacity-100'
            )}
            aria-label={copyTooltipText}
          >
            {copied ? (
              <Check className={cn(iconSize, 'text-success')} />
            ) : (
              <Copy className={cn(iconSize, 'text-muted-foreground hover:text-foreground')} />
            )}
          </button>
        </Tooltip>
      )}
    </>
  )

  const commonProps = {
    ...props,
    className: cn(copyableLinkVariants({ variant, size }), 'group', className),
    style: { ...props.style, cursor: 'pointer' },
  }

  if (external || !internal) {
    return (
      <a
        ref={ref}
        href={href}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        {...commonProps}
      >
        {linkContent}
      </a>
    )
  }

  return (
    <Link ref={ref} href={href} {...commonProps}>
      {linkContent}
    </Link>
  )
}

export { CopyableLink, copyableLinkVariants }
