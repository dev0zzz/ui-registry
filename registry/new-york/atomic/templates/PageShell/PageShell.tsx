'use client'

import * as React from 'react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTabUrlSync } from '@/hooks/useTabUrlSync'
import { cn } from '@/lib/utils'
import type { LucideIcon } from 'lucide-react'

// Organisms
import {
  PageHeader,
  type BreadcrumbItemConfig,
} from '@/components/atomic/organisms/PageHeader'
import { PageSubheader } from '@/components/atomic/organisms/PageSubheader'
import type { IconTabItem } from '@/components/atomic/molecules/IconTabs'
import type { SearchEntityType } from '@/types/entities'

// ============================================
// Inline URL Utility
// ============================================

function getUrlParam(name: string): string | null {
  if (typeof window === 'undefined') return null
  const urlParams = new URLSearchParams(window.location.search)
  return urlParams.get(name)
}

// ============================================
// Types
// ============================================

/**
 * Search state shared between PageShell and Grid components
 */
export interface PageShellSearchState {
  /** Free text search value */
  freeText: string
  /** Selected entity filters */
  filters: Record<string, unknown>
  /** Clear free text search */
  clearFreeText: () => void
  /** Clear all filters */
  clearFilters: () => void
}

/**
 * Tab configuration for PageShell with renderTabs pattern
 */
export interface PageShellTab {
  id: string
  label: string
  icon?: LucideIcon
  /** Entity type for automatic styling */
  entityType?: string
  /** Search preset for this tab */
  searchPreset?: string
  /** Permission resource required to view this tab */
  neededResource?: string
  /** Badge count */
  badge?: string | number
  /** Disable tab */
  disabled?: boolean
  /** Tab content */
  children?: React.ReactNode
  /** Whether to show tab */
  showTab?: boolean
}

/**
 * Render props for dynamic tab creation with toolbar registration
 */
export interface PageShellRenderProps {
  /**
   * Register toolbar content for a specific tab.
   * @example
   * children: <Grid onToolbarReady={registerToolbar('products')} />
   */
  registerToolbar: (tabId: string) => (toolbar: React.ReactNode) => void
  /** Currently active tab */
  activeTab: string
  /** Current search state */
  searchState: PageShellSearchState
}

export interface PageShellProps extends React.HTMLAttributes<HTMLDivElement> {
  ref?: React.Ref<HTMLDivElement>

  // === Header Props ===
  /** Breadcrumb path items */
  breadcrumbs?: BreadcrumbItemConfig[]
  /** Title fallback when no breadcrumbs */
  title?: string
  /** Show search field */
  showSearch?: boolean
  /** Search slot (rendered in header) */
  searchSlot?: React.ReactNode
  /** Hide navigation controls */
  hideNavigation?: boolean
  /** Sidebar trigger slot */
  sidebarTrigger?: React.ReactNode
  /** Header size */
  headerSize?: 'default' | 'compact'
  /** Custom content rendered in header (after navigation, before spacer) */
  headerContent?: React.ReactNode

  // === Navigation Props ===
  /** Callback when back is clicked */
  onBack?: () => void
  /** Callback when forward is clicked */
  onForward?: () => void
  /** Callback when refresh is clicked */
  onRefresh?: () => void
  /** Loading state for refresh button */
  isRefreshing?: boolean
  /** Whether back navigation is available */
  canGoBack?: boolean
  /** Whether forward navigation is available */
  canGoForward?: boolean

  // === Static Subheader Props ===
  /** Tab items (uses IconTabs) - for static tabs */
  tabs?: IconTabItem[]
  /** Currently active tab ID */
  activeTab?: string
  /** Default tab ID (uncontrolled) */
  defaultTab?: string
  /** Callback when tab changes */
  onTabChange?: (tabId: string) => void
  /** Show entity colors on tabs */
  showEntityColors?: boolean
  /** Icon-only mode for tabs */
  iconOnlyTabs?: boolean
  /** Static toolbar content */
  toolbar?: React.ReactNode
  /** Action buttons */
  actions?: React.ReactNode
  /** Hide subheader completely */
  hideSubheader?: boolean
  /** Subheader size */
  subheaderSize?: 'default' | 'compact'

  // === renderTabs Pattern ===
  /**
   * Render function for tabs with toolbar registration and search state.
   * Use this instead of `tabs` prop when grids need toolbar registration.
   */
  renderTabs?: (props: PageShellRenderProps) => PageShellTab[]

  /**
   * Permission check function.
   * Called with the tab's `neededResource` to determine visibility.
   * Defaults to allowing all tabs.
   */
  checkAccess?: (resource: string) => boolean

