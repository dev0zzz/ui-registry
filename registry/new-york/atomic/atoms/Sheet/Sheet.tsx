'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'

import {
  Sheet as BaseSheet,
  SheetPortal as BaseSheetPortal,
  SheetOverlay as BaseSheetOverlay,
  SheetTrigger as BaseSheetTrigger,
  SheetClose as BaseSheetClose,
  SheetContent as BaseSheetContent,
  SheetHeader as BaseSheetHeader,
  SheetFooter as BaseSheetFooter,
  SheetTitle as BaseSheetTitle,
  SheetDescription as BaseSheetDescription,
} from '@/components/ui/sheet'
import { cn } from '@/lib/utils'

const sheetSizeVariants = cva('', {
  variants: {
    size: {
      sm: '',
      default: '',
      lg: '',
      xl: '',
      full: '',
    },
    side: {
      top: '',
      bottom: '',
      left: '',
      right: '',
    },
  },
  compoundVariants: [
    { side: 'right', size: 'sm', className: 'sm:max-w-sm' },
    { side: 'right', size: 'default', className: 'sm:max-w-md' },
    { side: 'right', size: 'lg', className: 'sm:max-w-lg' },
    { side: 'right', size: 'xl', className: 'sm:max-w-xl' },
    { side: 'right', size: 'full', className: 'w-full sm:max-w-full' },
    { side: 'left', size: 'sm', className: 'sm:max-w-sm' },
    { side: 'left', size: 'default', className: 'sm:max-w-md' },
    { side: 'left', size: 'lg', className: 'sm:max-w-lg' },
    { side: 'left', size: 'xl', className: 'sm:max-w-xl' },
    { side: 'left', size: 'full', className: 'w-full sm:max-w-full' },
    { side: 'top', size: 'sm', className: 'max-h-[30vh]' },
    { side: 'top', size: 'default', className: 'max-h-[50vh]' },
    { side: 'top', size: 'lg', className: 'max-h-[70vh]' },
    { side: 'top', size: 'xl', className: 'max-h-[85vh]' },
    { side: 'top', size: 'full', className: 'h-full max-h-full' },
    { side: 'bottom', size: 'sm', className: 'max-h-[30vh]' },
    { side: 'bottom', size: 'default', className: 'max-h-[50vh]' },
    { side: 'bottom', size: 'lg', className: 'max-h-[70vh]' },
    { side: 'bottom', size: 'xl', className: 'max-h-[85vh]' },
    { side: 'bottom', size: 'full', className: 'h-full max-h-full' },
  ],
  defaultVariants: {
    size: 'default',
    side: 'right',
  },
})

const Sheet = BaseSheet
const SheetPortal = BaseSheetPortal
const SheetTrigger = BaseSheetTrigger
const SheetClose = BaseSheetClose
const SheetOverlay = BaseSheetOverlay
const SheetHeader = BaseSheetHeader
const SheetFooter = BaseSheetFooter
const SheetTitle = BaseSheetTitle
const SheetDescription = BaseSheetDescription

export interface SheetContentProps
  extends Omit<React.ComponentProps<typeof BaseSheetContent>, 'side'>,
    VariantProps<typeof sheetSizeVariants> {
  ref?: React.Ref<HTMLDivElement>
}

function SheetContent({
  className,
  side = 'right',
  size = 'default',
  ref,
  ...props
}: SheetContentProps): React.ReactElement {
  return (
    <BaseSheetContent
      ref={ref}
      side={side}
      className={cn(sheetSizeVariants({ side, size }), className)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetPortal,
  SheetOverlay,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
  sheetSizeVariants,
}
