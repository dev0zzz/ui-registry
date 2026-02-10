'use client'

import * as React from 'react'
import { useState } from 'react'
import { Skeleton } from '@/components/atomic/atoms/Skeleton'
import { cn } from '@/lib/utils'

const PLACEHOLDER_IMAGE = '/assets/images/placeholder.jpg'

/**
 * Constructs the full URL for an image, optionally prepending the API URL.
 */
function getImageUrl(url: string, imageFromApi?: boolean): string {
  if (imageFromApi) {
    const normalizedUrl = url.startsWith('/') ? url : '/' + url
    return process.env.NEXT_PUBLIC_API_URL + normalizedUrl
  }
  return url
}

export interface ImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  /** Image source URL */
  src: string
  /** Show loading spinner while image loads */
  showLoader?: boolean
  /**
   * When true, prepends NEXT_PUBLIC_API_URL to the image source path
   * to fetch images from the API.
   */
  imageFromApi?: boolean
  /** Add blur effect to image */
  isBlurred?: boolean
  /** Ref for the container div */
  ref?: React.Ref<HTMLDivElement>
}

/**
 * Image component with loading state and error fallback.
 *
 * Features:
 * - Loading spinner during image load
 * - Fallback to placeholder on error
 * - API URL prefix support via `imageFromApi` prop
 * - Optional blur effect
 */
function Image({
  src,
  alt = '',
  showLoader = true,
  imageFromApi,
  isBlurred = true,
  className,
  ref,
  ...props
}: ImageProps): React.JSX.Element {
  const originalUrl = getImageUrl(src, imageFromApi)
  const [currentSrc, setCurrentSrc] = useState<string>(originalUrl)
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [hasError, setHasError] = useState<boolean>(false)

  const handleLoad = (): void => {
    setIsLoading(false)
  }

  const handleError = (): void => {
    if (!hasError) {
      setHasError(true)
      setCurrentSrc(PLACEHOLDER_IMAGE)
      setIsLoading(false)
    }
  }

  return (
    <div ref={ref} className="relative">
      {isLoading && showLoader && (
        <Skeleton className="absolute inset-0 rounded-lg z-10" />
      )}
      <img
        {...props}
        src={currentSrc}
        alt={alt}
        loading="lazy"
        onLoad={handleLoad}
        onError={handleError}
        className={cn(
          isLoading ? 'opacity-0' : 'opacity-100',
          'transition-opacity duration-300',
          isBlurred && 'backdrop-blur-sm',
          className
        )}
      />
    </div>
  )
}

Image.displayName = 'Image'

export { Image }
