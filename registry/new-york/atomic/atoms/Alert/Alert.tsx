'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import {
  Alert as BaseAlert,
  AlertTitle as BaseAlertTitle,
  AlertDescription as BaseAlertDescription,
} from '@/components/ui/alert'
import { cn } from '@/lib/utils'
import { AlertCircle, CheckCircle2, AlertTriangle, Info } from 'lucide-react'

const alertVariants = cva('', {
  variants: {
    variant: {
      default: '',
      destructive: '',
      info: 'border-primary/50 text-primary [&>svg]:text-primary',
      success: 'border-success/50 text-success [&>svg]:text-success',
      warning: 'border-warning/50 text-warning [&>svg]:text-warning',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
})

const baseVariants = ['default', 'destructive'] as const
type BaseVariant = (typeof baseVariants)[number]

const variantIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  default: Info,
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  destructive: AlertCircle,
}

export interface AlertProps
  extends Omit<React.ComponentProps<typeof BaseAlert>, 'variant'>,
    VariantProps<typeof alertVariants> {
  ref?: React.Ref<HTMLDivElement>
  showIcon?: boolean
}

function Alert({
  className,
  variant = 'default',
  showIcon = false,
  children,
  ref,
  ...props
}: AlertProps): React.JSX.Element {
  const isBaseVariant = baseVariants.includes(variant as BaseVariant)
  const IconComponent = variantIcons[variant ?? 'default']

  return (
    <BaseAlert
      ref={ref}
      variant={isBaseVariant ? (variant as BaseVariant) : undefined}
      className={cn(alertVariants({ variant, className }))}
      {...props}
    >
      {showIcon && IconComponent && <IconComponent className="h-4 w-4" />}
      {children}
    </BaseAlert>
  )
}

export interface AlertTitleProps extends React.ComponentProps<typeof BaseAlertTitle> {
  ref?: React.Ref<HTMLParagraphElement>
}

function AlertTitle({ className, ref, ...props }: AlertTitleProps): React.JSX.Element {
  return <BaseAlertTitle ref={ref} className={className} {...props} />
}

export interface AlertDescriptionProps extends React.ComponentProps<typeof BaseAlertDescription> {
  ref?: React.Ref<HTMLParagraphElement>
}

function AlertDescription({ className, ref, ...props }: AlertDescriptionProps): React.JSX.Element {
  return <BaseAlertDescription ref={ref} className={className} {...props} />
}

export { Alert, AlertTitle, AlertDescription, alertVariants }
