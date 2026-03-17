/**
 * UnifiedSearch Types
 *
 * Foundation types for the UnifiedSearch organism.
 * Entity types and colors are imported from the EntityIcon atom.
 */

import type { SearchEntityType } from '@/components/atomic/atoms/EntityIcon'

// Re-export for convenience
export type { SearchEntityType }

// ============================================
// Search Filter
// ============================================

/**
 * A selected filter/chip in the search
 */
export interface SearchFilter {
  /** Unique identifier for this filter */
  id: string
  /** Entity type of the filter */
  entityType: SearchEntityType
  /** Display label (e.g., customer name) */
  label: string
  /** Secondary label (e.g., customer number) */
  sublabel?: string
  /** Image URL (e.g., product image) */
  image?: string
  /** Original data from API for navigation */
  originalData?: unknown
}

// ============================================
// Search Result
// ============================================

/**
 * A single search result item
 */
export interface SearchResult {
  /** Unique identifier */
  id: string
  /** Main display text */
  title: string
  /** Secondary text (e.g., ID, code) */
  subtitle?: string
  /** Additional description (e.g., location) */
  description?: string
  /** Image URL */
  image?: string
  /** Entity type for styling and navigation */
  entityType: SearchEntityType
  /** Optional badge text (e.g., "ADM 1234") */
  badge?: string
  /** Entity type for badge styling (icon + colors), if different from result entityType */
  badgeEntityType?: SearchEntityType
  /** Highlighted title from Meilisearch (contains <mark> tags) */
  titleHighlighted?: string
  /** Highlighted subtitle from Meilisearch (contains <mark> tags) */
  subtitleHighlighted?: string
  /** Highlighted description from Meilisearch (contains <mark> tags) */
  descriptionHighlighted?: string
  /** Secondary badge text (e.g., ADM code for customers) */
  secondaryBadge?: string
  /** Entity type for secondary badge styling */
  secondaryBadgeEntityType?: SearchEntityType
  /** Current year gross income (for customer revenue badge) */
  currentYearIncome?: number
  /** Last year gross income (for customer revenue badge) */
  lastYearIncome?: number
}

/**
 * Search results grouped by entity type
 */
export type GroupedSearchResults = Partial<Record<SearchEntityType, SearchResult[]>>

// ============================================
// Entity Configuration
// ============================================

/**
 * Configuration for a searchable entity type.
 * Icons and colors come from EntityIcon atom.
 */
export interface EntityConfig {
  /** Entity type identifier */
  type: SearchEntityType
  /** Singular label (e.g., 'Kunde') */
  label: string
  /** Plural label (e.g., 'Kunden') */
  labelPlural: string

  // Search
  /** Search function - returns results for a query */
  searchFn: (query: string, signal?: AbortSignal) => Promise<SearchResult[]>
  /** Minimum characters before search triggers */
  minSearchLength: number
  /** Whether data is preloaded (ADM/IDM) */
  preloaded?: boolean

  // Display
  /** Extract title from raw API data */
  getTitle: (item: unknown) => string
  /** Extract subtitle from raw API data */
  getSubtitle?: (item: unknown) => string | undefined
  /** Extract description from raw API data */
  getDescription?: (item: unknown) => string | undefined
  /** Extract image URL from raw API data */
  getImage?: (item: unknown) => string | undefined

  // Navigation
  /** Route to detail page */
  detailRoute?: (id: string) => string
  /** Route to table/grid page */
  tableRoute?: string
  /** Column to filter in grid */
  tableColumn?: string
}

// ============================================
// Search Preset
// ============================================

/**
 * A preset configuration for common search scenarios
 */
export interface SearchPreset {
  /** Preset identifier */
  id: string
  /** Display name */
  label: string
  /** Entity types included in this preset */
  entities: SearchEntityType[]
}

// ============================================
// Unified Search State
// ============================================

/**
 * State for the unified search
 */
export interface UnifiedSearchState {
  /** Current search query */
  searchText: string
  /** Active filters (selected items) */
  filters: SearchFilter[]
  /** Grouped search results */
  results: GroupedSearchResults
  /** Loading state */
  isLoading: boolean
  /** Dropdown open state */
  isOpen: boolean
  /** Selected index for keyboard navigation */
  selectedIndex: number
  /** Error state */
  error: Error | null
}

// ============================================
// Unified Search Props
// ============================================

