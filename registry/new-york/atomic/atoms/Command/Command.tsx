'use client'

import * as React from 'react'
import {
  Command as BaseCommand,
  CommandDialog as BaseCommandDialog,
  CommandInput as BaseCommandInput,
  CommandList as BaseCommandList,
  CommandEmpty as BaseCommandEmpty,
  CommandGroup as BaseCommandGroup,
  CommandItem as BaseCommandItem,
  CommandShortcut as BaseCommandShortcut,
  CommandSeparator as BaseCommandSeparator,
} from '@/components/ui/command'
import { cn } from '@/lib/utils'

export interface CommandProps extends React.ComponentProps<typeof BaseCommand> {
  ref?: React.Ref<HTMLDivElement>
}

export interface CommandInputProps extends React.ComponentProps<typeof BaseCommandInput> {
  ref?: React.Ref<HTMLInputElement>
}

export interface CommandListProps extends React.ComponentProps<typeof BaseCommandList> {
  ref?: React.Ref<HTMLDivElement>
}

export interface CommandEmptyProps extends React.ComponentProps<typeof BaseCommandEmpty> {
  ref?: React.Ref<HTMLDivElement>
}

export interface CommandGroupProps extends React.ComponentProps<typeof BaseCommandGroup> {
  ref?: React.Ref<HTMLDivElement>
}

export interface CommandItemProps extends React.ComponentProps<typeof BaseCommandItem> {
  ref?: React.Ref<HTMLDivElement>
}

export interface CommandSeparatorProps extends React.ComponentProps<typeof BaseCommandSeparator> {
  ref?: React.Ref<HTMLDivElement>
}

function Command({ className, ref, ...props }: CommandProps): React.JSX.Element {
  return <BaseCommand ref={ref} className={cn(className)} {...props} />
}

const CommandDialog = BaseCommandDialog

function CommandInput({ className, ref, ...props }: CommandInputProps) {
  return <BaseCommandInput ref={ref} className={cn(className)} {...props} />
}

function CommandList({ className, ref, ...props }: CommandListProps) {
  return <BaseCommandList ref={ref} className={cn(className)} {...props} />
}

function CommandEmpty({ className, ref, ...props }: CommandEmptyProps) {
  return <BaseCommandEmpty ref={ref} className={cn(className)} {...props} />
}

function CommandGroup({ className, ref, ...props }: CommandGroupProps) {
  return <BaseCommandGroup ref={ref} className={cn(className)} {...props} />
}

function CommandItem({ className, ref, ...props }: CommandItemProps) {
  return <BaseCommandItem ref={ref} className={cn(className)} {...props} />
}

function CommandShortcut({ className, ...props }: React.ComponentProps<typeof BaseCommandShortcut>) {
  return <BaseCommandShortcut className={cn(className)} {...props} />
}

function CommandSeparator({ className, ref, ...props }: CommandSeparatorProps): React.JSX.Element {
  return <BaseCommandSeparator ref={ref} className={cn(className)} {...props} />
}

export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
}
