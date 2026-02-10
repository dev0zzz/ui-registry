'use client'

import { useState, type JSX } from 'react'
import Image from 'next/image'
import { cva, type VariantProps } from 'class-variance-authority'
import { type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/atomic/atoms/Badge'
import {
  EntityIcon,
  getEntityColorClasses,
  type SearchEntityType,
} from '@/components/atomic/atoms/EntityIcon'
import { Highlight } from '@/components/atomic/atoms/Highlight'

const FALLBACK_IMAGE = '/assets/images/placeholder.jpg'

function getImageUrl(url: string | undefined): string {
  if (!url || url.trim() === '') return FALLBACK_IMAGE
  if (url.startsWith('http')) return url
  if (url.startsWith('/assets')) return url
  const path = url.startsWith('/') ? url : `/${url}`
  return `${process.env.NEXT_PUBLIC_API_URL || ''}${path}`
}

const searchResultItemVariants = cva(
  'flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 transition-colors',
  {
    variants: {
      isSelected: {
        true: 'bg-accent text-accent-foreground',
        false: 'hover:bg-muted/50',
      },
    },
    defaultVariants: {
      isSelected: false,
    },
  }
)

export interface SearchResultItemProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'id'>,
    VariantProps<typeof searchResultItemVariants> {
  ref?: React.Ref<HTMLDivElement>
  id: string
  title: string
  subtitle?: string
  description?: string
  image?: string
  icon?: LucideIcon
  entityType?: SearchEntityType
  entityLabel?: string
  query?: string
  isSelected?: boolean
  onClick?: () => void
}

function SearchResultItem({
  className,
  id: _id,
  title,
  subtitle,
  description,
  image,
  icon: Icon,
  entityType,
  entityLabel,
  query,
  isSelected = false,
  onClick,
  ref,
  ...props
}: SearchResultItemProps): JSX.Element {
  const [imgError, setImgError] = useState(false)
  const colorClasses = entityType ? getEntityColorClasses(entityType) : null
  const isProduct = entityType === 'product'
  const productImageSrc = image && !imgError ? getImageUrl(image) : FALLBACK_IMAGE

  function renderAvatar(): JSX.Element {
    if (isProduct) {
      return (
        <Image
          src={productImageSrc}
          alt={title}
          width={40}
          height={40}
          className="h-10 w-10 rounded-md object-contain"
          onError={() => setImgError(true)}
        />
      )
    }
    if (image) {
      return (
        <Image
          src={getImageUrl(image)}
          alt={title}
          width={40}
          height={40}
          className="h-10 w-10 rounded-md object-cover"
          onError={() => setImgError(true)}
        />
      )
    }
    // Use EntityIcon component (same as DataGrid) to ensure correct icon for entityType
    if (entityType) {
      return <EntityIcon entityType={entityType} size="lg" className={colorClasses?.text} />
    }
    // Fallback: use passed Icon prop
    if (Icon) {
      return <Icon className={cn('h-5 w-5', colorClasses ? colorClasses.text : 'text-muted-foreground')} />
    }
    return (
      <span className={cn('text-sm font-medium', colorClasses ? colorClasses.text : 'text-muted-foreground')}>
        {title.charAt(0).toUpperCase()}
      </span>
    )
  }

  return (
    <div
      ref={ref}
      role="option"
      aria-selected={isSelected}
      data-selected={isSelected}
      data-entity-type={entityType}
      onClick={onClick}
      className={cn(searchResultItemVariants({ isSelected, className }))}
      {...props}
    >
      <div
        className={cn(
          'flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md',
          isProduct ? 'bg-card' : colorClasses ? colorClasses.bg : 'bg-muted'
        )}
      >
        {renderAvatar()}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <Highlight
            text={title}
            query={query}
            bold
            className="truncate font-medium"
          />
          {subtitle && (
            <Highlight
              text={subtitle}
              query={query}
              className="shrink-0 text-sm text-muted-foreground"
              variant="muted"
            />
          )}
        </div>

        {description && (
          <Highlight
            text={description}
            query={query}
            className="truncate text-sm text-muted-foreground"
            variant="muted"
          />
        )}
      </div>

      {entityLabel && (
        <Badge
          variant="outline"
          size="sm"
          className={cn(
            'shrink-0',
            colorClasses && [colorClasses.border, colorClasses.text]
          )}
        >
          {entityLabel}
        </Badge>
      )}
    </div>
  )
}

SearchResultItem.displayName = 'SearchResultItem'

export { SearchResultItem, searchResultItemVariants }
