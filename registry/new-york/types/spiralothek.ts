// ============================================
// Types for Spiralothek Media Catalog
// ============================================

/**
 * Video or document data from SharePoint
 */
export interface VideoData {
  id: string
  category: string
  name: string
  url: string
  thumbnailUrl: string
  fileType?: string
  createdDate: string
  duration: string
  extension: string
  downloadUrl: string
}

/**
 * Category with videos and optional subcategories
 */
export interface VideoCategory {
  category: string
  videos?: VideoData[]
  subCategories?: VideoCategory[]
  videoCount: string
}

/**
 * View mode for the catalog display
 */
export type ViewMode = 'grid' | 'list'

/**
 * Sort options for the catalog
 */
export type SortOption = 'date-desc' | 'date-asc' | 'name-asc' | 'name-desc'

/**
 * Filter types for media filtering
 */
export type FilterType = 'all' | 'video' | 'document' | 'new'

/**
 * Filter counts for each filter type
 */
export interface FilterCounts {
  all: number
  video: number
  document: number
  new: number
}
