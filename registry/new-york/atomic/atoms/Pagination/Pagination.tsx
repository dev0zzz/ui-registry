'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react'

import { buttonVariants } from '@/components/ui/button'
import {
  Pagination as BasePagination,
  PaginationContent as BasePaginationContent,
  PaginationItem as BasePaginationItem,
} from '@/components/ui/pagination'
import { cn } from '@/lib/utils'

type PaginationSize = 'sm' | 'default' | 'lg'
const PaginationSizeContext = React.createContext<PaginationSize>('default')

const paginationVariants = cva('', {
  variants: {
    size: {
      sm: '',
      default: '',
      lg: '',
    },
  },
  defaultVariants: {
    size: 'default',
  },
})

const sizeToButtonSize = {
  sm: 'sm',
  default: 'default',
  lg: 'lg',
} as const

const sizeToIconSize = {
  sm: 'h-8 w-8 text-xs',
  default: 'h-9 w-9',
  lg: 'h-11 w-11 text-base',
} as const

const sizeToEllipsisSize = {
  sm: 'h-8 w-8',
  default: 'h-9 w-9',
  lg: 'h-11 w-11',
} as const

interface PaginationProps
  extends React.ComponentProps<typeof BasePagination>,
    VariantProps<typeof paginationVariants> {}

interface PaginationContentProps extends React.ComponentProps<typeof BasePaginationContent> {
  ref?: React.Ref<HTMLUListElement>
}

interface PaginationItemProps extends React.ComponentProps<typeof BasePaginationItem> {
  ref?: React.Ref<HTMLLIElement>
}

interface PaginationLinkProps extends Omit<React.ComponentProps<'a'>, 'ref'> {
  isActive?: boolean
  ref?: React.Ref<HTMLAnchorElement>
}

interface PaginationPreviousProps extends Omit<React.ComponentProps<'a'>, 'ref'> {
  ref?: React.Ref<HTMLAnchorElement>
  iconOnly?: boolean
}

interface PaginationNextProps extends Omit<React.ComponentProps<'a'>, 'ref'> {
  ref?: React.Ref<HTMLAnchorElement>
  iconOnly?: boolean
}

interface PaginationEllipsisProps extends Omit<React.ComponentProps<'span'>, 'ref'> {
  ref?: React.Ref<HTMLSpanElement>
}

function Pagination({ className, size = 'default', children, ...props }: PaginationProps): React.ReactElement {
  return (
    <PaginationSizeContext.Provider value={size ?? 'default'}>
      <BasePagination className={cn(paginationVariants({ size }), className)} {...props}>
        {children}
      </BasePagination>
    </PaginationSizeContext.Provider>
  )
}

function PaginationContent({ className, ref, ...props }: PaginationContentProps): React.ReactElement {
  return <BasePaginationContent ref={ref} className={cn(className)} {...props} />
}

function PaginationItem({ className, ref, ...props }: PaginationItemProps): React.ReactElement {
  return <BasePaginationItem ref={ref} className={cn(className)} {...props} />
}

function PaginationLink({ className, isActive, ref, ...props }: PaginationLinkProps): React.ReactElement {
  const size = React.useContext(PaginationSizeContext)
  return (
    <a
      ref={ref}
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        buttonVariants({
          variant: isActive ? 'outline' : 'ghost',
          size: 'icon',
        }),
        sizeToIconSize[size],
        className
      )}
      {...props}
    />
  )
}

function PaginationPrevious({
  className,
  ref,
  children,
  iconOnly,
  ...props
}: PaginationPreviousProps): React.ReactElement {
  const size = React.useContext(PaginationSizeContext)
  return (
    <a
      ref={ref}
      aria-label="Go to previous page"
      className={cn(
        buttonVariants({
          variant: 'ghost',
          size: iconOnly ? 'icon' : sizeToButtonSize[size],
        }),
        iconOnly ? sizeToIconSize[size] : 'gap-1 pl-3',
        className
      )}
      {...props}
    >
      <ChevronLeft size={16} />
      {!iconOnly && <span>{children ?? 'Previous'}</span>}
    </a>
  )
}

function PaginationNext({ className, ref, children, iconOnly, ...props }: PaginationNextProps): React.ReactElement {
  const size = React.useContext(PaginationSizeContext)
  return (
    <a
      ref={ref}
      aria-label="Go to next page"
      className={cn(
        buttonVariants({
          variant: 'ghost',
          size: iconOnly ? 'icon' : sizeToButtonSize[size],
        }),
        iconOnly ? sizeToIconSize[size] : 'gap-1 pr-3',
        className
      )}
      {...props}
    >
      {!iconOnly && <span>{children ?? 'Next'}</span>}
      <ChevronRight size={16} />
    </a>
  )
}

function PaginationEllipsis({ className, ref, ...props }: PaginationEllipsisProps): React.ReactElement {
  const size = React.useContext(PaginationSizeContext)
  return (
    <span
      ref={ref}
      aria-hidden
      className={cn('flex items-center justify-center', sizeToEllipsisSize[size], className)}
      {...props}
    >
      <MoreHorizontal size={16} />
      <span className="sr-only">More pages</span>
    </span>
  )
}

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  paginationVariants,
  type PaginationContentProps,
  type PaginationEllipsisProps,
  type PaginationItemProps,
  type PaginationLinkProps,
  type PaginationNextProps,
  type PaginationPreviousProps,
  type PaginationProps,
}
