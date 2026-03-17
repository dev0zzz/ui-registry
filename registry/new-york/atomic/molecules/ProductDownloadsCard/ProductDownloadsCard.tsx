'use client'

import { FileText } from 'lucide-react'
import { SpiralSpinner } from '@/components/atomic/atoms/SpiralSpinner'

// ============================================
// Types
// ============================================

export interface DownloadItem {
  type: string
  url: string
}

export interface ProductDownloadsCardProps {
  /** Download items to display */
  downloads?: DownloadItem[] | null
  /** Whether data is loading */
  isLoading?: boolean
}

// ============================================
// Component
// ============================================

/**
 * ProductDownloadsCard - Displays product documents and PDF downloads
 *
 * Pure presentational component for showing download links.
 * Used inline within other cards (not as standalone card).
 *
 * @example
 * ```tsx
 * <ProductDownloadsCard
 *   downloads={[{ type: 'Datenblatt', url: 'https://...' }]}
 *   isLoading={false}
 * />
 * ```
 */
export function ProductDownloadsCard({ downloads, isLoading = false }: ProductDownloadsCardProps) {
  if (isLoading) {
    return (
      <div className='flex items-center justify-center h-16'>
        <SpiralSpinner size='default' />
      </div>
    )
  }
  if (!downloads || downloads.length === 0) return null

  return (
    <div className='space-y-1'>
      {downloads.map((download, index) => (
        <div key={index} className='flex justify-between text-xs'>
          <span className='text-muted-foreground'>{download.type}</span>
          <a
            href={download.url}
            target='_blank'
            rel='noopener noreferrer'
            download
            className='text-primary hover:underline inline-flex items-center gap-1'
          >
            <FileText className='h-3 w-3' />
          </a>
        </div>
      ))}
    </div>
  )
}

ProductDownloadsCard.displayName = 'ProductDownloadsCard'
