'use client'

import * as React from 'react'

import { cva, type VariantProps } from 'class-variance-authority'

import {
  Drawer as BaseDrawer,
  DrawerClose as BaseDrawerClose,
  DrawerContent as BaseDrawerContent,
  DrawerDescription as BaseDrawerDescription,
  DrawerFooter as BaseDrawerFooter,
  DrawerHeader as BaseDrawerHeader,
  DrawerOverlay as BaseDrawerOverlay,
  DrawerPortal as BaseDrawerPortal,
  DrawerTitle as BaseDrawerTitle,
  DrawerTrigger as BaseDrawerTrigger,
} from '@/components/ui/drawer'
import { cn } from '@/lib/utils'

const drawerContentVariants = cva('', {
  variants: {
    size: {
      sm: 'max-h-[40vh]',
      default: 'max-h-[60vh]',
      lg: 'max-h-[80vh]',
      full: 'max-h-screen',
    },
  },
  defaultVariants: {
    size: 'default',
  },
})

export interface DrawerContentProps
  extends React.ComponentProps<typeof BaseDrawerContent>,
    VariantProps<typeof drawerContentVariants> {
  ref?: React.Ref<HTMLDivElement>
}

export interface DrawerOverlayProps extends React.ComponentProps<typeof BaseDrawerOverlay> {
  ref?: React.Ref<HTMLDivElement>
}

export interface DrawerTitleProps extends React.ComponentProps<typeof BaseDrawerTitle> {
  ref?: React.Ref<HTMLHeadingElement>
}

export interface DrawerDescriptionProps extends React.ComponentProps<typeof BaseDrawerDescription> {
  ref?: React.Ref<HTMLParagraphElement>
}

const Drawer = BaseDrawer
const DrawerPortal = BaseDrawerPortal
const DrawerTrigger = BaseDrawerTrigger
const DrawerClose = BaseDrawerClose

function DrawerOverlay({ className, ref, ...props }: DrawerOverlayProps): React.JSX.Element {
  return <BaseDrawerOverlay ref={ref} className={cn(className)} {...props} />
}

function DrawerContent({ className, size, ref, ...props }: DrawerContentProps): React.JSX.Element {
  return (
    <BaseDrawerContent
      ref={ref}
      className={cn(drawerContentVariants({ size }), className)}
      {...props}
    />
  )
}

function DrawerHeader({
  className,
  ...props
}: React.ComponentProps<typeof BaseDrawerHeader>): React.JSX.Element {
  return <BaseDrawerHeader className={cn(className)} {...props} />
}

function DrawerFooter({
  className,
  ...props
}: React.ComponentProps<typeof BaseDrawerFooter>): React.JSX.Element {
  return <BaseDrawerFooter className={cn(className)} {...props} />
}

function DrawerTitle({ className, ref, ...props }: DrawerTitleProps): React.JSX.Element {
  return <BaseDrawerTitle ref={ref} className={cn(className)} {...props} />
}

function DrawerDescription({ className, ref, ...props }: DrawerDescriptionProps): React.JSX.Element {
  return <BaseDrawerDescription ref={ref} className={cn(className)} {...props} />
}

export {
  Drawer,
  DrawerClose,
  DrawerContent,
  drawerContentVariants,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  DrawerPortal,
  DrawerTitle,
  DrawerTrigger,
}
