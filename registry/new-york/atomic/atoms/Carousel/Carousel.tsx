'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import {
  Carousel as BaseCarousel,
  CarouselContent as BaseCarouselContent,
  CarouselItem as BaseCarouselItem,
  CarouselPrevious as BaseCarouselPrevious,
  CarouselNext as BaseCarouselNext,
  type CarouselApi,
} from '@/components/ui/carousel'
import { cn } from '@/lib/utils'

const carouselVariants = cva('', {
  variants: {
    gap: {
      none: '[&_.embla__container]:-ml-0 [&_.embla__slide]:pl-0',
      sm: '[&_.embla__container]:-ml-2 [&_.embla__slide]:pl-2',
      default: '',
      lg: '[&_.embla__container]:-ml-6 [&_.embla__slide]:pl-6',
    },
  },
  defaultVariants: {
    gap: 'default',
  },
})

const carouselItemVariants = cva('', {
  variants: {
    basis: {
      full: 'basis-full',
      '1/2': 'basis-1/2',
      '1/3': 'basis-1/3',
      '1/4': 'basis-1/4',
      auto: 'basis-auto',
    },
  },
  defaultVariants: {
    basis: 'full',
  },
})

export interface CarouselProps
  extends React.ComponentProps<typeof BaseCarousel>,
    VariantProps<typeof carouselVariants> {
  ref?: React.Ref<HTMLDivElement>
  /**
   * Auto-play interval in milliseconds. Set to 0 to disable.
   * @default 0
   */
  autoPlay?: number
  /**
   * Pause auto-play on hover
   * @default true
   */
  pauseOnHover?: boolean
  /**
   * Callback when slide changes
   */
  onSlideChange?: (index: number) => void
}

/**
 * Carousel is a slideshow component for cycling through content.
 *
 * Use this component for image galleries, product showcases, testimonials,
 * or any content that benefits from horizontal navigation.
 *
 * @example
 * ```tsx
 * <Carousel>
 *   <CarouselContent>
 *     <CarouselItem>Slide 1</CarouselItem>
 *     <CarouselItem>Slide 2</CarouselItem>
 *   </CarouselContent>
 *   <CarouselPrevious />
 *   <CarouselNext />
 * </Carousel>
 * ```
 */
function Carousel({
  className,
  gap,
  autoPlay = 0,
  pauseOnHover = true,
  onSlideChange,
  children,
  ref,
  ...props
}: CarouselProps) {
  const [api, setApi] = React.useState<CarouselApi>()
  const [isPaused, setIsPaused] = React.useState(false)

  React.useEffect(() => {
    if (!api || autoPlay <= 0 || isPaused) return

    const interval = setInterval(() => {
      api.scrollNext()
    }, autoPlay)

    return () => clearInterval(interval)
  }, [api, autoPlay, isPaused])

  React.useEffect(() => {
    if (!api || !onSlideChange) return

    api.on('select', () => {
      onSlideChange(api.selectedScrollSnap())
    })
  }, [api, onSlideChange])

  return (
    <BaseCarousel
      ref={ref}
      className={cn(carouselVariants({ gap, className }))}
      setApi={setApi}
      onMouseEnter={pauseOnHover ? () => setIsPaused(true) : undefined}
      onMouseLeave={pauseOnHover ? () => setIsPaused(false) : undefined}
      {...props}
    >
      {children}
    </BaseCarousel>
  )
}

export interface CarouselContentProps
  extends React.ComponentProps<typeof BaseCarouselContent> {
  ref?: React.Ref<HTMLDivElement>
}

function CarouselContent({ className, ref, ...props }: CarouselContentProps) {
  return <BaseCarouselContent ref={ref} className={cn(className)} {...props} />
}

export interface CarouselItemProps
  extends React.ComponentProps<typeof BaseCarouselItem>,
    VariantProps<typeof carouselItemVariants> {
  ref?: React.Ref<HTMLDivElement>
}

function CarouselItem({ className, basis, ref, ...props }: CarouselItemProps) {
  return (
    <BaseCarouselItem
      ref={ref}
      className={cn(carouselItemVariants({ basis, className }))}
      {...props}
    />
  )
}

export interface CarouselPreviousProps
  extends React.ComponentProps<typeof BaseCarouselPrevious> {
  ref?: React.Ref<HTMLButtonElement>
}

function CarouselPrevious({ className, ref, ...props }: CarouselPreviousProps) {
  return <BaseCarouselPrevious ref={ref} className={cn(className)} {...props} />
}

export interface CarouselNextProps
  extends React.ComponentProps<typeof BaseCarouselNext> {
  ref?: React.Ref<HTMLButtonElement>
}

function CarouselNext({ className, ref, ...props }: CarouselNextProps) {
  return <BaseCarouselNext ref={ref} className={cn(className)} {...props} />
}

export interface CarouselDotsProps extends React.HTMLAttributes<HTMLDivElement> {
  ref?: React.Ref<HTMLDivElement>
  /**
   * The carousel API instance
   */
  api?: CarouselApi
  /**
   * Total number of slides
   */
  count: number
  /**
   * Currently selected slide index
   */
  current?: number
}

/**
 * CarouselDots displays navigation dots for the carousel.
 *
 * @example
 * ```tsx
 * const [api, setApi] = useState<CarouselApi>()
 * const [current, setCurrent] = useState(0)
 *
 * <Carousel setApi={setApi} onSlideChange={setCurrent}>
 *   ...
 * </Carousel>
 * <CarouselDots api={api} count={5} current={current} />
 * ```
 */
function CarouselDots({
  className,
  api,
  count,
  current = 0,
  ref,
  ...props
}: CarouselDotsProps) {
  return (
    <div
      ref={ref}
      className={cn('flex justify-center gap-2 py-2', className)}
      role="tablist"
      aria-label="Slides"
      {...props}
    >
      {Array.from({ length: count }).map((_, index) => (
        <button
          key={index}
          type="button"
          role="tab"
          aria-selected={current === index}
          aria-label={`Go to slide ${index + 1}`}
          className={cn(
            'size-2 rounded-full transition-all',
            current === index
              ? 'bg-primary w-4'
              : 'bg-muted-foreground/30 hover:bg-muted-foreground/50'
          )}
          onClick={() => api?.scrollTo(index)}
        />
      ))}
    </div>
  )
}

export { type CarouselApi }

export {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  CarouselDots,
  carouselVariants,
  carouselItemVariants,
}
