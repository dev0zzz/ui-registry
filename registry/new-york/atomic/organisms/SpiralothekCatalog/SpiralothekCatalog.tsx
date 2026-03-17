'use client'

import * as React from 'react'
import { useCallback } from 'react'
import Link from 'next/link'
import {
  Video,
  FileSearch,
  Download,
  FolderOpen,
  X,
  MoreHorizontal,
  LayoutGrid,
  List,
  ArrowUpDown,
  ChevronRight,
  Calendar,
  Type,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/atomic/atoms/Button'
import { Tooltip } from '@/components/atomic/atoms/Tooltip'
import { VideoCard, sanitizeFileName } from '@/components/atomic/molecules/VideoCard'
import { CategoryTree } from '@/components/atomic/molecules/CategoryTree'
import { MediaSearch } from '@/components/atomic/molecules/MediaSearch'
import { MediaFilterChips } from '@/components/atomic/molecules/MediaFilterChips'
import { ScrollArea } from '@/components/atomic/atoms/ScrollArea'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/atomic/atoms/DropdownMenu'
import { useSpiralothekContext } from '@/components/atomic/templates/SpiralothekTemplate/SpiralothekContext'
import type { VideoCategory, VideoData, SortOption } from '@/types/spiralothek'

// ============================================
// Constants
// ============================================

const sortOptions: { key: SortOption; label: string; icon: typeof Calendar }[] = [
  { key: 'date-desc', label: 'Neueste zuerst', icon: Calendar },
  { key: 'date-asc', label: 'Älteste zuerst', icon: Calendar },
  { key: 'name-asc', label: 'Name (A-Z)', icon: Type },
  { key: 'name-desc', label: 'Name (Z-A)', icon: Type }
]

// ============================================
// Types
// ============================================

/** Props for SpiralothekCatalog */
export interface SpiralothekCatalogProps {
  /** Categories with videos from SharePoint */
  categories: VideoCategory[]
  /** Callback when category/subcategory is selected (parent handles URL updates) */
  onCategorySelect: (category: string, subCategory?: string) => void
  /** Callback when video is selected (parent handles URL updates) */
  onVideoSelect: (video: VideoData) => void
  /** Callback when video is cleared/closed (parent handles URL updates) */
  onVideoClear: () => void
}

// ============================================
// Component
// ============================================

/**
 * SpiralothekCatalog - Main catalog component for Spiralothek
 *
 * Media browser with category sidebar and video grid/list.
 * Uses SpiralothekContext for search, filter, view mode, and sort state.
 *
 * @example
 * ```tsx
 * <SpiralothekCatalog
 *   categories={categories}
 *   onCategorySelect={handleCategorySelect}
 *   onVideoSelect={handleVideoSelect}
 *   onVideoClear={handleVideoClear}
 * />
 * ```
 */
function SpiralothekCatalog({
  categories,
  onCategorySelect,
  onVideoSelect,
  onVideoClear
}: SpiralothekCatalogProps): React.JSX.Element {
  const {
    selectedCategory,
    selectedSubCategory,
    selectedVideo,
    searchQuery,
    setSearchQuery,
    activeFilter,
    setActiveFilter,
    viewMode,
    setViewMode,
    sortOption,
    setSortOption,
    filterCounts,
    filteredVideos
  } = useSpiralothekContext()

  // Handle video click - simply call parent callback
  const handleVideoClick = useCallback(
    (video: VideoData): void => {
      onVideoSelect(video)
    },
    [onVideoSelect]
  )

  return (
    <div className='flex flex-col h-full rounded-lg border bg-card overflow-hidden'>
      {/* Toolbar - styled like DataGridToolbar */}
      <div className='flex items-center gap-3 px-4 py-3 border-b bg-muted/30 shrink-0'>
        {/* Search */}
        <div className='flex-1 max-w-sm'>
          <MediaSearch value={searchQuery} onChange={setSearchQuery} />
        </div>

        {/* Filter Chips */}
        <MediaFilterChips activeFilter={activeFilter} onFilterChange={setActiveFilter} counts={filterCounts} />

        {/* Spacer */}
        <div className='flex-1' />

        {/* Result Count */}
        <span className='text-xs text-muted-foreground tabular-nums whitespace-nowrap'>
          {filteredVideos.length} Ergebnis{filteredVideos.length !== 1 ? 'se' : ''}
        </span>

        {/* View Toggle */}
        <Tooltip content='Ansicht wechseln'>
          <div className='flex items-center border rounded-md overflow-hidden'>
            <Button
              size='icon'
              variant={viewMode === 'grid' ? 'default' : 'ghost'}
              onClick={() => setViewMode('grid')}
              className={cn('rounded-none h-8 w-8', viewMode !== 'grid' && 'text-muted-foreground')}
              aria-label='Grid-Ansicht'
            >
              <LayoutGrid className='h-4 w-4' />
            </Button>
            <Button
              size='icon'
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              onClick={() => setViewMode('list')}
              className={cn('rounded-none h-8 w-8', viewMode !== 'list' && 'text-muted-foreground')}
              aria-label='Listen-Ansicht'
            >
              <List className='h-4 w-4' />
            </Button>
          </div>
        </Tooltip>

        {/* Sort Dropdown */}
        <DropdownMenu>
          <Tooltip content='Sortierung'>
            <DropdownMenuTrigger asChild>
              <Button size='sm' variant='outline' className='h-8 gap-2'>
                <ArrowUpDown className='h-4 w-4' />
                <span className='hidden sm:inline'>{sortOptions.find((opt) => opt.key === sortOption)?.label}</span>
                <ChevronRight className='h-3 w-3 rotate-90 opacity-50' />
              </Button>
            </DropdownMenuTrigger>
          </Tooltip>
          <DropdownMenuContent align='end'>
            {sortOptions.map((opt) => (
              <DropdownMenuItem
                key={opt.key}
                onClick={() => setSortOption(opt.key)}
                className={cn(sortOption === opt.key && 'bg-accent')}
              >
                <opt.icon className='h-4 w-4 mr-2 text-muted-foreground' />
                {opt.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Main Content */}
      <div className='flex-1 flex min-h-0'>
        {/* Sidebar - CategoryTree has its own overflow-y-auto, no ScrollArea needed */}
        <div className='w-72 border-r flex flex-col min-h-0 overflow-hidden'>
          <div className='flex-1 min-h-0 p-4'>
            <CategoryTree
              categories={categories}
              selectedCategory={selectedCategory}
              selectedSubCategory={selectedSubCategory}
              onCategorySelect={onCategorySelect}
            />
          </div>
        </div>

        {/* Content Area */}
        <div className='flex-1 flex flex-col min-w-0 min-h-0'>
          {selectedVideo ? (
            /* Video Player - no scroll needed */
            <div className='p-4'>
              <div className='relative h-fit w-full rounded-xl overflow-hidden bg-black'>
                <iframe
                  title={sanitizeFileName(selectedVideo.name)}
                  src={selectedVideo.url}
                  allowFullScreen
                  className='aspect-video w-full'
                />
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant='ghost'
                      size='sm'
                      className='absolute z-10 top-3 right-3 bg-black/50 backdrop-blur-sm text-white hover:bg-black/70'
                    >
                      <MoreHorizontal className='h-4 w-4' />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align='end'>
                    <DropdownMenuItem asChild>
                      <Link href={selectedVideo.downloadUrl} prefetch={false} download={selectedVideo.name} target='_blank'>
                        <Download className='h-4 w-4 mr-2 text-primary' />
                        Herunterladen
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href={selectedVideo.url} prefetch={false} target='_blank'>
                        <FolderOpen className='h-4 w-4 mr-2 text-primary' />
                        In SharePoint öffnen
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={onVideoClear} className='text-destructive focus:text-destructive'>
                      <X className='h-4 w-4 mr-2' />
                      Schließen
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ) : (
            /* Video Grid/List - with scroll */
            <ScrollArea size='full' className='flex-1 min-h-0'>
              <div className='p-4'>
                {filteredVideos.length > 0 ? (
                  <div
                    className={cn(
                      viewMode === 'grid'
                        ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4'
                        : 'flex flex-col gap-2'
                    )}
                  >
                    {filteredVideos.map((item) => (
                      <VideoCard key={item.id} item={item} onClick={handleVideoClick} viewMode={viewMode} />
                    ))}
                  </div>
                ) : (
                  /* Empty State */
                  <div className='w-full h-64 flex flex-col items-center justify-center gap-4 text-muted-foreground'>
                    {searchQuery ? (
                      <>
                        <FileSearch className='h-12 w-12' strokeWidth={1.5} />
                        <div className='text-center'>
                          <p className='text-lg font-medium text-foreground'>Keine Ergebnisse gefunden</p>
                          <p className='text-sm'>Versuche andere Suchbegriffe oder Filter</p>
                        </div>
                      </>
                    ) : (
                      <>
                        <Video className='h-12 w-12' strokeWidth={1.5} />
                        <p className='text-lg font-medium'>Keine Videos in dieser Kategorie</p>
                      </>
                    )}
                  </div>
                )}
              </div>
            </ScrollArea>
          )}
        </div>
      </div>
    </div>
  )
}

SpiralothekCatalog.displayName = 'SpiralothekCatalog'

export { SpiralothekCatalog }
