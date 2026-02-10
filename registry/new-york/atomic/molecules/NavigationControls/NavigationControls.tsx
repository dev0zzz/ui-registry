'use client'

import * as React from 'react'
import { ArrowLeft, ArrowRight, RotateCw } from 'lucide-react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { Button } from '@/components/atomic/atoms/Button'

const navigationControlsVariants = cva('flex items-center', {
  variants: {
    size: {
      sm: 'gap-1',
      default: 'gap-1',
    },
  },
  defaultVariants: {
    size: 'default',
  },
})

export interface NavigationControlsProps
  extends VariantProps<typeof navigationControlsVariants> {
  ref?: React.Ref<HTMLDivElement>
  /** Callback when back button is clicked */
  onBack?: () => void
  /** Callback when forward button is clicked */
  onForward?: () => void
  /** Callback when refresh button is clicked */
  onRefresh?: () => void
  /** Whether back navigation is available */
  canGoBack?: boolean
  /** Whether forward navigation is available */
  canGoForward?: boolean
  /** Shows loading spinner on refresh button */
  isRefreshing?: boolean
  /** Hide the refresh button */
  hideRefresh?: boolean
  className?: string
}

function NavigationControls({
  ref,
  size,
  onBack,
  onForward,
  onRefresh,
  canGoBack = true,
  canGoForward = true,
  isRefreshing = false,
  hideRefresh = false,
  className,
}: NavigationControlsProps) {
  const iconSize = size === 'sm' ? 'size-4' : 'size-4'

  return (
    <div
      ref={ref}
      className={cn(navigationControlsVariants({ size, className }))}
    >
      <Button
        variant="ghost"
        size="icon"
        onClick={onBack}
        disabled={!canGoBack}
        aria-label="Zurück"
        className={size === 'sm' ? 'size-8' : 'size-9'}
      >
        <ArrowLeft className={iconSize} />
      </Button>

      <Button
        variant="ghost"
        size="icon"
        onClick={onForward}
        disabled={!canGoForward}
        aria-label="Vorwärts"
        className={size === 'sm' ? 'size-8' : 'size-9'}
      >
        <ArrowRight className={iconSize} />
      </Button>

      {!hideRefresh && (
        <Button
          variant="ghost"
          size="icon"
          onClick={onRefresh}
          disabled={isRefreshing}
          aria-label="Aktualisieren"
          className={size === 'sm' ? 'size-8' : 'size-9'}
        >
          <RotateCw
            className={cn(iconSize, isRefreshing && 'animate-spin')}
          />
        </Button>
      )}
    </div>
  )
}

export { NavigationControls, navigationControlsVariants }
