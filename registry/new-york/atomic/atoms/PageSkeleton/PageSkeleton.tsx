'use client'

import { Skeleton } from '@/components/atomic/atoms/Skeleton'
import { cn } from '@/lib/utils'

export interface PageSkeletonProps {
  /** Type of page skeleton to render */
  variant?: 'dashboard' | 'list' | 'detail' | 'grid'
  /** Additional className */
  className?: string
}

export function PageSkeleton({ variant = 'list', className }: PageSkeletonProps) {
  return (
    <div className={cn('p-6 space-y-6', className)}>
      {/* Header skeleton */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton variant="text" size="lg" className="w-48" />
          <Skeleton variant="text" size="sm" className="w-32" />
        </div>
        <div className="flex gap-2">
          <Skeleton variant="button" />
          <Skeleton variant="button" />
        </div>
      </div>

      {/* Content skeleton based on variant */}
      {variant === 'dashboard' && <DashboardSkeleton />}
      {variant === 'list' && <ListSkeleton />}
      {variant === 'detail' && <DetailSkeleton />}
      {variant === 'grid' && <GridSkeleton />}
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} variant="card" className="h-28" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Skeleton variant="card" className="h-80" />
        </div>
        <div className="space-y-4">
          <Skeleton variant="card" className="h-36" />
          <Skeleton variant="card" className="h-36" />
        </div>
      </div>
    </div>
  )
}

function ListSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        <Skeleton className="h-10 flex-1 max-w-sm" />
        <Skeleton variant="button" />
      </div>
      <div className="border rounded-lg overflow-hidden">
        <div className="bg-muted/50 p-4 flex gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} variant="text" className="flex-1" />
          ))}
        </div>
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="p-4 flex gap-4 border-t">
            {Array.from({ length: 5 }).map((_, j) => (
              <Skeleton key={j} variant="text" className="flex-1" />
            ))}
          </div>
        ))}
      </div>
      <div className="flex justify-between items-center">
        <Skeleton variant="text" className="w-32" />
        <div className="flex gap-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-8" />
          ))}
        </div>
      </div>
    </div>
  )
}

function DetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex gap-2 items-center">
        <Skeleton variant="text" size="sm" className="w-16" />
        <Skeleton variant="text" size="sm" className="w-4" />
        <Skeleton variant="text" size="sm" className="w-24" />
      </div>
      <div className="flex gap-6">
        <Skeleton variant="circle" size="xl" />
        <div className="flex-1 space-y-2">
          <Skeleton variant="text" size="lg" className="w-64" />
          <Skeleton variant="text" className="w-48" />
          <div className="flex gap-2 mt-4">
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>
        </div>
      </div>
      <div className="flex gap-4 border-b pb-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} variant="text" className="w-20" />
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} variant="card" className="h-48" />
        ))}
      </div>
    </div>
  )
}

function GridSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex gap-4 flex-wrap">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-10 w-40" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {Array.from({ length: 12 }).map((_, i) => (
          <Skeleton key={i} variant="card" className="h-64" />
        ))}
      </div>
    </div>
  )
}

export { DashboardSkeleton, ListSkeleton, DetailSkeleton, GridSkeleton }
