'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { Alert, AlertTitle, AlertDescription } from '@/components/atomic/atoms/Alert'
import { Button } from '@/components/atomic/atoms/Button'
import { X } from 'lucide-react'

// ============================================
// Variants
// ============================================

const alertBoxVariants = cva('', {
  variants: {
    /** Size affects padding and text sizes */
    size: {
      sm: '[&_h5]:text-sm [&_p]:text-xs',
      default: '',
      lg: '[&_h5]:text-base [&_p]:text-sm',
    },
  },
  defaultVariants: {
    size: 'default',
  },
})

// ============================================
// Types
// ============================================

export interface AlertBoxProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'>,
    VariantProps<typeof alertBoxVariants> {
  /** Ref to the container element */
  ref?: React.Ref<HTMLDivElement>
  /** Alert title (optional) */
  title?: React.ReactNode
  /** Alert description/content */
  description?: React.ReactNode
  /** Visual variant */
  variant?: 'default' | 'destructive' | 'info' | 'success' | 'warning'
  /** Show variant-specific icon */
  showIcon?: boolean
  /** Show dismiss button */
  dismissible?: boolean
  /** Called when dismiss button is clicked */
  onDismiss?: () => void
  /** Action button(s) to display */
  action?: React.ReactNode
}

// ============================================
// Component
// ============================================

/**
 * AlertBox - Convenient Alert composition molecule
 *
 * Combines Alert, AlertTitle, and AlertDescription with
 * optional dismiss button and action slots.
 *
 * @example
 * ```tsx
 * // Simple info alert
 * <AlertBox
 *   variant="info"
 *   title="Hinweis"
 *   description="Die Daten werden im Hintergrund geladen."
 * />
 *
 * // Error with action
 * <AlertBox
 *   variant="destructive"
 *   title="Fehler"
 *   description="Die Verbindung wurde unterbrochen."
 *   action={<Button size="sm">Erneut versuchen</Button>}
 * />
 *
 * // Dismissible success
 * <AlertBox
 *   variant="success"
 *   description="Änderungen wurden gespeichert."
 *   dismissible
 *   onDismiss={() => setShowAlert(false)}
 * />
 *
 * // Warning without icon
 * <AlertBox
 *   variant="warning"
 *   showIcon={false}
 *   title="Achtung"
 *   description="Diese Aktion kann nicht rückgängig gemacht werden."
 * />
 * ```
 */
function AlertBox({
  className,
  size = 'default',
  title,
  description,
  variant = 'default',
  showIcon = true,
  dismissible,
  onDismiss,
  action,
  children,
  ref,
  ...props
}: AlertBoxProps): React.JSX.Element {
  return (
    <Alert
      ref={ref}
      variant={variant}
      showIcon={showIcon}
      className={cn(alertBoxVariants({ size }), 'relative', className)}
      {...props}
    >
      {dismissible && (
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-2 top-2 h-6 w-6 opacity-70 hover:opacity-100"
          onClick={onDismiss}
          aria-label="Schließen"
        >
          <X className="h-4 w-4" />
        </Button>
      )}

      <div className={cn('flex-1', dismissible && 'pr-8')}>
        {title && <AlertTitle>{title}</AlertTitle>}
        {description && <AlertDescription>{description}</AlertDescription>}
        {children}

        {action && (
          <div className="mt-3 flex gap-2">
            {action}
          </div>
        )}
      </div>
    </Alert>
  )
}

AlertBox.displayName = 'AlertBox'

// ============================================
// Exports
// ============================================

export { AlertBox, alertBoxVariants }
