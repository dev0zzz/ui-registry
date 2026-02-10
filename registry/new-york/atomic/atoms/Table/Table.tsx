'use client'

import * as React from 'react'

import { cva, type VariantProps } from 'class-variance-authority'

import {
  Table as BaseTable,
  TableBody as BaseTableBody,
  TableCaption as BaseTableCaption,
  TableCell as BaseTableCell,
  TableFooter as BaseTableFooter,
  TableHead as BaseTableHead,
  TableHeader as BaseTableHeader,
  TableRow as BaseTableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'

const tableVariants = cva('', {
  variants: {
    variant: {
      default: '',
      striped: '[&_tbody_tr:nth-child(even)]:bg-muted/50',
      bordered: '[&_th]:border [&_td]:border',
    },
    size: {
      sm: '[&_th]:px-2 [&_th]:py-1 [&_td]:px-2 [&_td]:py-1 text-xs',
      default: '',
      lg: '[&_th]:px-4 [&_th]:py-3 [&_td]:px-4 [&_td]:py-3 text-base',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'default',
  },
})

const tableCellVariants = cva('', {
  variants: {
    cellColor: {
      default: '',
      success: 'bg-success-light',
      warning: 'bg-warning-light',
      secondary: 'bg-violet-light',
      primary: 'bg-primary-light',
    },
    highlighted: {
      true: 'bg-primary-light',
      false: '',
    },
    sticky: {
      true: 'sticky left-0 z-10 bg-card',
      false: '',
    },
  },
  defaultVariants: {
    cellColor: 'default',
    highlighted: false,
    sticky: false,
  },
})

const TableVariantContext = React.createContext<VariantProps<typeof tableVariants>>({
  variant: 'default',
  size: 'default',
})

export interface TableProps
  extends React.ComponentProps<typeof BaseTable>,
    VariantProps<typeof tableVariants> {
  ref?: React.Ref<HTMLTableElement>
  noWrapper?: boolean
}

export interface TableHeaderProps extends React.ComponentProps<typeof BaseTableHeader> {
  ref?: React.Ref<HTMLTableSectionElement>
}

export interface TableBodyProps extends React.ComponentProps<typeof BaseTableBody> {
  ref?: React.Ref<HTMLTableSectionElement>
}

export interface TableFooterProps extends React.ComponentProps<typeof BaseTableFooter> {
  ref?: React.Ref<HTMLTableSectionElement>
}

export interface TableRowProps extends React.ComponentProps<typeof BaseTableRow> {
  ref?: React.Ref<HTMLTableRowElement>
}

export interface TableHeadProps extends React.ComponentProps<typeof BaseTableHead> {
  ref?: React.Ref<HTMLTableCellElement>
}

export interface TableCellProps
  extends React.ComponentProps<typeof BaseTableCell>,
    VariantProps<typeof tableCellVariants> {
  ref?: React.Ref<HTMLTableCellElement>
}

export interface TableCaptionProps extends React.ComponentProps<typeof BaseTableCaption> {
  ref?: React.Ref<HTMLTableCaptionElement>
}

function Table({ className, variant, size, ref, children, noWrapper, ...props }: TableProps): React.ReactElement {
  const tableContent = (
    <table
      ref={ref}
      className={cn('w-full caption-bottom text-sm', tableVariants({ variant, size }), className)}
      {...props}
    >
      {children}
    </table>
  )

  if (noWrapper) {
    return (
      <TableVariantContext.Provider value={{ variant, size }}>{tableContent}</TableVariantContext.Provider>
    )
  }

  return (
    <TableVariantContext.Provider value={{ variant, size }}>
      <BaseTable ref={ref} className={cn(tableVariants({ variant, size }), className)} {...props}>
        {children}
      </BaseTable>
    </TableVariantContext.Provider>
  )
}

function TableHeader({ className, ref, ...props }: TableHeaderProps): React.ReactElement {
  return <BaseTableHeader ref={ref} className={cn(className)} {...props} />
}

function TableBody({ className, ref, ...props }: TableBodyProps): React.ReactElement {
  return <BaseTableBody ref={ref} className={cn(className)} {...props} />
}

function TableFooter({ className, ref, ...props }: TableFooterProps): React.ReactElement {
  return <BaseTableFooter ref={ref} className={cn(className)} {...props} />
}

function TableRow({ className, ref, ...props }: TableRowProps): React.ReactElement {
  return <BaseTableRow ref={ref} className={cn(className)} {...props} />
}

function TableHead({ className, ref, ...props }: TableHeadProps): React.ReactElement {
  return <BaseTableHead ref={ref} className={cn(className)} {...props} />
}

function TableCell({ className, cellColor, highlighted, sticky, ref, ...props }: TableCellProps): React.ReactElement {
  return (
    <BaseTableCell
      ref={ref}
      className={cn(tableCellVariants({ cellColor, highlighted, sticky }), className)}
      {...props}
    />
  )
}

function TableCaption({ className, ref, ...props }: TableCaptionProps): React.ReactElement {
  return <BaseTableCaption ref={ref} className={cn(className)} {...props} />
}

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
  tableVariants,
  tableCellVariants,
}
