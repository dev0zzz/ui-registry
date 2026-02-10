'use client'

import * as React from 'react'

import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

const highlightVariants = cva('', {
  variants: {
    variant: {
      default: 'bg-primary/20 text-primary',
      secondary: 'bg-secondary text-secondary-foreground',
      success: 'bg-success/20 text-success',
      warning: 'bg-warning/20 text-warning',
      destructive: 'bg-destructive/20 text-destructive',
      muted: 'bg-muted text-muted-foreground',
      outline: 'border border-primary text-primary',
    },
    bold: {
      true: 'font-semibold',
      false: '',
    },
    rounded: {
      none: '',
      sm: 'rounded-sm',
      default: 'rounded',
      full: 'rounded-full',
    },
  },
  defaultVariants: {
    variant: 'default',
    bold: false,
    rounded: 'sm',
  },
})

export interface HighlightProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof highlightVariants> {
  ref?: React.Ref<HTMLElement>
  text: string
  query?: string
  ignoreCase?: boolean
  as?: 'span' | 'mark' | 'strong' | 'em'
}

function escapeRegex(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

interface TextPart {
  text: string
  isMatch: boolean
}

function splitByQuery(text: string, query: string, ignoreCase: boolean): TextPart[] {
  if (!query || query.trim() === '') {
    return [{ text, isMatch: false }]
  }

  const escapedQuery = escapeRegex(query.trim())
  const regex = new RegExp(`(${escapedQuery})`, ignoreCase ? 'gi' : 'g')
  const parts = text.split(regex)

  return parts
    .filter((part) => part !== '')
    .map((part) => ({
      text: part,
      isMatch: regex.test(part) || part.toLowerCase() === query.toLowerCase(),
    }))
}

function Highlight({
  text,
  query,
  ignoreCase = true,
  variant,
  bold,
  rounded,
  className,
  as: Tag = 'span',
  ref,
  ...props
}: HighlightProps): React.JSX.Element {
  if (!query || query.trim() === '') {
    return (
      <Tag ref={ref} className={className} {...props}>
        {text}
      </Tag>
    )
  }

  const parts = splitByQuery(text, query, ignoreCase)

  return (
    <Tag ref={ref} className={className} {...props}>
      {parts.map((part, index) =>
        part.isMatch ? (
          <mark
            key={index}
            className={cn('bg-transparent', highlightVariants({ variant, bold, rounded }))}
          >
            {part.text}
          </mark>
        ) : (
          <React.Fragment key={index}>{part.text}</React.Fragment>
        )
      )}
    </Tag>
  )
}

Highlight.displayName = 'Highlight'

export { Highlight, highlightVariants }
