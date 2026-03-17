'use client'

import * as React from 'react'
import { Suspense, useCallback, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useSuspenseQuery } from '@tanstack/react-query'
import { PageShell } from '@/components/atomic/templates/PageShell'
import { useNavigationHistory } from '@/hooks/useNavigationHistory'
import { SpiralothekCatalog } from '@/components/atomic/organisms/SpiralothekCatalog'
import { SpiralSpinner } from '@/components/atomic/atoms/SpiralSpinner'
import { SpiralothekProvider, useSpiralothekContext } from './SpiralothekContext'
import { fetchSpiralothekCategories } from './utils/fetchCategories'
import type { VideoData, VideoCategory } from '@/types/spiralothek'

// ============================================
// Helpers
// ============================================

/** Get all videos from all categories and subcategories */
function getAllVideos(categories: VideoCategory[]): VideoData[] {
  return categories.flatMap((cat) => [
    ...(cat.videos ?? []),
    ...(cat.subCategories?.flatMap((sub) => sub.videos ?? []) ?? [])
  ])
}

// ============================================
// Loading Component
// ============================================

function SpiralothekLoading(): React.JSX.Element {
  return (
    <div className='h-full flex items-center justify-center'>
      <SpiralSpinner size='2xl' />
    </div>
  )
}

// ============================================
// Content Component (with Suspense data fetching)
// ============================================

function SpiralothekContent(): React.JSX.Element {
  const router = useRouter()
  const searchParams = useSearchParams()

  const {
    setCategories,
    selectedCategory,
    setSelectedCategory,
    selectedSubCategory,
    setSelectedSubCategory,
    selectedVideo: _selectedVideo,
    setSelectedVideo
  } = useSpiralothekContext()

  const { data: categories } = useSuspenseQuery({
    queryKey: ['spiralothek'],
    queryFn: fetchSpiralothekCategories
  })

  // Sync categories to context when data loads
  useEffect(() => {
    if (categories) {
      setCategories(categories)
    }
  }, [categories, setCategories])

  // Initialize selection from URL
  useEffect(() => {
    const categoryParam = searchParams.get('category')
    const subParam = searchParams.get('sub')
    const videoParam = searchParams.get('video')

    if (categoryParam !== null) {
      setSelectedCategory(categoryParam)
    }
    if (subParam !== null) {
      setSelectedSubCategory(subParam)
    }
    if (videoParam && categories) {
      const foundVideo = getAllVideos(categories).find((v) => v.name === videoParam)
      setSelectedVideo(foundVideo)
    }
  }, [searchParams, categories, setSelectedCategory, setSelectedSubCategory, setSelectedVideo])

  // Handlers for catalog
  const handleCategorySelect = useCallback(
    (category: string, subCategory?: string) => {
      setSelectedCategory(category)
      setSelectedSubCategory(subCategory)
      setSelectedVideo(undefined)

      // Update URL
      const params = new URLSearchParams()
      if (category) params.set('category', category)
      if (subCategory) params.set('sub', subCategory)
      router.push(`/spiralothek${params.toString() ? '?' + params.toString() : ''}`)
    },
    [router, setSelectedCategory, setSelectedSubCategory, setSelectedVideo]
  )

  const handleVideoSelect = useCallback(
    (video: VideoData) => {
      setSelectedVideo(video)

      // Update URL
      const params = new URLSearchParams()
      if (selectedCategory) params.set('category', selectedCategory)
      if (selectedSubCategory) params.set('sub', selectedSubCategory)
      params.set('video', video.name)
      router.push(`/spiralothek?${params.toString()}`)
    },
    [router, selectedCategory, selectedSubCategory, setSelectedVideo]
  )

  const handleVideoClear = useCallback(() => {
    setSelectedVideo(undefined)

    // Update URL
    const params = new URLSearchParams()
    if (selectedCategory) params.set('category', selectedCategory)
    if (selectedSubCategory) params.set('sub', selectedSubCategory)
    router.replace(`/spiralothek${params.toString() ? '?' + params.toString() : ''}`)
  }, [router, selectedCategory, selectedSubCategory, setSelectedVideo])

  return (
    <SpiralothekCatalog
      categories={categories ?? []}
      onCategorySelect={handleCategorySelect}
      onVideoSelect={handleVideoSelect}
      onVideoClear={handleVideoClear}
    />
  )
}

// ============================================
// Main Component
// ============================================

/**
 * SpiralothekPage - Main page for Spiralothek media catalog
 *
 * Video and document catalog with SharePoint integration.
 * Fetches categories from SharePoint via Microsoft Graph API.
 *
 * Features:
 * - Category sidebar navigation
 * - Search with debounce and Ctrl+K shortcut
 * - Filter chips (all/video/document/new)
 * - Grid/list view toggle
 * - Sorting options
 * - Video player with dropdown menu
 * - URL state synchronization
 *
 * @example
 * ```tsx
 * <SpiralothekPage />
 * ```
 */
function SpiralothekPage(): React.JSX.Element {
  // Navigation history hook for forward/back/refresh functionality
  const { canGoForward, goBack, goForward, refresh, isRefreshing } = useNavigationHistory()

  return (
    <SpiralothekProvider>
      <PageShell
        showSearch={false}
        headerSize='compact'
        onBack={goBack}
        onForward={goForward}
        onRefresh={refresh}
        isRefreshing={isRefreshing}
        canGoForward={canGoForward}
      >
        <Suspense fallback={<SpiralothekLoading />}>
          <SpiralothekContent />
        </Suspense>
      </PageShell>
    </SpiralothekProvider>
  )
}

SpiralothekPage.displayName = 'SpiralothekPage'

export { SpiralothekPage }
