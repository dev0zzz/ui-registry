'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import {
  AlertDialog as BaseAlertDialog,
  AlertDialogPortal as BaseAlertDialogPortal,
  AlertDialogOverlay as BaseAlertDialogOverlay,
  AlertDialogTrigger as BaseAlertDialogTrigger,
  AlertDialogContent as BaseAlertDialogContent,
  AlertDialogHeader as BaseAlertDialogHeader,
  AlertDialogFooter as BaseAlertDialogFooter,
  AlertDialogTitle as BaseAlertDialogTitle,
  AlertDialogDescription as BaseAlertDialogDescription,
  AlertDialogAction as BaseAlertDialogAction,
  AlertDialogCancel as BaseAlertDialogCancel,
} from '@/components/ui/alert-dialog'
import { cn } from '@/lib/utils'
import { buttonVariants } from '@/components/ui/button'

const alertDialogActionVariants = cva('', {
  variants: {
    variant: {
      default: '',
      destructive: buttonVariants({ variant: 'destructive' }),
    },
  },
  defaultVariants: {
    variant: 'default',
  },
})

const AlertDialog = BaseAlertDialog
const AlertDialogPortal = BaseAlertDialogPortal
const AlertDialogTrigger = BaseAlertDialogTrigger

export interface AlertDialogOverlayProps
  extends React.ComponentProps<typeof BaseAlertDialogOverlay> {
  ref?: React.Ref<HTMLDivElement>
}

function AlertDialogOverlay({ className, ref, ...props }: AlertDialogOverlayProps): React.JSX.Element {
  return <BaseAlertDialogOverlay ref={ref} className={className} {...props} />
}

export interface AlertDialogContentProps
  extends React.ComponentProps<typeof BaseAlertDialogContent> {
  ref?: React.Ref<HTMLDivElement>
}

function AlertDialogContent({ className, ref, ...props }: AlertDialogContentProps): React.JSX.Element {
  return <BaseAlertDialogContent ref={ref} className={className} {...props} />
}

export interface AlertDialogHeaderProps extends React.HTMLAttributes<HTMLDivElement> {}

function AlertDialogHeader({ className, ...props }: AlertDialogHeaderProps): React.JSX.Element {
  return <BaseAlertDialogHeader className={className} {...props} />
}

export interface AlertDialogFooterProps extends React.HTMLAttributes<HTMLDivElement> {}

function AlertDialogFooter({ className, ...props }: AlertDialogFooterProps): React.JSX.Element {
  return <BaseAlertDialogFooter className={className} {...props} />
}

export interface AlertDialogTitleProps
  extends React.ComponentProps<typeof BaseAlertDialogTitle> {
  ref?: React.Ref<HTMLHeadingElement>
}

function AlertDialogTitle({ className, ref, ...props }: AlertDialogTitleProps): React.JSX.Element {
  return <BaseAlertDialogTitle ref={ref} className={className} {...props} />
}

export interface AlertDialogDescriptionProps
  extends React.ComponentProps<typeof BaseAlertDialogDescription> {
  ref?: React.Ref<HTMLParagraphElement>
}

function AlertDialogDescription({ className, ref, ...props }: AlertDialogDescriptionProps): React.JSX.Element {
  return <BaseAlertDialogDescription ref={ref} className={className} {...props} />
}

export interface AlertDialogActionProps
  extends React.ComponentProps<typeof BaseAlertDialogAction>,
    VariantProps<typeof alertDialogActionVariants> {
  ref?: React.Ref<HTMLButtonElement>
}

function AlertDialogAction({ className, variant, ref, ...props }: AlertDialogActionProps): React.JSX.Element {
  return (
    <BaseAlertDialogAction
      ref={ref}
      className={cn(alertDialogActionVariants({ variant }), className)}
      {...props}
    />
  )
}

export interface AlertDialogCancelProps
  extends React.ComponentProps<typeof BaseAlertDialogCancel> {
  ref?: React.Ref<HTMLButtonElement>
}

function AlertDialogCancel({ className, ref, ...props }: AlertDialogCancelProps): React.JSX.Element {
  return <BaseAlertDialogCancel ref={ref} className={className} {...props} />
}

export {
  AlertDialog,
  AlertDialogPortal,
  AlertDialogOverlay,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
  alertDialogActionVariants,
}
