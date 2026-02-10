'use client'

import * as React from 'react'

import {
  DropdownMenu as BaseDropdownMenu,
  DropdownMenuCheckboxItem as BaseDropdownMenuCheckboxItem,
  DropdownMenuContent as BaseDropdownMenuContent,
  DropdownMenuGroup as BaseDropdownMenuGroup,
  DropdownMenuItem as BaseDropdownMenuItem,
  DropdownMenuLabel as BaseDropdownMenuLabel,
  DropdownMenuPortal as BaseDropdownMenuPortal,
  DropdownMenuRadioGroup as BaseDropdownMenuRadioGroup,
  DropdownMenuRadioItem as BaseDropdownMenuRadioItem,
  DropdownMenuSeparator as BaseDropdownMenuSeparator,
  DropdownMenuSub as BaseDropdownMenuSub,
  DropdownMenuSubContent as BaseDropdownMenuSubContent,
  DropdownMenuSubTrigger as BaseDropdownMenuSubTrigger,
  DropdownMenuTrigger as BaseDropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'

export type DropdownMenuProps = React.ComponentProps<typeof BaseDropdownMenu>
export type DropdownMenuTriggerProps = React.ComponentProps<typeof BaseDropdownMenuTrigger>
export type DropdownMenuGroupProps = React.ComponentProps<typeof BaseDropdownMenuGroup>
export type DropdownMenuPortalProps = React.ComponentProps<typeof BaseDropdownMenuPortal>
export type DropdownMenuSubProps = React.ComponentProps<typeof BaseDropdownMenuSub>
export type DropdownMenuRadioGroupProps = React.ComponentProps<typeof BaseDropdownMenuRadioGroup>

export interface DropdownMenuContentProps
  extends React.ComponentPropsWithoutRef<typeof BaseDropdownMenuContent> {
  ref?: React.Ref<HTMLDivElement>
}

export interface DropdownMenuItemProps
  extends React.ComponentPropsWithoutRef<typeof BaseDropdownMenuItem> {
  ref?: React.Ref<HTMLDivElement>
  inset?: boolean
}

export interface DropdownMenuCheckboxItemProps
  extends React.ComponentPropsWithoutRef<typeof BaseDropdownMenuCheckboxItem> {
  ref?: React.Ref<HTMLDivElement>
}

export interface DropdownMenuRadioItemProps
  extends React.ComponentPropsWithoutRef<typeof BaseDropdownMenuRadioItem> {
  ref?: React.Ref<HTMLDivElement>
}

export interface DropdownMenuLabelProps
  extends React.ComponentPropsWithoutRef<typeof BaseDropdownMenuLabel> {
  ref?: React.Ref<HTMLDivElement>
  inset?: boolean
}

export interface DropdownMenuSeparatorProps
  extends React.ComponentPropsWithoutRef<typeof BaseDropdownMenuSeparator> {
  ref?: React.Ref<HTMLDivElement>
}

export interface DropdownMenuSubTriggerProps
  extends React.ComponentPropsWithoutRef<typeof BaseDropdownMenuSubTrigger> {
  ref?: React.Ref<HTMLDivElement>
  inset?: boolean
}

export interface DropdownMenuSubContentProps
  extends React.ComponentPropsWithoutRef<typeof BaseDropdownMenuSubContent> {
  ref?: React.Ref<HTMLDivElement>
}

export interface DropdownMenuShortcutProps extends React.HTMLAttributes<HTMLSpanElement> {
  ref?: React.Ref<HTMLSpanElement>
}

const DropdownMenu = BaseDropdownMenu
const DropdownMenuTrigger = BaseDropdownMenuTrigger
const DropdownMenuGroup = BaseDropdownMenuGroup
const DropdownMenuPortal = BaseDropdownMenuPortal
const DropdownMenuSub = BaseDropdownMenuSub
const DropdownMenuRadioGroup = BaseDropdownMenuRadioGroup

function DropdownMenuContent({
  className,
  ref,
  sideOffset = 4,
  ...props
}: DropdownMenuContentProps): React.JSX.Element {
  return (
    <BaseDropdownMenuContent
      ref={ref}
      sideOffset={sideOffset}
      className={cn(className)}
      {...props}
    />
  )
}
DropdownMenuContent.displayName = 'DropdownMenuContent'

function DropdownMenuItem({
  className,
  ref,
  inset,
  ...props
}: DropdownMenuItemProps): React.JSX.Element {
  return (
    <BaseDropdownMenuItem
      ref={ref}
      className={cn(inset && 'pl-8', className)}
      {...props}
    />
  )
}
DropdownMenuItem.displayName = 'DropdownMenuItem'

function DropdownMenuCheckboxItem({
  className,
  ref,
  ...props
}: DropdownMenuCheckboxItemProps): React.JSX.Element {
  return <BaseDropdownMenuCheckboxItem ref={ref} className={cn(className)} {...props} />
}
DropdownMenuCheckboxItem.displayName = 'DropdownMenuCheckboxItem'

function DropdownMenuRadioItem({
  className,
  ref,
  ...props
}: DropdownMenuRadioItemProps): React.JSX.Element {
  return <BaseDropdownMenuRadioItem ref={ref} className={cn(className)} {...props} />
}
DropdownMenuRadioItem.displayName = 'DropdownMenuRadioItem'

function DropdownMenuLabel({
  className,
  ref,
  inset,
  ...props
}: DropdownMenuLabelProps): React.JSX.Element {
  return (
    <BaseDropdownMenuLabel
      ref={ref}
      className={cn(inset && 'pl-8', className)}
      {...props}
    />
  )
}
DropdownMenuLabel.displayName = 'DropdownMenuLabel'

function DropdownMenuSeparator({
  className,
  ref,
  ...props
}: DropdownMenuSeparatorProps): React.JSX.Element {
  return <BaseDropdownMenuSeparator ref={ref} className={cn(className)} {...props} />
}
DropdownMenuSeparator.displayName = 'DropdownMenuSeparator'

function DropdownMenuSubTrigger({
  className,
  ref,
  inset,
  ...props
}: DropdownMenuSubTriggerProps): React.JSX.Element {
  return (
    <BaseDropdownMenuSubTrigger
      ref={ref}
      className={cn(inset && 'pl-8', className)}
      {...props}
    />
  )
}
DropdownMenuSubTrigger.displayName = 'DropdownMenuSubTrigger'

function DropdownMenuSubContent({
  className,
  ref,
  ...props
}: DropdownMenuSubContentProps): React.JSX.Element {
  return <BaseDropdownMenuSubContent ref={ref} className={cn(className)} {...props} />
}
DropdownMenuSubContent.displayName = 'DropdownMenuSubContent'

function DropdownMenuShortcut({
  className,
  ref,
  ...props
}: DropdownMenuShortcutProps): React.JSX.Element {
  return (
    <span
      ref={ref}
      className={cn('ml-auto text-xs tracking-widest opacity-60', className)}
      {...props}
    />
  )
}
DropdownMenuShortcut.displayName = 'DropdownMenuShortcut'

export {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
}
