'use client'

import * as React from 'react'
import Image from 'next/image'
import { cn } from '@/lib/utils'

// ============================================
// Constants
// ============================================

const PLACEHOLDER_IMAGE = '/assets/images/placeholder.jpg'

// ============================================
// Helper Functions
// ============================================

function getImageUrl(url: string | undefined): string {
  if (!url) return PLACEHOLDER_IMAGE
  if (url.startsWith('http')) return url
  const path = url.startsWith('/') ? url : `/${url}`
  return `${process.env.NEXT_PUBLIC_API_URL || ''}${path}`
}

// ============================================
// Types
// ============================================

export interface GridThumbnailProps {
  /** Image source URL */
  src?: string
  /** Alt text for accessibility */
  alt: string
  /** Additional class names */
  className?: string
}

// ============================================
// Component
// ============================================

/**
 * GridThumbnail - Compact image thumbnail optimized for DataGrid rows.
 *
 * Features:
 * - Fills available cell height (aspect-square container)
 * - Loading state (subtle background)
 * - Error fallback to placeholder
 * - No count badge or lightbox - use ProductImage for that
 *
 * @example
 * ```tsx
 * <GridThumbnail
 *   src="/api/images/product/123.jpg"
 *   alt="Product 123"
 * />
 * ```
 */
function GridThumbnail({
  src,
  alt,
  className,
}: GridThumbnailProps): React.JSX.Element {
  const [isLoading, setIsLoading] = React.useState(true)
  const [hasError, setHasError] = React.useState(false)

  const imageSrc = React.useMemo(() => {
    if (hasError || !src) return PLACEHOLDER_IMAGE
    return getImageUrl(src)
  }, [src, hasError])

  return (
    <div
      className={cn(
        'relative flex-shrink-0 overflow-hidden rounded-sm bg-muted h-full aspect-square',
        className
      )}
    >
      {/* Loading background */}
      {isLoading && (
        <div className="absolute inset-0 bg-muted animate-pulse" />
      )}

      <Image
        src={imageSrc}
        alt={alt}
        fill
        sizes="48px"
        className={cn(
          'object-contain transition-opacity duration-200',
          isLoading ? 'opacity-0' : 'opacity-100'
        )}
        onLoad={() => setIsLoading(false)}
        onError={() => {
          setIsLoading(false)
          setHasError(true)
        }}
      />
    </div>
  )
}

GridThumbnail.displayName = 'GridThumbnail'

export { GridThumbnail }
