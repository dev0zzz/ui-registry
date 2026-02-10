'use client'

import type { HTMLAttributes, ReactNode, Ref } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

// ============================================
// Variants
// ============================================

const entityDetailHeaderVariants = cva(
  'flex items-center rounded-lg overflow-hidden',
  {
    variants: {
      variant: {
        default: 'bg-card border border-border shadow-sm',
        highlight: 'bg-primary-light border border-primary/20',
        muted: 'bg-muted/30 border border-border',
        borderless: 'bg-muted/30',
      },
      size: {
        sm: 'p-2 gap-2',
        default: 'p-3 gap-3',
        lg: 'p-4 gap-4',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

// ============================================
// Sub-Components
// ============================================

/**
 * EntityDetailImage - Clickable image with optional badge
 */
export interface EntityDetailImageProps {
  /** Image source URL */
  src?: string
  /** Fallback image URL */
  fallbackSrc?: string
  /** Alt text */
  alt: string
  /** Image size in pixels */
  imageSize?: number
  /** Badge content (e.g., image count) */
  badge?: ReactNode
  /** Click handler (e.g., open lightbox) */
  onClick?: () => void
  /** Additional className */
  className?: string
}

function EntityDetailImage({
  src,
  fallbackSrc = '/assets/images/placeholder.jpg',
  alt,
  imageSize = 80,
  badge,
  onClick,
  className,
}: EntityDetailImageProps) {
  const hasImage = !!src
  const imageSrc = src || fallbackSrc

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!hasImage || !onClick}
      className={cn(
        'relative flex-shrink-0 aspect-square flex items-center justify-center rounded-md overflow-hidden bg-muted/50',
        hasImage && onClick && 'cursor-pointer hover:opacity-80 transition-opacity',
        !hasImage && 'cursor-default',
        className
      )}
      style={{ width: imageSize, height: imageSize }}
      aria-label={hasImage && onClick ? 'View image' : undefined}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageSrc}
        alt={alt}
        className="object-contain max-w-full max-h-full"
      />
      {badge && (
        <div className="absolute bottom-1 right-1">
          {badge}
        </div>
      )}
    </button>
  )
}

/**
 * EntityDetailTitle - Title and subtitle
 */
export interface EntityDetailTitleProps {
  /** Main title */
  title: string
  /** Optional subtitle (e.g., description) */
  subtitle?: string
  /** Whether title is copyable on click */
  copyable?: boolean
  /** Additional className */
  className?: string
}

function EntityDetailTitle({
  title,
  subtitle,
  copyable = true,
  className,
}: EntityDetailTitleProps) {
  const handleCopy = () => {
    if (copyable) {
      navigator.clipboard.writeText(title)
    }
  }

  return (
    <div className={cn('flex flex-col gap-1 min-w-0', className)}>
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <h1
        className={cn(
          'heading-2 leading-tight truncate',
          copyable && 'cursor-pointer hover:text-primary transition-colors'
        )}
        onClick={copyable ? handleCopy : undefined}
        onKeyDown={copyable ? (e) => e.key === 'Enter' && handleCopy() : undefined}
        role={copyable ? 'button' : undefined}
        tabIndex={copyable ? 0 : undefined}
        title={copyable ? 'Click to copy' : undefined}
      >
        {title}
      </h1>
      {subtitle && (
        // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
        <p
          className={cn(
            'text-sm text-muted-foreground leading-tight truncate',
            copyable && 'cursor-pointer hover:text-foreground transition-colors'
          )}
          onClick={copyable ? handleCopy : undefined}
          onKeyDown={copyable ? (e) => e.key === 'Enter' && handleCopy() : undefined}
          role={copyable ? 'button' : undefined}
          tabIndex={copyable ? 0 : undefined}
        >
          {subtitle}
        </p>
      )}
    </div>
  )
}

/**
 * EntityDetailActions - Action buttons container
 */
export interface EntityDetailActionsProps {
  /** Action buttons */
  children: ReactNode
  /** Additional className */
  className?: string
}

function EntityDetailActions({ children, className }: EntityDetailActionsProps) {
  return (
    <div className={cn('flex items-center gap-1 flex-shrink-0 [&_svg]:text-primary', className)}>
      {children}
    </div>
  )
}

/**
 * EntityDetailStatus - Status badges/tags container
 */
export interface EntityDetailStatusProps {
  /** Status badges */
  children: ReactNode
  /** Additional className */
  className?: string
}

function EntityDetailStatus({ children, className }: EntityDetailStatusProps) {
  return (
    <div className={cn('flex items-center gap-1 flex-shrink-0 flex-wrap', className)}>
      {children}
    </div>
  )
}

// ============================================
// Main Component Types
// ============================================

export interface EntityDetailHeaderProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'title'>,
    VariantProps<typeof entityDetailHeaderVariants> {
  /** Ref to the header element */
  ref?: Ref<HTMLDivElement>
  /** Image props (uses built-in EntityDetailImage) */
  image?: EntityDetailImageProps
  /** Custom image slot (overrides image prop, e.g., for ProductImage molecule) */
  imageSlot?: ReactNode
  /** Title text */
  title: string
  /** Subtitle text (description) */
  subtitle?: string
  /**
   * Custom title slot - overrides default title rendering.
   * Use for complex title layouts (e.g., AB1/AB2 badges with split title)
   */
  titleSlot?: ReactNode
  /** Whether title/subtitle are copyable */
  copyable?: boolean
  /** Action buttons (e.g., history, notes) */
  actions?: ReactNode
  /** Status badges/tags */
  status?: ReactNode
  /** QuickInfoBar or other content below title area */
  children?: ReactNode
  /**
   * Compact mode - reduces size and hides children (QuickInfoBar)
   * Use when header should take minimal space (e.g., on secondary tabs)
   */
  compact?: boolean
  /**
   * Hide title and subtitle completely (e.g., for customers where info is in QuickInfoBar)
   */
  hideTitle?: boolean
}

// ============================================
// Main Component
// ============================================

/**
 * EntityDetailHeader - Header card for entity detail pages
 *
 * A flexible header component for detail pages (Product, Customer, Supplier).
 * Shows entity image, title, actions, status, and a slot for QuickInfoBar.
 *
 * @example
 * ```tsx
 * <EntityDetailHeader
 *   image={{ src: product.imgUrl, alt: product.name }}
 *   title={product.name}
 *   subtitle={product.description}
 *   actions={<>...</>}
 *   status={<StatusBadges />}
 * >
 *   <QuickInfoBar variant="highlight">
 *     <QuickInfoCell header="Revenue">{revenue}</QuickInfoCell>
 *   </QuickInfoBar>
 * </EntityDetailHeader>
 * ```
 */
function EntityDetailHeader({
  className,
  variant,
  size,
  image,
  imageSlot,
  title,
  subtitle,
  titleSlot,
  copyable = true,
  actions,
  status,
  children,
  compact = false,
  hideTitle = false,
  ref,
  ...props
}: EntityDetailHeaderProps) {
  // In compact mode, force 'sm' size and hide children
  const effectiveSize = compact ? 'sm' : (size || 'default')

  // Determine image size based on effective size
  const imageSizeMap = {
    sm: 64,
    default: 80,
    lg: 100,
  }
  const imageSize = imageSizeMap[effectiveSize]

  return (
    <div
      ref={ref}
      className={cn(entityDetailHeaderVariants({ variant, size: effectiveSize }), className)}
      {...props}
    >
      {/* Image - custom slot or built-in */}
      {imageSlot ? (
        imageSlot
      ) : image ? (
        <EntityDetailImage
          {...image}
          imageSize={image.imageSize ?? imageSize}
        />
      ) : null}

      {/* Content */}
      <div className="flex flex-col flex-1 min-w-0 gap-2">
        {/* Row 1: Title + Actions + Status (hidden when hideTitle is true) */}
        {!hideTitle && (
          <div className="flex items-center gap-2">
            {/* Title - custom slot or built-in */}
            {titleSlot ? (
              <div className="flex-1 min-w-0">{titleSlot}</div>
            ) : (
              <EntityDetailTitle
                title={title}
                subtitle={subtitle}
                copyable={copyable}
                className="flex-1"
              />
            )}

            {/* Actions */}
            {actions && (
              <EntityDetailActions>
                {actions}
              </EntityDetailActions>
            )}

            {/* Status */}
            {status && (
              <EntityDetailStatus>
                {status}
              </EntityDetailStatus>
            )}
          </div>
        )}

        {/* Row 2: QuickInfoBar or other content - hidden in compact mode */}
        {!compact && children && (
          <div className="w-full">
            {children}
          </div>
        )}
      </div>
    </div>
  )
}

EntityDetailHeader.displayName = 'EntityDetailHeader'

// ============================================
// Exports
// ============================================

export {
  EntityDetailHeader,
  EntityDetailImage,
  EntityDetailTitle,
  EntityDetailActions,
  EntityDetailStatus,
  entityDetailHeaderVariants,
}
