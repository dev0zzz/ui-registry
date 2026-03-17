'use client'

import * as React from 'react'
import { useMemo, useState } from 'react'
import Image from 'next/image'
import { isWithinInterval, subWeeks } from 'date-fns'
import { Play, FileText, Calendar, Eye, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/atomic/atoms/Skeleton'
import { Button } from '@/components/atomic/atoms/Button'
import { formatDate } from '@/utilities/date'
import type { VideoData, ViewMode } from '@/types/spiralothek'

// ============================================
// Constants & Helpers
// ============================================

const ALLOWED_DOCUMENT_TYPES = ['pdf', 'docx', 'doc', 'txt', 'ppt', 'pptx', 'xlsx', 'xls']

/**
 * Clean filename for display (remove extensions and underscores)
 */
export function sanitizeFileName(name: string): string {
  return name
    .replace(/_/g, ' ')
    .replace(/\.mp4$/i, '')
    .replace(/\.pdf$/i, '')
    .replace(/\.docx?$/i, '')
    .replace(/\.txt$/i, '')
    .replace(/\.pptx?$/i, '')
    .replace(/\.xlsx?$/i, '')
    .replace(/\.xls$/i, '')
}

/**
 * Check if video was created within last 4 weeks
 */
export function isVideoNew(createdDate: Date): boolean {
  const now = new Date()
  const fourWeeksAgo = subWeeks(now, 4)
  return isWithinInterval(createdDate, { start: fourWeeksAgo, end: now })
}

/**
 * Check if file is a document (not video)
 */
export function isDocumentFile(name: string): boolean {
  return ALLOWED_DOCUMENT_TYPES.some((ext) => name.toLowerCase().endsWith(ext))
}

// ============================================
// Types
// ============================================

export interface VideoCardProps {
  /** Video/document data */
  item: VideoData
  /** Click handler */
  onClick: (item: VideoData) => void
  /** Display mode */
  viewMode?: ViewMode
}

// ============================================
// Grid View Component
// ============================================

function VideoCardGrid({ item, onClick }: Omit<VideoCardProps, 'viewMode'>): React.JSX.Element {
  const [isLoaded, setIsLoaded] = useState(false)
  const isDocument = useMemo(() => isDocumentFile(item.name), [item.name])
  const isNew = useMemo(() => isVideoNew(new Date(item.createdDate)), [item.createdDate])

  return (
    <Button
      variant='ghost'
      className='group flex flex-col h-fit gap-2 text-left p-0 transition-transform duration-200 hover:-translate-y-1 hover:bg-transparent'
      onClick={() => onClick(item)}
    >
      <div className='relative w-full overflow-hidden rounded-xl bg-muted border border-border transition-all duration-200 group-hover:border-primary group-hover:shadow-lg group-hover:shadow-primary/10'>
        {!isLoaded && <Skeleton className='absolute inset-0 rounded-xl' />}
        <Image
          onLoad={() => setIsLoaded(true)}
          alt={item.name}
          className={cn(
            'w-full aspect-video object-cover object-center transition-opacity duration-200',
            isLoaded ? 'opacity-100' : 'opacity-0'
          )}
          src={item.thumbnailUrl}
          width={400}
          height={225}
        />

        {/* Badges */}
        <div className='absolute top-2 left-2 right-2 flex items-start justify-between z-20'>
          {/* Duration/Type Badge */}
          <span className='flex items-center gap-1 px-2 py-1 bg-black/70 backdrop-blur-sm text-white text-xs font-medium rounded-md'>
            {isDocument ? (
              <>
                <FileText size={12} />
                {item.extension.toUpperCase()}
              </>
            ) : (
              <>
                <Clock size={12} />
                {item.duration}
              </>
            )}
          </span>

          {/* New Badge */}
          {isNew && (
            <span className='px-2 py-1 bg-destructive text-white text-xs font-bold uppercase tracking-wide rounded-md animate-pulse'>
              NEU
            </span>
          )}
        </div>

        {/* Play Overlay */}
        <div className='absolute inset-0 flex items-center justify-center bg-black/0 transition-all duration-200 group-hover:bg-black/40'>
          <div className='w-14 h-14 rounded-full bg-primary/90 flex items-center justify-center text-white opacity-0 scale-75 transition-all duration-200 group-hover:opacity-100 group-hover:scale-100 shadow-lg'>
            {isDocument ? <Eye size={24} /> : <Play size={24} fill='currentColor' />}
          </div>
        </div>
      </div>

      {/* Info */}
      <div className='w-full flex flex-col gap-1 px-1'>
        <h3 className='w-full font-semibold text-foreground text-sm leading-snug line-clamp-2 group-hover:text-primary transition-colors'>
          {sanitizeFileName(item.name)}
        </h3>
        <div className='flex items-center gap-2 text-xs text-muted-foreground'>
          <span className='flex items-center gap-1'>
            <Calendar size={12} />
            {formatDate(item.createdDate)}
          </span>
          <span className='text-border'>|</span>
          <span className='truncate'>{item.category}</span>
        </div>
      </div>
    </Button>
  )
}

// ============================================
// List View Component
// ============================================

function VideoCardList({ item, onClick }: Omit<VideoCardProps, 'viewMode'>): React.JSX.Element {
  const [isLoaded, setIsLoaded] = useState(false)
  const isDocument = useMemo(() => isDocumentFile(item.name), [item.name])
  const isNew = useMemo(() => isVideoNew(new Date(item.createdDate)), [item.createdDate])

  return (
    <Button
      variant='ghost'
      className='group w-full h-auto flex items-center gap-4 p-3 rounded-xl bg-muted/50 border border-transparent justify-start hover:border-primary hover:bg-primary/5'
      onClick={() => onClick(item)}
    >
      {/* Thumbnail */}
      <div className='relative w-40 flex-shrink-0 overflow-hidden rounded-lg'>
        {!isLoaded && <Skeleton className='absolute inset-0 rounded-lg' />}
        <Image
          onLoad={() => setIsLoaded(true)}
          alt={item.name}
          className={cn(
            'w-full aspect-video object-cover object-center transition-opacity duration-200',
            isLoaded ? 'opacity-100' : 'opacity-0'
          )}
          src={item.thumbnailUrl}
          width={160}
          height={90}
        />
        {/* Duration overlay */}
        <span className='absolute bottom-1 right-1 flex items-center gap-1 px-2 py-1 bg-black/70 text-white text-xs font-medium rounded'>
          {isDocument ? item.extension.toUpperCase() : item.duration}
        </span>
        {/* Play hover */}
        <div className='absolute inset-0 flex items-center justify-center bg-black/0 transition-all duration-150 group-hover:bg-black/30'>
          <div className='w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white opacity-0 scale-75 transition-all duration-150 group-hover:opacity-100 group-hover:scale-100'>
            {isDocument ? <Eye size={14} /> : <Play size={14} fill='currentColor' />}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className='flex-1 min-w-0 flex flex-col gap-1 text-left'>
        <div className='flex items-start gap-2'>
          <h3 className='font-semibold text-foreground text-sm leading-snug line-clamp-1 group-hover:text-primary transition-colors'>
            {sanitizeFileName(item.name)}
          </h3>
          {isNew && (
            <span className='flex-shrink-0 px-2 py-1 bg-destructive text-white text-xs font-bold uppercase rounded'>
              NEU
            </span>
          )}
        </div>
        <div className='flex items-center gap-4 text-xs text-muted-foreground'>
          <span className='flex items-center gap-1'>
            <Calendar size={12} />
            {formatDate(item.createdDate)}
          </span>
          <span className='flex items-center gap-1'>
            {isDocument ? <FileText size={12} /> : <Play size={12} />}
            {isDocument ? 'Dokument' : 'Video'}
          </span>
          <span className='truncate'>{item.category}</span>
        </div>
      </div>
    </Button>
  )
}

// ============================================
// Main Component
// ============================================

/**
 * VideoCard - Video/Document card for media catalog
 *
 * Displays video or document with thumbnail, badges and metadata.
 * Supports grid and list view modes.
 *
 * @example
 * ```tsx
 * <VideoCard item={videoData} onClick={handleVideoClick} viewMode="grid" />
 * ```
 */
function VideoCard({ item, onClick, viewMode = 'grid' }: VideoCardProps): React.JSX.Element {
  if (viewMode === 'list') {
    return <VideoCardList item={item} onClick={onClick} />
  }
  return <VideoCardGrid item={item} onClick={onClick} />
}

VideoCard.displayName = 'VideoCard'

export { VideoCard }
