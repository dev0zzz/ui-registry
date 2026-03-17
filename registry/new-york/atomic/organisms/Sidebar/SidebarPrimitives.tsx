'use client'

import * as React from 'react'

import {
  Sidebar as BaseSidebar,
  SidebarContent as BaseSidebarContent,
  SidebarFooter as BaseSidebarFooter,
  SidebarGroup as BaseSidebarGroup,
  SidebarGroupAction as BaseSidebarGroupAction,
  SidebarGroupContent as BaseSidebarGroupContent,
  SidebarGroupLabel as BaseSidebarGroupLabel,
  SidebarHeader as BaseSidebarHeader,
  SidebarInput as BaseSidebarInput,
  SidebarInset as BaseSidebarInset,
  SidebarMenu as BaseSidebarMenu,
  SidebarMenuAction as BaseSidebarMenuAction,
  SidebarMenuBadge as BaseSidebarMenuBadge,
  SidebarMenuButton as BaseSidebarMenuButton,
  SidebarMenuItem as BaseSidebarMenuItem,
  SidebarMenuSkeleton as BaseSidebarMenuSkeleton,
  SidebarMenuSub as BaseSidebarMenuSub,
  SidebarMenuSubButton as BaseSidebarMenuSubButton,
  SidebarMenuSubItem as BaseSidebarMenuSubItem,
  SidebarProvider as BaseSidebarProvider,
  SidebarRail as BaseSidebarRail,
  SidebarSeparator as BaseSidebarSeparator,
  SidebarTrigger as BaseSidebarTrigger,
  useSidebar as baseUseSidebar
} from '@/components/ui/sidebar'
import { cn } from '@/lib/utils'

const useSidebar = baseUseSidebar

const SidebarProvider = BaseSidebarProvider
const Sidebar = BaseSidebar
const SidebarTrigger = BaseSidebarTrigger
const SidebarRail = BaseSidebarRail
const SidebarInput = BaseSidebarInput
const SidebarHeader = BaseSidebarHeader
const SidebarFooter = BaseSidebarFooter
const SidebarSeparator = BaseSidebarSeparator
const SidebarContent = BaseSidebarContent
const SidebarGroup = BaseSidebarGroup
const SidebarGroupLabel = BaseSidebarGroupLabel
const SidebarGroupAction = BaseSidebarGroupAction
const SidebarGroupContent = BaseSidebarGroupContent
const SidebarMenu = BaseSidebarMenu
const SidebarMenuItem = BaseSidebarMenuItem
const SidebarMenuButton = BaseSidebarMenuButton
const SidebarMenuAction = BaseSidebarMenuAction
const SidebarMenuBadge = BaseSidebarMenuBadge
const SidebarMenuSkeleton = BaseSidebarMenuSkeleton
const SidebarMenuSub = BaseSidebarMenuSub
const SidebarMenuSubItem = BaseSidebarMenuSubItem
const SidebarMenuSubButton = BaseSidebarMenuSubButton

export interface SidebarInsetProps extends React.ComponentProps<typeof BaseSidebarInset> {
  ref?: React.Ref<HTMLDivElement>
}

function SidebarInset({ className, ref, ...props }: SidebarInsetProps): React.ReactElement {
  return (
    <BaseSidebarInset
      ref={ref as React.Ref<HTMLDivElement>}
      className={cn('md:peer-data-[state=collapsed]:peer-data-[variant=inset]:ml-0', className)}
      {...props}
    />
  )
}
SidebarInset.displayName = 'SidebarInset'

export {
  useSidebar,
  SidebarProvider,
  Sidebar,
  SidebarTrigger,
  SidebarRail,
  SidebarInset,
  SidebarInput,
  SidebarHeader,
  SidebarFooter,
  SidebarSeparator,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton
}
