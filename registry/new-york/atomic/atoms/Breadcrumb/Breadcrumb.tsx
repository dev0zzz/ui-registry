'use client'

import * as React from 'react'
import {
  Breadcrumb as BaseBreadcrumb,
  BreadcrumbList as BaseBreadcrumbList,
  BreadcrumbItem as BaseBreadcrumbItem,
  BreadcrumbLink as BaseBreadcrumbLink,
  BreadcrumbPage as BaseBreadcrumbPage,
  BreadcrumbSeparator as BaseBreadcrumbSeparator,
  BreadcrumbEllipsis as BaseBreadcrumbEllipsis,
} from '@/components/ui/breadcrumb'

export interface BreadcrumbProps extends React.ComponentProps<typeof BaseBreadcrumb> {
  ref?: React.Ref<HTMLElement>
}

function Breadcrumb({ className, ref, ...props }: BreadcrumbProps): React.JSX.Element {
  return <BaseBreadcrumb ref={ref} className={className} {...props} />
}

export interface BreadcrumbListProps extends React.ComponentProps<typeof BaseBreadcrumbList> {
  ref?: React.Ref<HTMLOListElement>
}

function BreadcrumbList({ className, ref, ...props }: BreadcrumbListProps): React.JSX.Element {
  return <BaseBreadcrumbList ref={ref} className={className} {...props} />
}

export interface BreadcrumbItemProps extends React.ComponentProps<typeof BaseBreadcrumbItem> {
  ref?: React.Ref<HTMLLIElement>
}

function BreadcrumbItem({ className, ref, ...props }: BreadcrumbItemProps): React.JSX.Element {
  return <BaseBreadcrumbItem ref={ref} className={className} {...props} />
}

export interface BreadcrumbLinkProps extends React.ComponentProps<typeof BaseBreadcrumbLink> {
  ref?: React.Ref<HTMLAnchorElement>
}

function BreadcrumbLink({ className, ref, ...props }: BreadcrumbLinkProps): React.JSX.Element {
  return <BaseBreadcrumbLink ref={ref} className={className} {...props} />
}

export interface BreadcrumbPageProps extends React.ComponentProps<typeof BaseBreadcrumbPage> {
  ref?: React.Ref<HTMLSpanElement>
}

function BreadcrumbPage({ className, ref, ...props }: BreadcrumbPageProps): React.JSX.Element {
  return <BaseBreadcrumbPage ref={ref} className={className} {...props} />
}

export interface BreadcrumbSeparatorProps extends React.ComponentProps<'li'> {}

function BreadcrumbSeparator({ className, ...props }: BreadcrumbSeparatorProps): React.JSX.Element {
  return <BaseBreadcrumbSeparator className={className} {...props} />
}

export interface BreadcrumbEllipsisProps extends React.ComponentProps<'span'> {}

function BreadcrumbEllipsis({ className, ...props }: BreadcrumbEllipsisProps): React.JSX.Element {
  return <BaseBreadcrumbEllipsis className={className} {...props} />
}

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
}
