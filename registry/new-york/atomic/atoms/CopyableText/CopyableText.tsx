'use client'

import * as React from 'react'
import { Check, Copy } from 'lucide-react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Tooltip } from '@/components/atomic/atoms/Tooltip'
import { cn } from '@/lib/utils'

const copyableTextVariants = cva(
  'inline-flex items-center gap-1 cursor-pointer transition-colors',
  {
    variants: {
      variant: {
        default: 'hover:text-primary',
        muted: 'text-muted-foreground hover:text-foreground',
        link: 'text-primary underline-offset-4 hover:underline',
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

export interface CopyableTextProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'children' | 'onCopy'>,
    VariantProps<typeof copyableTextVariants> {
  ref?: React.Ref<HTMLSpanElement>
  children: React.ReactNode
  copyValue?: string
  showIconOnHover?: boolean
  onCopySuccess?: (value: string) => void
  hideIcon?: boolean
  tooltipText?: string
  copiedText?: string
}

function CopyableText({
  children,
  copyValue,
  showIconOnHover = true,
  onCopySuccess,
  hideIcon = false,
  tooltipText = 'Kopieren',
  copiedText = 'Kopiert!',
  variant,
  size,
  className,
  ref,
  ...props
}: CopyableTextProps) {
  const [copied, setCopied] = React.useState(false)
  const spanRef = React.useRef<HTMLSpanElement>(null)
  React.useImperativeHandle(ref, () => spanRef.current as HTMLSpanElement)

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()

    const textToCopy = copyValue ?? (spanRef.current?.textContent ?? '')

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

  return (
    <Tooltip content={copied ? copiedText : tooltipText}>
      <span
        ref={spanRef}
        className={cn(
          copyableTextVariants({ variant, size }),
          'group',
          className
        )}
        onClick={handleCopy}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            handleCopy(e as unknown as React.MouseEvent)
          }
        }}
        {...props}
      >
        <span className="select-all">{children}</span>
        {!hideIcon && (
          <span
            className={cn(
              'shrink-0 transition-opacity',
              showIconOnHover && !copied && 'opacity-0 group-hover:opacity-100'
            )}
          >
            {copied ? (
              <Check className={cn(iconSize, 'text-success')} />
            ) : (
              <Copy className={cn(iconSize, 'text-muted-foreground group-hover:text-foreground')} />
            )}
          </span>
        )}
      </span>
    </Tooltip>
  )
}

export { CopyableText, copyableTextVariants }
