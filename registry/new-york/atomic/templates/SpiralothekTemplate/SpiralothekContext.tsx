'use client'

import * as React from 'react'
import { createContext, useContext, useState, useMemo } from 'react'
import { sanitizeFileName, isDocumentFile, isVideoNew } from '@/components/atomic/molecules/VideoCard'
import type { VideoCategory, VideoData, ViewMode, SortOption, FilterType, FilterCounts } from '@/types/spiralothek'

// ============================================
// Types
// ============================================

interface SpiralothekContextValue {
  // Categories (set by content component after data loads)
  categories: VideoCategory[]
  setCategories: (categories: VideoCategory[]) => void

  // Selection state
  selectedCategory: string
  setSelectedCategory: (category: string) => void
  selectedSubCategory: string | undefined
  setSelectedSubCategory: (subCategory: string | undefined) => void
  selectedVideo: VideoData | undefined
  setSelectedVideo: (video: VideoData | undefined) => void

  // UI state
  searchQuery: string
  setSearchQuery: (query: string) => void
  activeFilter: FilterType
  setActiveFilter: (filter: FilterType) => void
  viewMode: ViewMode
  setViewMode: (mode: ViewMode) => void
  sortOption: SortOption
  setSortOption: (option: SortOption) => void

  // Computed values
  filterCounts: FilterCounts
  filteredVideos: VideoData[]
}

// ============================================
// Helpers
// ============================================

function getAllVideos(categories: VideoCategory[]): VideoData[] {
  return categories.flatMap((cat) => [
    ...(cat.videos ?? []),
    ...(cat.subCategories?.flatMap((sub) => sub.videos ?? []) ?? [])
  ])
}

function getVideosForCategory(
  categories: VideoCategory[],
  categoryName: string,
  subCategoryName?: string
): VideoData[] {
  if (!categoryName) {
    return getAllVideos(categories)
  }

  const category = categories.find((c) => c.category === categoryName)
  if (!category) return []

  if (subCategoryName) {
    const subCategory = category.subCategories?.find((s) => s.category === subCategoryName)
    return subCategory?.videos ?? []
  }

  return [...(category.videos ?? []), ...(category.subCategories?.flatMap((sub) => sub.videos ?? []) ?? [])]
}

// ============================================
// Context
// ============================================

const SpiralothekContext = createContext<SpiralothekContextValue | null>(null)

export function useSpiralothekContext(): SpiralothekContextValue {
  const context = useContext(SpiralothekContext)
  if (!context) {
    throw new Error('useSpiralothekContext must be used within SpiralothekProvider')
  }
  return context
}

// ============================================
// Provider
// ============================================

interface SpiralothekProviderProps {
  children: React.ReactNode
  initialCategory?: string
  initialSubCategory?: string
}

export function SpiralothekProvider({
  children,
  initialCategory = '',
  initialSubCategory
}: SpiralothekProviderProps): React.JSX.Element {
  // Categories (set by content component)
  const [categories, setCategories] = useState<VideoCategory[]>([])

  // Selection state
  const [selectedCategory, setSelectedCategory] = useState(initialCategory)
  const [selectedSubCategory, setSelectedSubCategory] = useState<string | undefined>(initialSubCategory)
  const [selectedVideo, setSelectedVideo] = useState<VideoData | undefined>(undefined)

  // UI state
  const [searchQuery, setSearchQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState<FilterType>('all')
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [sortOption, setSortOption] = useState<SortOption>('date-desc')

  // Calculate filter counts
  const filterCounts: FilterCounts = useMemo(() => {
    const baseVideos = getVideosForCategory(categories, selectedCategory, selectedSubCategory)
    const searchFiltered = searchQuery
      ? baseVideos.filter((v) => sanitizeFileName(v.name).toLowerCase().includes(searchQuery.toLowerCase()))
      : baseVideos

    return {
      all: searchFiltered.length,
      video: searchFiltered.filter((v) => !isDocumentFile(v.name)).length,
      document: searchFiltered.filter((v) => isDocumentFile(v.name)).length,
      new: searchFiltered.filter((v) => isVideoNew(new Date(v.createdDate))).length
    }
  }, [categories, selectedCategory, selectedSubCategory, searchQuery])

  // Filter and sort videos
  const filteredVideos = useMemo(() => {
    let videos = getVideosForCategory(categories, selectedCategory, selectedSubCategory)

    // Apply search filter
    if (searchQuery) {
      videos = videos.filter((v) => sanitizeFileName(v.name).toLowerCase().includes(searchQuery.toLowerCase()))
    }

    // Apply type filter
    switch (activeFilter) {
      case 'video':
        videos = videos.filter((v) => !isDocumentFile(v.name))
        break
      case 'document':
        videos = videos.filter((v) => isDocumentFile(v.name))
        break
      case 'new':
        videos = videos.filter((v) => isVideoNew(new Date(v.createdDate)))
        break
    }

    // Apply sorting
    videos = [...videos].sort((a, b) => {
      switch (sortOption) {
        case 'date-desc':
          return new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime()
        case 'date-asc':
          return new Date(a.createdDate).getTime() - new Date(b.createdDate).getTime()
        case 'name-asc':
          return sanitizeFileName(a.name).localeCompare(sanitizeFileName(b.name), 'de')
        case 'name-desc':
          return sanitizeFileName(b.name).localeCompare(sanitizeFileName(a.name), 'de')
        default:
          return 0
      }
    })

    return videos
  }, [categories, selectedCategory, selectedSubCategory, searchQuery, activeFilter, sortOption])

  const value = useMemo<SpiralothekContextValue>(
    () => ({
      categories,
      setCategories,
      selectedCategory,
      setSelectedCategory,
      selectedSubCategory,
      setSelectedSubCategory,
      selectedVideo,
      setSelectedVideo,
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
    }),
    [
      categories,
      selectedCategory,
      selectedSubCategory,
      selectedVideo,
      searchQuery,
      activeFilter,
      viewMode,
      sortOption,
      filterCounts,
      filteredVideos
    ]
  )

  return <SpiralothekContext.Provider value={value}>{children}</SpiralothekContext.Provider>
}
