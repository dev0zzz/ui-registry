'use client'

import * as React from 'react'

import {
  Menubar as BaseMenubar,
  MenubarCheckboxItem as BaseMenubarCheckboxItem,
  MenubarContent as BaseMenubarContent,
  MenubarGroup as BaseMenubarGroup,
  MenubarItem as BaseMenubarItem,
  MenubarLabel as BaseMenubarLabel,
  MenubarMenu as BaseMenubarMenu,
  MenubarPortal as BaseMenubarPortal,
  MenubarRadioGroup as BaseMenubarRadioGroup,
  MenubarRadioItem as BaseMenubarRadioItem,
  MenubarSeparator as BaseMenubarSeparator,
  MenubarShortcut as BaseMenubarShortcut,
  MenubarSub as BaseMenubarSub,
  MenubarSubContent as BaseMenubarSubContent,
  MenubarSubTrigger as BaseMenubarSubTrigger,
  MenubarTrigger as BaseMenubarTrigger,
} from '@/components/ui/menubar'
import { cn } from '@/lib/utils'

interface MenubarProps extends React.ComponentProps<typeof BaseMenubar> {
  ref?: React.Ref<HTMLDivElement>
}

interface MenubarMenuProps extends React.ComponentProps<typeof BaseMenubarMenu> {}

interface MenubarTriggerProps extends React.ComponentProps<typeof BaseMenubarTrigger> {
  ref?: React.Ref<HTMLButtonElement>
}

interface MenubarContentProps extends React.ComponentProps<typeof BaseMenubarContent> {
  ref?: React.Ref<HTMLDivElement>
}

interface MenubarItemProps extends React.ComponentProps<typeof BaseMenubarItem> {
  ref?: React.Ref<HTMLDivElement>
}

interface MenubarSeparatorProps extends React.ComponentProps<typeof BaseMenubarSeparator> {
  ref?: React.Ref<HTMLDivElement>
}

interface MenubarLabelProps extends React.ComponentProps<typeof BaseMenubarLabel> {
  ref?: React.Ref<HTMLDivElement>
}

interface MenubarCheckboxItemProps extends React.ComponentProps<typeof BaseMenubarCheckboxItem> {
  ref?: React.Ref<HTMLDivElement>
}

interface MenubarRadioGroupProps extends React.ComponentProps<typeof BaseMenubarRadioGroup> {}

interface MenubarRadioItemProps extends React.ComponentProps<typeof BaseMenubarRadioItem> {
  ref?: React.Ref<HTMLDivElement>
}

interface MenubarSubTriggerProps extends React.ComponentProps<typeof BaseMenubarSubTrigger> {
  ref?: React.Ref<HTMLDivElement>
}

interface MenubarSubContentProps extends React.ComponentProps<typeof BaseMenubarSubContent> {
  ref?: React.Ref<HTMLDivElement>
}

interface MenubarShortcutProps extends React.HTMLAttributes<HTMLSpanElement> {}

function Menubar({ className, ref, ...props }: MenubarProps): React.ReactElement {
  return <BaseMenubar ref={ref} className={cn(className)} {...props} />
}

function MenubarMenu(props: MenubarMenuProps): React.ReactElement {
  return <BaseMenubarMenu {...props} />
}

function MenubarTrigger({ className, ref, ...props }: MenubarTriggerProps): React.ReactElement {
  return <BaseMenubarTrigger ref={ref} className={cn(className)} {...props} />
}

function MenubarContent({ className, ref, ...props }: MenubarContentProps): React.ReactElement {
  return <BaseMenubarContent ref={ref} className={cn(className)} {...props} />
}

function MenubarItem({ className, ref, ...props }: MenubarItemProps): React.ReactElement {
  return <BaseMenubarItem ref={ref} className={cn(className)} {...props} />
}

function MenubarSeparator({ className, ref, ...props }: MenubarSeparatorProps): React.ReactElement {
  return <BaseMenubarSeparator ref={ref} className={cn(className)} {...props} />
}

function MenubarLabel({ className, ref, ...props }: MenubarLabelProps): React.ReactElement {
  return <BaseMenubarLabel ref={ref} className={cn(className)} {...props} />
}

function MenubarCheckboxItem({ className, ref, ...props }: MenubarCheckboxItemProps): React.ReactElement {
  return <BaseMenubarCheckboxItem ref={ref} className={cn(className)} {...props} />
}

function MenubarRadioGroup(props: MenubarRadioGroupProps): React.ReactElement {
  return <BaseMenubarRadioGroup {...props} />
}

function MenubarRadioItem({ className, ref, ...props }: MenubarRadioItemProps): React.ReactElement {
  return <BaseMenubarRadioItem ref={ref} className={cn(className)} {...props} />
}

function MenubarPortal(props: React.ComponentProps<typeof BaseMenubarPortal>): React.ReactElement {
  return <BaseMenubarPortal {...props} />
}

function MenubarSub(props: React.ComponentProps<typeof BaseMenubarSub>): React.ReactElement {
  return <BaseMenubarSub {...props} />
}

function MenubarSubTrigger({ className, ref, ...props }: MenubarSubTriggerProps): React.ReactElement {
  return <BaseMenubarSubTrigger ref={ref} className={cn(className)} {...props} />
}

function MenubarSubContent({ className, ref, ...props }: MenubarSubContentProps): React.ReactElement {
  return <BaseMenubarSubContent ref={ref} className={cn(className)} {...props} />
}

function MenubarGroup(props: React.ComponentProps<typeof BaseMenubarGroup>): React.ReactElement {
  return <BaseMenubarGroup {...props} />
}

function MenubarShortcut({ className, ...props }: MenubarShortcutProps): React.ReactElement {
  return <BaseMenubarShortcut className={cn(className)} {...props} />
}

export {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarPortal,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
  type MenubarCheckboxItemProps,
  type MenubarContentProps,
  type MenubarItemProps,
  type MenubarLabelProps,
  type MenubarMenuProps,
  type MenubarProps,
  type MenubarRadioGroupProps,
  type MenubarRadioItemProps,
  type MenubarSeparatorProps,
  type MenubarShortcutProps,
  type MenubarSubContentProps,
  type MenubarSubTriggerProps,
  type MenubarTriggerProps,
}
