'use client'

import * as React from 'react'
import {
  ContextMenu as BaseContextMenu,
  ContextMenuCheckboxItem as BaseContextMenuCheckboxItem,
  ContextMenuContent as BaseContextMenuContent,
  ContextMenuGroup as BaseContextMenuGroup,
  ContextMenuItem as BaseContextMenuItem,
  ContextMenuLabel as BaseContextMenuLabel,
  ContextMenuPortal as BaseContextMenuPortal,
  ContextMenuRadioGroup as BaseContextMenuRadioGroup,
  ContextMenuRadioItem as BaseContextMenuRadioItem,
  ContextMenuSeparator as BaseContextMenuSeparator,
  ContextMenuShortcut as BaseContextMenuShortcut,
  ContextMenuSub as BaseContextMenuSub,
  ContextMenuSubContent as BaseContextMenuSubContent,
  ContextMenuSubTrigger as BaseContextMenuSubTrigger,
  ContextMenuTrigger as BaseContextMenuTrigger,
} from '@/components/ui/context-menu'

export interface ContextMenuContentProps extends React.ComponentProps<typeof BaseContextMenuContent> {
  ref?: React.Ref<HTMLDivElement>
}

export interface ContextMenuItemProps extends React.ComponentProps<typeof BaseContextMenuItem> {
  ref?: React.Ref<HTMLDivElement>
}

export interface ContextMenuCheckboxItemProps extends React.ComponentProps<typeof BaseContextMenuCheckboxItem> {
  ref?: React.Ref<HTMLDivElement>
}

export interface ContextMenuRadioItemProps extends React.ComponentProps<typeof BaseContextMenuRadioItem> {
  ref?: React.Ref<HTMLDivElement>
}

export interface ContextMenuLabelProps extends React.ComponentProps<typeof BaseContextMenuLabel> {
  ref?: React.Ref<HTMLDivElement>
}

export interface ContextMenuSeparatorProps extends React.ComponentProps<typeof BaseContextMenuSeparator> {
  ref?: React.Ref<HTMLDivElement>
}

export interface ContextMenuSubTriggerProps extends React.ComponentProps<typeof BaseContextMenuSubTrigger> {
  ref?: React.Ref<HTMLDivElement>
}

export interface ContextMenuSubContentProps extends React.ComponentProps<typeof BaseContextMenuSubContent> {
  ref?: React.Ref<HTMLDivElement>
}

const ContextMenu = BaseContextMenu
const ContextMenuTrigger = BaseContextMenuTrigger
const ContextMenuGroup = BaseContextMenuGroup
const ContextMenuPortal = BaseContextMenuPortal
const ContextMenuSub = BaseContextMenuSub
const ContextMenuRadioGroup = BaseContextMenuRadioGroup

function ContextMenuContent({ ref, ...props }: ContextMenuContentProps): React.JSX.Element {
  return <BaseContextMenuContent ref={ref} {...props} />
}

function ContextMenuItem({ ref, ...props }: ContextMenuItemProps): React.JSX.Element {
  return <BaseContextMenuItem ref={ref} {...props} />
}

function ContextMenuCheckboxItem({ ref, ...props }: ContextMenuCheckboxItemProps): React.JSX.Element {
  return <BaseContextMenuCheckboxItem ref={ref} {...props} />
}

function ContextMenuRadioItem({ ref, ...props }: ContextMenuRadioItemProps): React.JSX.Element {
  return <BaseContextMenuRadioItem ref={ref} {...props} />
}

function ContextMenuLabel({ ref, ...props }: ContextMenuLabelProps): React.JSX.Element {
  return <BaseContextMenuLabel ref={ref} {...props} />
}

function ContextMenuSeparator({ ref, ...props }: ContextMenuSeparatorProps): React.JSX.Element {
  return <BaseContextMenuSeparator ref={ref} {...props} />
}

function ContextMenuShortcut(props: React.ComponentProps<typeof BaseContextMenuShortcut>): React.JSX.Element {
  return <BaseContextMenuShortcut {...props} />
}

function ContextMenuSubTrigger({ ref, ...props }: ContextMenuSubTriggerProps): React.JSX.Element {
  return <BaseContextMenuSubTrigger ref={ref} {...props} />
}

function ContextMenuSubContent({ ref, ...props }: ContextMenuSubContentProps): React.JSX.Element {
  return <BaseContextMenuSubContent ref={ref} {...props} />
}

export {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuRadioItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuGroup,
  ContextMenuPortal,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuRadioGroup,
}
