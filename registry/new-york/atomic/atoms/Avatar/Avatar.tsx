'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import {
  Avatar as BaseAvatar,
  AvatarImage as BaseAvatarImage,
  AvatarFallback as BaseAvatarFallback,
} from '@/components/ui/avatar'
import { cn } from '@/lib/utils'

const avatarVariants = cva('', {
  variants: {
    size: {
      xs: 'h-6 w-6 text-xs',
      sm: 'h-8 w-8 text-sm',
      default: 'h-10 w-10 text-sm',
      lg: 'h-12 w-12 text-base',
      xl: 'h-16 w-16 text-lg',
    },
  },
  defaultVariants: {
    size: 'default',
  },
})

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) {
    return parts[0].substring(0, 2).toUpperCase()
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export interface AvatarProps
  extends React.ComponentProps<typeof BaseAvatar>,
    VariantProps<typeof avatarVariants> {
  ref?: React.Ref<HTMLSpanElement>
  src?: string
  alt?: string
  name?: string
  fallback?: React.ReactNode
}

function Avatar({
  className,
  size,
  src,
  alt,
  name,
  fallback,
  children,
  ref,
  ...props
}: AvatarProps): React.JSX.Element {
  if (children) {
    return (
      <BaseAvatar
        ref={ref}
        className={cn(avatarVariants({ size, className }))}
        {...props}
      >
        {children}
      </BaseAvatar>
    )
  }

  const initials = name ? getInitials(name) : undefined
  const fallbackContent = fallback ?? initials ?? '?'

  return (
    <BaseAvatar
      ref={ref}
      className={cn(avatarVariants({ size, className }))}
      {...props}
    >
      {src && <AvatarImage src={src} alt={alt ?? name ?? 'Avatar'} />}
      <AvatarFallback>{fallbackContent}</AvatarFallback>
    </BaseAvatar>
  )
}

export interface AvatarImageProps extends React.ComponentProps<typeof BaseAvatarImage> {
  ref?: React.Ref<HTMLImageElement>
}

function AvatarImage({ className, ref, ...props }: AvatarImageProps): React.JSX.Element {
  return <BaseAvatarImage ref={ref} className={className} {...props} />
}

export interface AvatarFallbackProps extends React.ComponentProps<typeof BaseAvatarFallback> {
  ref?: React.Ref<HTMLSpanElement>
}

function AvatarFallback({ className, ref, ...props }: AvatarFallbackProps): React.JSX.Element {
  return <BaseAvatarFallback ref={ref} className={className} {...props} />
}

// ============================================
// AvatarGroup
// ============================================

export interface AvatarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Maximum number of avatars to show before +N indicator */
  max?: number
  /** Size of avatars in the group */
  size?: VariantProps<typeof avatarVariants>['size']
  children: React.ReactNode
}

function AvatarGroup({
  max = 3,
  size = 'sm',
  children,
  className,
  ...props
}: AvatarGroupProps): React.JSX.Element {
  const childArray = React.Children.toArray(children)
  const visibleChildren = childArray.slice(0, max)
  const remainingCount = childArray.length - max

  return (
    <div className={cn('flex -space-x-1', className)} {...props}>
      {visibleChildren.map((child, index) => (
        <div
          key={index}
          className="relative ring-2 ring-background rounded-full"
        >
          {React.isValidElement(child)
            ? React.cloneElement(child as React.ReactElement<AvatarProps>, { size })
            : child}
        </div>
      ))}
      {remainingCount > 0 && (
        <div className="relative ring-2 ring-background rounded-full">
          <Avatar size={size} className="bg-muted">
            <AvatarFallback className="text-xs font-medium">
              +{remainingCount}
            </AvatarFallback>
          </Avatar>
        </div>
      )}
    </div>
  )
}

export { Avatar, AvatarImage, AvatarFallback, AvatarGroup, avatarVariants, getInitials }
