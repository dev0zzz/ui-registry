'use client'

import * as React from 'react'
import Image from 'next/image'
import { cva, type VariantProps } from 'class-variance-authority'
import { ChevronLeft, ChevronRight, Image as ImageIcon, ZoomIn } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { Dialog, DialogContent, DialogTitle } from '@/components/atomic/atoms/Dialog'
import { Button } from '@/components/atomic/atoms/Button'
import { Badge } from '@/components/atomic/atoms/Badge'
import { Skeleton } from '@/components/atomic/atoms/Skeleton'
import { cn } from '@/lib/utils'

// ============================================
// Constants
// ============================================

const PLACEHOLDER_IMAGE = '/assets/images/placeholder.jpg'
const QR_CODE_MARKER = '__QR_CODE__'

// ============================================
// Variants
// ============================================

const productImageVariants = cva('relative overflow-hidden rounded-lg bg-card shadow-sm', {
  variants: {
    size: {
      xs: 'h-6 w-6', // 24px - for grid thumbnails
      sm: 'h-16 w-16',
      md: 'h-24 w-24',
      lg: 'h-32 w-32',
      xl: 'h-40 w-40'
    }
  },
  defaultVariants: {
    size: 'lg'
  }
})

// ============================================
// Types
// ============================================

export interface ProductImageProps extends VariantProps<typeof productImageVariants> {
  /** Main image source URL */
  src?: string
  /** Alt text for accessibility */
  alt: string
  /** Additional images for gallery (lightbox mode) */
  images?: string[]
  /** Product ID for QR code generation */
  productId?: string
  /** Product name for QR code display */
  productName?: string
  /** Whether to show lightbox on click */
  showLightbox?: boolean
  /** Whether to show image count badge */
  showCount?: boolean
  /** Additional class names */
  className?: string
  /** Callback when image is clicked (without lightbox) */
  onClick?: () => void
}

export interface ProductImageLightboxProps {
  /** Whether the lightbox is open */
  isOpen: boolean
  /** Callback when lightbox closes */
  onClose: () => void
  /** Images to display in gallery */
  images: string[]
  /** Product ID for QR code */
  productId?: string
  /** Product name */
  productName?: string
  /** Initial image index */
  initialIndex?: number
}

// ============================================
// Helper Functions
// ============================================

function getImageUrl(url: string | undefined, imageFromApi: boolean = true): string {
  if (!url) return PLACEHOLDER_IMAGE
  if (url.startsWith('http')) {
    if (process.env.NODE_ENV === 'development' && !url.includes('localhost')) return PLACEHOLDER_IMAGE
    return url.replace(/([^:])\/\/+/g, '$1/')
  }
  if (imageFromApi) {
    const path = url.startsWith('/') ? url : `/${url}`
    return `${process.env.NEXT_PUBLIC_API_URL || ''}${path}`.replace(/([^:])\/\/+/g, '$1/')
  }
  return url
}

// ============================================
// ProductImageLightbox Component
// ============================================

