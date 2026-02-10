'use client'

import * as React from 'react'

import { Check, Copy } from 'lucide-react'
import { cva, type VariantProps } from 'class-variance-authority'
import { toast } from 'sonner'

import { cn } from '@/lib/utils'
import { Button } from '@/components/atomic/atoms/Button'

const copyButtonVariants = cva('', {
  variants: {
    variant: {
      default: '',
      ghost: '',
      icon: '',
    },
    size: {
      sm: 'h-6 w-6',
      md: 'h-8 w-8',
      lg: 'h-10 w-10',
    },
  },
  defaultVariants: {
    variant: 'ghost',
    size: 'md',
  },
})

export interface CopyButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'>,
    VariantProps<typeof copyButtonVariants> {
  /** Ref to the button element */
  ref?: React.Ref<HTMLButtonElement>
  /** Value to copy to clipboard */
  value: string
  /** Show toast notification on copy */
  showToast?: boolean
  /** Custom toast message */
  toastMessage?: string
  /** Callback after successful copy */
  onCopy?: () => void
  /** Custom click handler (with event) */
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void
}

// ============================================
// Component
// ============================================

/**
 * CopyButton - Copy to clipboard button
 *
 * A button that copies a value to the clipboard and shows
 * visual feedback (checkmark) and optional toast notification.
 *
 * @example
 * ```tsx
 * // Basic usage
 * <CopyButton value="ABC123" />
 *
 * // With toast
 * <CopyButton value="ABC123" showToast toastMessage="Kopiert!" />
 *
 * // Icon only, small
 * <CopyButton value="ABC123" variant="icon" size="sm" />
 * ```
 */
function CopyButton({
  className,
  value,
  variant = 'ghost',
  size = 'md',
  showToast = true,
  toastMessage = 'In Zwischenablage kopiert',
  onCopy,
  onClick,
  ref,
  ...props
}: CopyButtonProps) {
  const [copied, setCopied] = React.useState(false)

  const handleCopy = async (e: React.MouseEvent<HTMLButtonElement>) => {
    // Call custom onClick handler if provided
    onClick?.(e)

    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)

      if (showToast) {
        toast.success(toastMessage)
      }

      onCopy?.()

      // Reset after 2 seconds
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
      if (showToast) {
        toast.error('Kopieren fehlgeschlagen')
      }
    }
  }

  const iconSize = size === 'sm' ? 'h-3 w-3' : size === 'lg' ? 'h-5 w-5' : 'h-4 w-4'

  return (
    <Button
      ref={ref}
      type="button"
      variant={variant === 'icon' ? 'ghost' : variant}
      size="icon"
      className={cn(
        copyButtonVariants({ variant, size }),
        'transition-colors',
        copied && 'text-success',
        className
      )}
      onClick={handleCopy}
      aria-label={copied ? 'Kopiert' : 'In Zwischenablage kopieren'}
      {...props}
    >
      {copied ? (
        <Check className={cn(iconSize, 'text-success')} />
      ) : (
        <Copy className={iconSize} />
      )}
    </Button>
  )
}

CopyButton.displayName = 'CopyButton'

// ============================================
// Exports
// ============================================

export { CopyButton, copyButtonVariants }
