import type * as React from 'react'
import type { IconTabItem } from '@/components/atomic/molecules/IconTabs'
import type { ProductStatusBadgesProps } from '@/components/atomic/molecules/ProductStatusBadges'
import type { SearchEntityType, SearchFilter } from '@/components/atomic/organisms/UnifiedSearch'
import type { EntityIcon } from '@/components/atomic/atoms/EntityIcon'

// ============================================
// Config Objects for ProductDetailTemplate
// ============================================
// These config objects group related props together, reducing the 48 flat props
// to ~12 top-level props for better maintainability and readability.
// ============================================

/**
 * Browser history navigation configuration.
 * Controls back/forward/refresh functionality.
 */
export interface BrowserNavigationConfig {
  /** Callback when back is clicked (browser history) */
  onBack?: () => void
  /** Callback when forward is clicked (browser history) */
  onForward?: () => void
  /** Callback when refresh is clicked */
  onRefresh?: () => void
  /** Whether back navigation is available */
  canGoBack?: boolean
  /** Whether forward navigation is available */
  canGoForward?: boolean
  /** Loading state for refresh */
  isRefreshing?: boolean
}

/**
 * Entity-level navigation configuration.
 * Controls previous/next entity navigation (e.g., Artikel < >).
 */
export interface EntityNavigationConfig {
  /** Whether the entity has a previous item */
  hasPrevious?: boolean
  /** Whether the entity has a next item */
  hasNext?: boolean
  /** Callback for navigating to previous entity */
  onPrevious?: () => void
  /** Callback for navigating to next entity */
  onNext?: () => void
}

/**
 * UnifiedSearch configuration.
 * Controls the search bar, filters, and selection behavior.
 */
export interface SearchConfig {
  /** Custom search component (replaces default UnifiedSearch) */
  searchSlot?: React.ReactNode
  /** UnifiedSearch preset (e.g., 'product-detail') */
  preset?: string
  /** UnifiedSearch enabled entities */
  entities?: SearchEntityType[]
  /** Current search filters (controlled) */
  filters?: SearchFilter[]
  /** Locked search filters that cannot be removed */
  lockedFilters?: SearchFilter[]
  /** Callback when search filters change */
  onFiltersChange?: (filters: SearchFilter[]) => void
  /** Callback when a search result is selected */
  onSelect?: (result: unknown) => void
}

/**
 * Quick info item for the info bar below the header.
 */
export interface ProductQuickInfoItem {
  /** Label/header for the info item */
  label: string
  /** Value content (string or ReactNode for custom rendering) */
  value: React.ReactNode
  /** Click handler for the item */
  onClick?: () => void
  /** Minimum width class (e.g., 'min-w-32') */
  minWidth?: string
  /** Whether to prevent truncation for this cell */
  noTruncate?: boolean
  /** Fixed width class (e.g., 'w-14') - disables flex-grow */
  fixedWidth?: string
  /** Flex-grow factor (default: 1). Use 2 for wider columns. */
  flexGrow?: number
}

/**
 * Hero section configuration.
 * Controls the product image, title, status, and quick info display.
 */
export interface HeroConfig {
  /** Product image URL */
  imageUrl?: string
  /** Additional product images for gallery */
  images?: string[]
  /** Hide image/hero section entirely (e.g., for customers) */
  hideImage?: boolean
  /** Hide title and subtitle (e.g., for customers where info is in QuickInfoBar) */
  hideTitle?: boolean
  /**
   * Hide the Hero Section entirely (for grid tabs where entity info is in SmartGrid header).
   * When true, only the header with tabs/search is shown, giving more vertical space for grids.
   */
  hidden?: boolean
  /**
   * Compact Hero layout (like SmartGridEntityHeader).
   * - 48px image
   * - Smaller text (text-sm title, text-xs subtitle)
   * - quickInfoContent as inline badges next to title
   * @default false
   */
  compact?: boolean
  /**
   * Custom slot for image in compact hero mode.
   * When provided, this replaces the default ProductImage/EntityIcon.
   */
  compactImageSlot?: React.ReactNode
  /**
   * Entity type for compact hero icon fallback.
   * When no image is provided, displays an EntityIcon of this type.
   * @default 'product'
   */
  compactEntityType?: Parameters<typeof EntityIcon>[0]['entityType']
  /** Product status props for badges */
  statusProps?: ProductStatusBadgesProps
  /** Action buttons for the header (e.g., History, Notes) */
  actions?: React.ReactNode
  /** Quick info items to display below the header (array format) */
  quickInfoItems?: ProductQuickInfoItem[]
  /**
   * Quick info content as ReactNode (chip-based format).
   * When provided, this takes precedence over quickInfoItems.
   * Use this for chip-based layouts (InfoChip, EmployeeInfoChipWithData, etc.)
   */
  quickInfoContent?: React.ReactNode
}

/**
 * Product identity configuration.
 * Core product information displayed in the template.
 */
export interface ProductIdentityConfig {
  /** Product ID */
  id: string
  /** Product name/title */
  name: string
  /** Artikelbezeichnung 1 (shown as badge above title start) */
  ab1?: string
  /** Artikelbezeichnung 2 (shown as badge above second part) */
  ab2?: string
  /** Product subtitle (e.g., additional designation) */
  subtitle?: string
  /** Article number display */
  articleNumber: string
}

/**
 * Sidebar configuration.
 * Controls the mobile slide-in sidebar.
 */
export interface SidebarConfig {
  /** Sidebar content for mobile slide-in */
  content?: React.ReactNode
  /** Sidebar title */
  title?: string
  /** Whether to show the sidebar toggle button (mobile) */
  showToggle?: boolean
}

/**
 * Tabs configuration.
 * Controls the tab bar in the header.
 */
export interface TabsConfig {
  /** Tab items for the header */
  items: IconTabItem[]
  /** Active tab ID */
  activeId?: string
  /** Callback when tab changes */
  onChange?: (tabId: string) => void
}

/**
 * Styling configuration.
 * Controls padding, class names, and visual options.
 */
export interface StylingConfig {
  /** Content padding variant */
  padding?: 'none' | 'sm' | 'default' | 'lg'
  /** Additional class name for the root element */
  className?: string
  /** Content area class name */
  contentClassName?: string
  /** Hide sidebar trigger in header */
  hideSidebarTrigger?: boolean
}