function ProductImageLightbox({
  isOpen,
  onClose,
  images,
  productId,
  productName = 'Produkt',
  initialIndex = 0
}: ProductImageLightboxProps) {
  const [currentIndex, setCurrentIndex] = React.useState(initialIndex)
  const [isImageLoading, setIsImageLoading] = React.useState(true)

  // Build gallery items with QR code at the end
  const galleryItems = React.useMemo(() => {
    const items = images.length > 0 ? images : []
    return productId ? [...items, QR_CODE_MARKER] : items
  }, [images, productId])

  // Reset index when opening
  React.useEffect(() => {
    if (isOpen) {
      setCurrentIndex(initialIndex)
      setIsImageLoading(true)
    }
  }, [isOpen, initialIndex])

  const showNext = React.useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % galleryItems.length)
    setIsImageLoading(true)
  }, [galleryItems.length])

  const showPrev = React.useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + galleryItems.length) % galleryItems.length)
    setIsImageLoading(true)
  }, [galleryItems.length])

  // Keyboard navigation
  React.useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') showPrev()
      if (e.key === 'ArrowRight') showNext()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, showNext, showPrev])

  const isQrCode = galleryItems[currentIndex] === QR_CODE_MARKER
  const webshopUrl = productId ? `https://shop.spiral.at/Produkt/Detail/${productId}` : ''

  if (galleryItems.length === 0) return null

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className='max-w-4xl p-0 bg-popover overflow-hidden'>
        <DialogTitle className='sr-only'>Produktbild: {productName}</DialogTitle>

        {/* Main content area */}
        <div className='flex flex-col items-center p-8'>
          {/* Main image/QR display */}
          <div className='relative flex items-center justify-center min-h-[400px] min-w-[400px] bg-popover rounded-lg'>
            {isQrCode ? (
              <div className='flex flex-col items-center justify-center'>
                <QRCodeSVG value={webshopUrl} size={300} level='H' includeMargin />
                <p className='mt-4 text-sm text-muted-foreground'>Webshop: {productId}</p>
              </div>
            ) : (
              <>
                {isImageLoading && (
                  <div className='absolute inset-0 flex items-center justify-center'>
                    <Skeleton className='h-[400px] w-[400px]' />
                  </div>
                )}
                <Image
                  src={getImageUrl(galleryItems[currentIndex])}
                  alt={`${productName} - Bild ${currentIndex + 1}`}
                  width={400}
                  height={400}
                  className={cn(
                    'object-contain transition-opacity duration-300',
                    isImageLoading ? 'opacity-0' : 'opacity-100'
                  )}
                  onLoad={() => setIsImageLoading(false)}
                  onError={() => setIsImageLoading(false)}
                />
              </>
            )}
          </div>

          {/* Navigation */}
          {galleryItems.length > 1 && (
            <div className='flex items-center gap-4 mt-6'>
              <Button
                variant='ghost'
                size='icon'
                onClick={showPrev}
                disabled={galleryItems.length <= 1}
                className='rounded-full'
              >
                <ChevronLeft className='h-5 w-5' />
                <span className='sr-only'>Vorheriges Bild</span>
              </Button>

              {/* Thumbnails */}
              <div className='flex gap-2'>
                {galleryItems.map((item, index) => (
                  <Button
                    key={item}
                    variant='ghost'
                    onClick={() => {
                      setCurrentIndex(index)
                      setIsImageLoading(true)
                    }}
                    className={cn(
                      'relative h-12 w-12 p-0 rounded-sm overflow-hidden bg-card border-2',
                      currentIndex === index
                        ? 'border-primary ring-2 ring-primary/20'
                        : 'border-border hover:border-primary/50'
                    )}
                  >
                    {item === QR_CODE_MARKER ? (
                      <div className='flex items-center justify-center h-full w-full'>
                        <QRCodeSVG value={webshopUrl} size={40} level='L' />
                      </div>
                    ) : (
                      <Image
                        src={getImageUrl(item)}
                        alt={`Thumbnail ${index + 1}`}
                        fill
                        sizes='48px'
                        className='object-contain'
                      />
                    )}
                  </Button>
                ))}
              </div>

              <Button
                variant='ghost'
                size='icon'
                onClick={showNext}
                disabled={galleryItems.length <= 1}
                className='rounded-full'
              >
                <ChevronRight className='h-5 w-5' />
                <span className='sr-only'>Nächstes Bild</span>
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ============================================
// ProductImage Component
// ============================================

/**
 * ProductImage - Image component with loading states and optional lightbox
 *
 * Features:
 * - Skeleton loading state
 * - Error fallback to placeholder
 * - Optional lightbox with gallery navigation
 * - QR code support in lightbox
 * - Multiple size variants
 * - Accessible with alt text
 *
 * @example
 * ```tsx
 * // Simple image
 * <ProductImage src="/product.jpg" alt="Product" />
 *
 * // With lightbox gallery
 * <ProductImage
 *   src="/product.jpg"
 *   alt="Product"
 *   images={['/img1.jpg', '/img2.jpg']}
 *   productId="12345"
 *   showLightbox
 *   showCount
 * />
 * ```
 */
function ProductImage({
  src,
  alt,
  images = [],
  productId,
  productName,
  size,
  showLightbox = false,
  showCount = true,
  className,
  onClick
}: ProductImageProps) {
  const [isLoading, setIsLoading] = React.useState(true)
  const [hasError, setHasError] = React.useState(false)
  const [isLightboxOpen, setIsLightboxOpen] = React.useState(false)

  const imageSrc = React.useMemo(() => {
    if (hasError || !src) return PLACEHOLDER_IMAGE
    return getImageUrl(src)
  }, [src, hasError])

  // Calculate total count (images + QR code if productId exists)
  const totalCount = React.useMemo(() => {
    const imageCount = images.length > 0 ? images.length : src ? 1 : 0
    return productId ? imageCount + 1 : imageCount
  }, [images.length, src, productId])

  const handleClick = () => {
    if (showLightbox && (src || images.length > 0)) {
      setIsLightboxOpen(true)
    } else if (onClick) {
      onClick()
    }
  }

  const handleImageLoad = () => {
    setIsLoading(false)
  }

  const handleImageError = () => {
    setIsLoading(false)
    setHasError(true)
  }

  // All images for lightbox (main + additional)
  const allImages = React.useMemo(() => {
    if (images.length > 0) return images
    if (src) return [src]
    return []
  }, [images, src])

  return (
    <>
      <div
        className={cn(productImageVariants({ size }), showLightbox && src && 'cursor-pointer group', className)}
        onClick={handleClick}
        role={showLightbox ? 'button' : undefined}
        tabIndex={showLightbox ? 0 : undefined}
        onKeyDown={
          showLightbox
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  handleClick()
                }
              }
            : undefined
        }
      >
        {/* Loading skeleton */}
        {isLoading && (
          <div className='absolute inset-0 z-10'>
            <Skeleton className='h-full w-full rounded-lg' />
          </div>
        )}

        {/* Image */}
        <Image
          src={imageSrc}
          alt={alt}
          fill
          sizes='(max-width: 640px) 128px, 160px'
          className={cn(
            'object-contain transition-all duration-300',
            isLoading ? 'opacity-0' : 'opacity-100',
            showLightbox && 'group-hover:scale-105'
          )}
          onLoad={handleImageLoad}
          onError={handleImageError}
        />

        {/* Zoom indicator on hover */}
        {showLightbox && src && !hasError && (
          <div className='absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/10 transition-colors duration-200'>
            <ZoomIn className='h-6 w-6 text-white opacity-0 group-hover:opacity-80 transition-opacity duration-200 drop-shadow-md' />
          </div>
        )}

        {/* Image count badge */}
        {showCount && totalCount > 1 && (
          <Badge
            variant='outline'
            size='sm'
            icon={<ImageIcon className='h-3 w-3' />}
            className='absolute bottom-2 left-2 bg-muted/95 border-border shadow-sm backdrop-blur-sm pointer-events-none'
          >
            {totalCount}
          </Badge>
        )}
      </div>

      {/* Lightbox */}
      {showLightbox && (
        <ProductImageLightbox
          isOpen={isLightboxOpen}
          onClose={() => setIsLightboxOpen(false)}
          images={allImages}
          productId={productId}
          productName={productName || alt}
        />
      )}
    </>
  )
}

ProductImage.displayName = 'ProductImage'
ProductImageLightbox.displayName = 'ProductImageLightbox'

export { ProductImage, ProductImageLightbox, productImageVariants }