  // === Tab-Search Preset Mapping ===
  /**
   * Map of tab ID to search preset name.
   */
  tabSearchPresets?: Record<string, string>

  // === Search Callbacks ===
  onSearchChange?: (state: PageShellSearchState, tabId: string) => void
  onFreeTextSearch?: (text: string, tabId: string) => void
  onSearchSelect?: (entityType: string, id: string, tabId: string) => void

  // === URL Parameter Handling ===
  /** URL parameter name for tab state. @default 'activeTab' */
  tabUrlParam?: string
  /** URL parameter name for search text. @default 'search' */
  searchUrlParam?: string

  // === Content ===
  /** Page content (for static/non-tabbed mode) */
  children?: React.ReactNode
  /** Additional class for content area */
  contentClassName?: string

  // === Inline Tabs Mode ===
  /**
   * When true, tabs are rendered inline in the header row instead of in a separate subheader.
   */
  inlineTabs?: boolean
}

// ============================================
// Component
// ============================================

function PageShell({
  ref,
  className,

  // Header
  breadcrumbs,
  title,
  showSearch = true,
  searchSlot,
  hideNavigation = false,
  sidebarTrigger,
  headerSize = 'default',
  headerContent,

  // Navigation
  onBack,
  onForward,
  onRefresh,
  isRefreshing,
  canGoBack = true,
  canGoForward = false,

  // Static Subheader
  tabs: staticTabs,
  activeTab: controlledActiveTab,
  defaultTab,
  onTabChange,
  showEntityColors = true,
  iconOnlyTabs = false,
  toolbar: staticToolbar,
  actions,
  hideSubheader = false,
  subheaderSize = 'default',

  // renderTabs Pattern
  renderTabs,
  checkAccess,
  tabSearchPresets,
  onSearchChange,
  onFreeTextSearch: _onFreeTextSearch,
  onSearchSelect: _onSearchSelect,
  tabUrlParam = 'activeTab',
  searchUrlParam = 'search',

  // Content
  children,
  contentClassName,

  // Inline Tabs
  inlineTabs: inlineTabsMode = false,
  ...props
}: PageShellProps) {
  // ============ MODE DETECTION ============
  const isRenderTabsMode = !!renderTabs

  // ============ TAB STATE (via hook) ============
  const { activeTab, handleTabChange, setActiveTab } = useTabUrlSync({
    defaultTab,
    tabUrlParam,
    controlledActiveTab,
    onTabChange,
  })

  // ============ TOOLBAR REGISTRY ============
  const [toolbarRegistry, setToolbarRegistry] = useState<Map<string, React.ReactNode>>(new Map())

  const registerToolbar = useCallback((tabId: string) => {
    return (toolbar: React.ReactNode) => {
      setToolbarRegistry(prev => {
        const next = new Map(prev)
        next.set(tabId, toolbar)
        return next
      })
    }
  }, [])

  // ============ SEARCH STATE ============
  const [searchFreeText, setSearchFreeText] = useState<string>(() => {
    return getUrlParam(searchUrlParam) || ''
  })
  const [searchFilters, setSearchFilters] = useState<Record<string, unknown>>({})

  const clearFreeText = useCallback(() => {
    setSearchFreeText('')
    if (typeof window !== 'undefined') {
      const query = new URLSearchParams(window.location.search)
      query.delete(searchUrlParam)
      history.replaceState(null, '', `${window.location.pathname}?${query.toString()}`)
    }
  }, [searchUrlParam])

  const clearFilters = useCallback(() => {
    setSearchFilters({})
  }, [])

  const searchState: PageShellSearchState = useMemo(() => ({
    freeText: searchFreeText,
    filters: searchFilters,
    clearFreeText,
    clearFilters,
  }), [searchFreeText, searchFilters, clearFreeText, clearFilters])

  // ============ RENDER PROPS ============
  const renderProps: PageShellRenderProps = useMemo(() => ({
    registerToolbar,
    activeTab,
    searchState,
  }), [registerToolbar, activeTab, searchState])

  // ============ RESOLVE TABS ============
  const resolvedTabs = useMemo(() => {
    if (renderTabs) {
      return renderTabs(renderProps)
    }
    return []
  }, [renderTabs, renderProps])

  // Filter visible tabs based on permissions
  const visibleTabs = useMemo(() => {
    return resolvedTabs.filter(tab =>
      tab.showTab !== false &&
      (!tab.neededResource || (checkAccess?.(tab.neededResource) ?? true))
    )
  }, [resolvedTabs, checkAccess])

  // Convert PageShellTab to IconTabItem for PageSubheader
  const iconTabItems: IconTabItem[] = useMemo(() => {
    return visibleTabs.map(tab => {
      // EntityTabItem: uses entityType for icon and color
      if (tab.entityType) {
        return {
          id: tab.id,
          label: tab.label,
          entityType: tab.entityType as SearchEntityType,
          badge: tab.badge,
          disabled: tab.disabled,
        }
      }
      // ManualIconTabItem: uses explicit icon and label (both required)
      return {
        id: tab.id,
        label: tab.label,
        icon: tab.icon!,
        badge: tab.badge,
        disabled: tab.disabled,
      }
    })
  }, [visibleTabs])

  // ============ TAB VALIDATION ============
  useEffect(() => {
    if (!isRenderTabsMode || visibleTabs.length === 0) return

    const urlTab = getUrlParam(tabUrlParam)
    const firstTab = visibleTabs[0]?.id ?? ''

    const isActiveTabValid = activeTab && visibleTabs.some(t => t.id === activeTab)
    const isUrlTabValid = urlTab && visibleTabs.some(t => t.id === urlTab)

    const targetTab = isUrlTabValid ? urlTab : (isActiveTabValid ? activeTab : firstTab)

    if (targetTab !== activeTab) {
      setActiveTab(targetTab)
    }
  }, [isRenderTabsMode, visibleTabs, activeTab, tabUrlParam, setActiveTab])

  // ============ CURRENT TOOLBAR ============
  const currentToolbar = useMemo(() => {
    if (!isRenderTabsMode) return staticToolbar
    return toolbarRegistry.get(activeTab) ?? null
  }, [isRenderTabsMode, staticToolbar, toolbarRegistry, activeTab])

  // ============ DYNAMIC SEARCH PRESET ============
  const _currentSearchPreset = useMemo(() => {
    if (tabSearchPresets?.[activeTab]) {
      return tabSearchPresets[activeTab]
    }
    const currentTab = visibleTabs.find(t => t.id === activeTab)
    if (currentTab?.searchPreset) {
      return currentTab.searchPreset
    }
    return undefined
  }, [tabSearchPresets, activeTab, visibleTabs])

  // ============ SEARCH CHANGE HANDLER ============
  useEffect(() => {
    if (onSearchChange && activeTab) {
      onSearchChange(searchState, activeTab)
    }
  }, [searchState, activeTab, onSearchChange])

  // ============ RENDER ============

  const hasSubheaderContent = !hideSubheader && !inlineTabsMode && (
    (isRenderTabsMode && iconTabItems.length > 0) ||
    (!isRenderTabsMode && staticTabs && staticTabs.length > 0) ||
    currentToolbar ||
    actions
  )

  const _activeTabContent = useMemo(() => {
    if (!isRenderTabsMode) return null
    const currentTab = visibleTabs.find(t => t.id === activeTab)
    return currentTab?.children ?? null
  }, [isRenderTabsMode, visibleTabs, activeTab])

  const inlineTabItems = inlineTabsMode
    ? (isRenderTabsMode ? iconTabItems : staticTabs)
    : undefined

  return (
    <div
      ref={ref}
      className={cn('flex flex-col h-full', className)}
      {...props}
    >
      {/* PageHeader */}
      <PageHeader
        breadcrumbs={breadcrumbs}
        title={title}
        showSearch={showSearch}
        searchSlot={searchSlot}
        hideNavigation={hideNavigation}
        sidebarTrigger={sidebarTrigger}
        size={headerSize}
        onBack={onBack}
        onForward={onForward}
        onRefresh={onRefresh}
        isRefreshing={isRefreshing}
        canGoBack={canGoBack}
        canGoForward={canGoForward}
        // Inline tabs
        inlineTabs={inlineTabItems}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        showEntityColors={showEntityColors}
        // Custom header content
        headerContent={headerContent}
      />

      {/* PageSubheader (conditional) */}
      {hasSubheaderContent && (
        <PageSubheader
          tabs={isRenderTabsMode ? iconTabItems : staticTabs}
          activeTab={activeTab}
          defaultTab={defaultTab}
          onTabChange={handleTabChange}
          showEntityColors={showEntityColors}
          iconOnlyTabs={iconOnlyTabs}
          toolbar={currentToolbar}
          actions={actions}
          size={subheaderSize}
        />
      )}

      {/* Content Area */}
      <div className={cn('flex-1 overflow-auto', contentClassName)}>
        {isRenderTabsMode ? (
          visibleTabs.map((tab) => (
            <div
              key={tab.id}
              className={cn('h-full', activeTab === tab.id ? '' : 'hidden')}
            >
              {tab.children}
            </div>
          ))
        ) : (
          children
        )}
      </div>
    </div>
  )
}

export { PageShell }