/**
 * Display mode for UnifiedSearch
 */
export type UnifiedSearchMode = 'inline' | 'popover' | 'command'

/**
 * Props for the UnifiedSearch component
 */
export interface UnifiedSearchProps {
  /** Custom class name */
  className?: string
  /** Display mode */
  mode?: UnifiedSearchMode
  /** Preset to use (e.g., 'sidebar', 'customer') */
  preset?: string
  /** Specific entity types to enable (overrides preset) */
  enabledEntities?: SearchEntityType[]
  /** Locked entities that cannot be removed */
  lockedFilters?: SearchFilter[]
  /** Placeholder text */
  placeholder?: string
  /** Debounce delay in ms */
  debounceMs?: number
  /** Minimum search length */
  minSearchLength?: number
  /** Show keyboard shortcut hint */
  showShortcut?: boolean
  /** Size variant */
  size?: 'sm' | 'default' | 'lg'
  /** Max results per entity group */
  maxResultsPerGroup?: number
  /** Show free text search option */
  showFreeText?: boolean
  /** Show table search options */
  showTableSearch?: boolean
  /** Show filter chips below search input */
  showFilterChips?: boolean
  /** Show entity indicators inside the search bar */
  showEntityIndicators?: boolean
  /** Show text labels for entity buttons in filter chips */
  showEntityButtonLabels?: boolean
  /** Disabled state */
  disabled?: boolean
  /** Use mock data instead of API (for Storybook) */
  useMockData?: boolean
  /** Auto focus on mount */
  autoFocus?: boolean
  /** Show only icons without labels for entity indicators */
  compactLabels?: boolean
  /** Where to render entity indicators: 'overlay' (inside input) or 'right' (in right column) */
  entityIndicatorPosition?: 'overlay' | 'right'
  /** Content to render on the right side of the search bar (e.g., chips, navigation) */
  rightContent?: React.ReactNode
  // Controlled mode
  /** Controlled filters value */
  filters?: SearchFilter[]
  /** Callback when filters change */
  onFiltersChange?: (filters: SearchFilter[]) => void
  /** Callback when a result is selected */
  onSelect?: (result: SearchResult) => void
  /** Callback when free text search is triggered */
  onFreeTextSearch?: (query: string) => void
  /** Callback when table search is triggered */
  onTableSearch?: (entityType: SearchEntityType, query: string) => void

  // Ref
  ref?: React.Ref<HTMLDivElement>
}

// ============================================
// Hook Return Types
// ============================================

/**
 * Return type for useSearchResults hook
 */
export interface UseSearchResultsReturn {
  results: GroupedSearchResults
  isLoading: boolean
  error: Error | null
  estimatedTotalHits: Partial<Record<SearchEntityType, number>>
}

/**
 * Return type for useKeyboardNavigation hook
 */
export interface UseKeyboardNavigationReturn {
  selectedIndex: number
  handleKeyDown: (e: React.KeyboardEvent) => void
  resetSelection: () => void
}

/**
 * Return type for useUnifiedSearch hook
 */
export interface UseUnifiedSearchReturn {
  // State
  searchText: string
  setSearchText: (text: string) => void
  filters: SearchFilter[]
  results: GroupedSearchResults
  isLoading: boolean
  isOpen: boolean
  selectedIndex: number
  error: Error | null
  estimatedTotalHits: Partial<Record<SearchEntityType, number>>
  activeEntityFilter: SearchEntityType | null

  // Actions
  addFilter: (filter: SearchFilter) => void
  removeFilter: (id: string) => void
  clearFilters: () => void
  openResults: () => void
  closeResults: () => void
  handleKeyDown: (e: React.KeyboardEvent) => void
  handleSelect: (result: SearchResult) => void
  setActiveEntityFilter: (entity: SearchEntityType | null) => void

  // Recent searches
  recentSearches: string[]
  removeRecentSearch: (query: string) => void

  // Refs
  inputRef: React.RefObject<HTMLInputElement | null>
  resultsRef: React.RefObject<HTMLDivElement | null>
}

// ============================================
// Flat Item for Keyboard Navigation
// ============================================

/**
 * A flattened item for keyboard navigation
 */
export type FlatNavigationItem =
  | { type: 'freeText'; value: string }
  | { type: 'tableSearch'; entityType: SearchEntityType }
  | { type: 'result'; result: SearchResult }
