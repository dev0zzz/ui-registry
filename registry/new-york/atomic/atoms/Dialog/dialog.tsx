'use client'

import * as React from 'react'

import {
  Dialog as BaseDialog,
  DialogClose as BaseDialogClose,
  DialogContent as BaseDialogContent,
  DialogDescription as BaseDialogDescription,
  DialogOverlay as BaseDialogOverlay,
  DialogPortal as BaseDialogPortal,
  DialogTitle as BaseDialogTitle,
  DialogTrigger as BaseDialogTrigger,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

export type DialogProps = React.ComponentProps<typeof BaseDialog>
export type DialogTriggerProps = React.ComponentProps<typeof BaseDialogTrigger>
export type DialogPortalProps = React.ComponentProps<typeof BaseDialogPortal>
export type DialogCloseProps = React.ComponentProps<typeof BaseDialogClose>

export interface DialogOverlayProps
  extends React.ComponentPropsWithoutRef<typeof BaseDialogOverlay> {
  ref?: React.Ref<HTMLDivElement>
}

export interface DialogContentProps
  extends React.ComponentPropsWithoutRef<typeof BaseDialogContent> {
  ref?: React.Ref<HTMLDivElement>
}

export interface DialogHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  ref?: React.Ref<HTMLDivElement>
}

export interface DialogFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  ref?: React.Ref<HTMLDivElement>
}

export interface DialogTitleProps
  extends React.ComponentPropsWithoutRef<typeof BaseDialogTitle> {
  ref?: React.Ref<HTMLHeadingElement>
}

export interface DialogDescriptionProps
  extends React.ComponentPropsWithoutRef<typeof BaseDialogDescription> {
  ref?: React.Ref<HTMLParagraphElement>
}

const Dialog = BaseDialog
const DialogTrigger = BaseDialogTrigger
const DialogPortal = BaseDialogPortal
const DialogClose = BaseDialogClose

function DialogOverlay({ className, ref, ...props }: DialogOverlayProps): React.JSX.Element {
  return <BaseDialogOverlay ref={ref} className={cn(className)} {...props} />
}
DialogOverlay.displayName = 'DialogOverlay'

function DialogContent({ className, children, ref, ...props }: DialogContentProps): React.JSX.Element {
  return (
    <BaseDialogContent ref={ref} className={cn(className)} {...props}>
      {children}
    </BaseDialogContent>
  )
}
DialogContent.displayName = 'DialogContent'

function DialogHeader({ className, ref, ...props }: DialogHeaderProps): React.JSX.Element {
  return (
    <div
      ref={ref}
      className={cn('flex flex-col space-y-2 text-center sm:text-left', className)}
      {...props}
    />
  )
}
DialogHeader.displayName = 'DialogHeader'

function DialogFooter({ className, ref, ...props }: DialogFooterProps): React.JSX.Element {
  return (
    <div
      ref={ref}
      className={cn('flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2', className)}
      {...props}
    />
  )
}
DialogFooter.displayName = 'DialogFooter'

function DialogTitle({ className, ref, ...props }: DialogTitleProps): React.JSX.Element {
  return <BaseDialogTitle ref={ref} className={cn(className)} {...props} />
}
DialogTitle.displayName = 'DialogTitle'

function DialogDescription({ className, ref, ...props }: DialogDescriptionProps): React.JSX.Element {
  return <BaseDialogDescription ref={ref} className={cn(className)} {...props} />
}
DialogDescription.displayName = 'DialogDescription'

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
