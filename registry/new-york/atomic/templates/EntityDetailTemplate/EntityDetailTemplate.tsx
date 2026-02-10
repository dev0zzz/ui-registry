'use client'

import * as React from 'react'
import { useState } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { ChevronLeft, ChevronRight, Menu, Search } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Button } from '@/components/atomic/atoms/Button'
import { IconTabs, type IconTabItem } from '@/components/atomic/molecules/IconTabs'
import { NavigationControls } from '@/components/atomic/molecules/NavigationControls'
import { EntityDetailHeader } from '@/components/atomic/organisms/EntityDetailHeader'

// ============================================
// Variants
// ============================================

const entityDetailTemplateVariants = cva(
  'flex h-full flex-col',
  {
    variants: {
      padding: {
        none: '',
        sm: '[&>[data-slot=content]]:p-2',
        default: '[&>[data-slot=content]]:p-4',
        lg: '[&>[data-slot=content]]:p-6',
      },
    },
    defaultVariants: {
      padding: 'default',
    },
  }
)

// ============================================
// Types
// ============================================

export interface EntityDetailTemplateProps
  extends VariantProps<typeof entityDetailTemplateVariants> {
  ref?: React.Ref<HTMLDivElement>

  // === Entity Identity ===
  entityId: string
  entityType: string
  entityName: string
  entitySubtitle?: string
  entityIdentifier?: string

  // === Hero Section ===
  imageSlot?: React.ReactNode
  hideHero?: boolean
  hideTitle?: boolean
  compactHero?: boolean
  statusBadges?: React.ReactNode
  headerActions?: React.ReactNode
  quickInfoContent?: React.ReactNode
  titleSlot?: React.ReactNode
  /** Fallback icon when no imageSlot is provided */
  fallbackIcon?: React.ReactNode

  // === Browser Navigation ===
  onBack?: () => void
  onForward?: () => void
  onRefresh?: () => void
  canGoBack?: boolean
  canGoForward?: boolean
  isRefreshing?: boolean

  // === Entity Navigation (< >) ===
  hasPreviousEntity?: boolean
  hasNextEntity?: boolean
  onNavigatePrevious?: () => void
  onNavigateNext?: () => void

  // === Tabs ===
  tabs?: IconTabItem[]
  activeTab?: string
  onTabChange?: (tabId: string) => void

  // === Search (Slots) ===
  /** Desktop search slot */
  searchSlot?: React.ReactNode
  /** Mobile search slot */
  mobileSearchSlot?: React.ReactNode
  /** Filter content below hero (e.g., SearchFilterChips) */
  filterContent?: React.ReactNode

  // === Sidebar ===
  /** Sidebar trigger slot for main sidebar */
  sidebarTrigger?: React.ReactNode
  /** Hide sidebar trigger */
  hideSidebarTrigger?: boolean
  /** Whether to show entity sidebar toggle button */
  showSidebarToggle?: boolean
  /** Entity sidebar slot (e.g., ProductSidebar) */
  sidebarSlot?: React.ReactNode
  /** Sidebar title */
  sidebarTitle?: string

  // === Content ===
  children: React.ReactNode

  // === Styling ===
  className?: string
  contentClassName?: string
}

// ============================================
// Component
// ============================================

/**
 * EntityDetailTemplate - Generic template for entity detail pages
 *
 * A flexible template for displaying entity details with:
 * - Header with navigation, tabs, and search slots
 * - Hero section with image, title, status badges, and quick info
 * - Scrollable content area
 * - Mobile sidebar support
 *
 * @example
 * ```tsx
 * <EntityDetailTemplate
 *   entityId="12345"
 *   entityType="product"
 *   entityName="Product Name"
 *   entitySubtitle="Description"
 *   imageSlot={<ProductImage src={imgUrl} />}
 *   statusBadges={<StatusBadgeGroup badges={badges} />}
 *   searchSlot={<UnifiedSearch mode="popover" />}
 *   tabs={tabs}
 *   activeTab={activeTab}
 *   onTabChange={setActiveTab}
 * >
 *   <ProductInfoContent />
 * </EntityDetailTemplate>
 * ```
 */
function EntityDetailTemplate({
  ref,
  // Entity identity
  entityId: _entityId,
  entityType: _entityType,
  entityName,
  entitySubtitle,
  entityIdentifier,
  // Hero section
  imageSlot,
  hideHero = false,
  hideTitle = false,
  compactHero = false,
  statusBadges,
  headerActions,
  quickInfoContent,
  titleSlot,
  fallbackIcon,
  // Browser navigation
  onBack,
  onForward,
  onRefresh,
  canGoBack = true,
  canGoForward = false,
  isRefreshing,
  // Entity navigation
  hasPreviousEntity = false,
  hasNextEntity = false,
  onNavigatePrevious,
  onNavigateNext,
  // Tabs
  tabs = [],
  activeTab,
  onTabChange,
  // Search
  searchSlot,
  mobileSearchSlot,
  filterContent,
  // Sidebar
  sidebarTrigger,
  hideSidebarTrigger = false,
  showSidebarToggle = true,
  sidebarSlot,
  sidebarTitle: _sidebarTitle,
  // Content
  children,
  // Styling
  padding,
  className,
  contentClassName,
}: EntityDetailTemplateProps): React.JSX.Element {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)

  // Determine if we should show compact hero (non-info tabs)
  const isCompactHero = compactHero || (activeTab !== undefined && activeTab !== 'info')

  // Default fallback icon
  const defaultFallbackIcon = fallbackIcon || (
    <div className="flex h-12 w-12 items-center justify-center rounded-md bg-muted">
      <span className="text-muted-foreground text-lg font-bold">
        {entityName?.charAt(0)?.toUpperCase() || '?'}
      </span>
    </div>
  )

  return (
    <div
      ref={ref}
      className={cn(entityDetailTemplateVariants({ padding }), className)}
    >
      {/* ============================================ */}
      {/* Header Section */}
      {/* ============================================ */}
      <div data-slot="header" className="shrink-0 bg-background">
        <div className="flex items-center gap-2 px-4 h-12">
          {/* Left: Sidebar trigger + Navigation */}
          <div className="flex items-center gap-1 shrink-0">
            {!hideSidebarTrigger && sidebarTrigger}
            <NavigationControls
              onBack={onBack}
              onForward={onForward}
              onRefresh={onRefresh}
              canGoBack={canGoBack}
              canGoForward={canGoForward}
              isRefreshing={isRefreshing}
              hideRefresh={!onRefresh}
            />
          </div>

          {/* Center: Tabs */}
          {tabs.length > 0 && (
            <div className="flex items-center gap-3 ml-2 min-w-0">
              <div className="h-5 w-px bg-border shrink-0" />
              <IconTabs
                tabs={tabs}
                value={activeTab}
                onValueChange={onTabChange}
                showEntityColors
                size="sm"
                iconOnly
                scrollable
              />
            </div>
          )}

          {/* DESKTOP: Search slot with entity navigation */}
          {searchSlot && (
            <div className="hidden xl:flex flex-1 min-w-0 items-center gap-2">
              <div className="flex-1 min-w-0">
                {searchSlot}
              </div>
              {/* Entity Navigation (< >) */}
              {(hasPreviousEntity || hasNextEntity) && (
                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={onNavigatePrevious}
                    disabled={!hasPreviousEntity}
                    aria-label="Previous entity"
                    className="h-6 w-6"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={onNavigateNext}
                    disabled={!hasNextEntity}
                    aria-label="Next entity"
                    className="h-6 w-6"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Spacer when no search slot */}
          {!searchSlot && <div className="flex-1" />}

          {/* MOBILE/TABLET: Search Icon + Menu */}
          <div className="flex xl:hidden items-center gap-1 shrink-0">
            {(searchSlot || mobileSearchSlot) && (
              <Button
                variant="ghost"
                size="icon"
                className="shrink-0"
                onClick={() => setIsSearchOpen(true)}
                aria-label="Open search"
              >
                <Search className="h-5 w-5" />
              </Button>
            )}

            {showSidebarToggle && sidebarSlot && (
              <Button
                variant="ghost"
                size="icon"
                className="shrink-0"
                onClick={() => setIsSidebarOpen(true)}
                aria-label="Open details"
              >
                <Menu className="h-5 w-5" />
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* ============================================ */}
      {/* Mobile Compact Hero (for Info Tab) */}
      {/* ============================================ */}
      {activeTab === 'info' && !hideHero && (
        <div className="xl:hidden shrink-0 bg-muted/30 border-b border-border">
          <div className="flex items-center gap-3 px-4 py-2">
            <div className="flex-shrink-0">
              {imageSlot || defaultFallbackIcon}
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-sm font-semibold truncate">{entityName}</h2>
              {entitySubtitle && (
                <p className="text-xs text-muted-foreground truncate">{entitySubtitle}</p>
              )}
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {statusBadges}
              {headerActions && (
                <div className={cn('[&_button]:h-8 [&_button]:w-8')}>
                  {headerActions}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============================================ */}
      {/* Desktop Hero Section */}
      {/* ============================================ */}
      {!hideHero && (
        isCompactHero ? (
          <div
            data-slot="hero"
            className={cn(
              'shrink-0 bg-muted/30',
              activeTab === 'info' && 'hidden xl:block'
            )}
          >
            <div className="flex items-center gap-3 px-4 py-2">
              <div className="flex-shrink-0">
                {imageSlot || defaultFallbackIcon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  {!hideTitle && (
                    titleSlot || (
                      <h2 className="text-sm font-semibold truncate">{entityName}</h2>
                    )
                  )}
                  {quickInfoContent && (
                    <div className="hidden sm:flex items-center gap-1 flex-wrap [&_*]:!text-xs [&_.gap-2]:gap-1">
                      {quickInfoContent}
                    </div>
                  )}
                </div>
                {entitySubtitle && !hideTitle && (
                  <p className="text-xs text-muted-foreground truncate">{entitySubtitle}</p>
                )}
                {quickInfoContent && (
                  <div className="flex sm:hidden items-center gap-1 mt-1 flex-wrap [&_*]:!text-xs [&_.gap-2]:gap-1">
                    {quickInfoContent}
                  </div>
                )}
              </div>
              {headerActions && (
                <div className={cn('flex items-center gap-1 flex-shrink-0', '[&_button]:h-8 [&_button]:w-8')}>
                  {headerActions}
                  {showSidebarToggle && sidebarSlot && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="xl:hidden"
                      onClick={() => setIsSidebarOpen(true)}
                      aria-label="Open details"
                    >
                      <Menu className="h-5 w-5" />
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div
            data-slot="hero"
            className={cn(
              'shrink-0 bg-muted/30',
              activeTab === 'info' && 'hidden xl:block'
            )}
          >
            <EntityDetailHeader
              variant="borderless"
              imageSlot={imageSlot || (
                <div className="flex h-24 w-24 items-center justify-center rounded-md bg-muted">
                  {fallbackIcon || (
                    <span className="text-muted-foreground text-2xl font-bold">
                      {entityName?.charAt(0)?.toUpperCase() || '?'}
                    </span>
                  )}
                </div>
              )}
              title={entityName}
              subtitle={entitySubtitle}
              titleSlot={titleSlot}
              copyable={false}
              hideTitle={hideTitle}
              actions={
                <>
                  {headerActions}
                  {showSidebarToggle && sidebarSlot && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="xl:hidden"
                      onClick={() => setIsSidebarOpen(true)}
                      aria-label="Open details"
                    >
                      <Menu className="h-5 w-5" />
                    </Button>
                  )}
                </>
              }
              status={statusBadges}
              size="lg"
              compact={isCompactHero}
              className="mx-4 my-4"
            >
              {quickInfoContent && (
                <>
                  <div className="hidden md:flex items-center gap-2 flex-wrap">
                    {quickInfoContent}
                  </div>
                  <div className="flex md:hidden items-center gap-2 -mx-1 px-1 overflow-x-auto flex-nowrap">
                    {quickInfoContent}
                  </div>
                </>
              )}
            </EntityDetailHeader>

            {/* Filter content + Entity Navigation (mobile) */}
            {(filterContent || hasPreviousEntity || hasNextEntity) && (
              <div className="flex md:hidden items-center justify-between px-4 py-4 border-t border-border">
                {filterContent && (
                  <div className="flex-1">
                    {filterContent}
                  </div>
                )}
                {(hasPreviousEntity || hasNextEntity) && (
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={onNavigatePrevious}
                      disabled={!hasPreviousEntity}
                      aria-label="Previous entity"
                      className="h-8 w-8"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={onNavigateNext}
                      disabled={!hasNextEntity}
                      aria-label="Next entity"
                      className="h-8 w-8"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        )
      )}

      {/* ============================================ */}
      {/* Content Section */}
      {/* ============================================ */}
      <div
        data-slot="content"
        className={cn(
          'flex-1 min-h-0 overflow-auto scrollbar-hide',
          'bg-muted/30',
          contentClassName
        )}
      >
        {children}
      </div>

      {/* ============================================ */}
      {/* Mobile Sidebar */}
      {/* ============================================ */}
      {sidebarSlot && isSidebarOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setIsSidebarOpen(false)}
            onKeyDown={(e) => e.key === 'Escape' && setIsSidebarOpen(false)}
            role="button"
            tabIndex={0}
            aria-label="Close sidebar"
          />
          <div className="relative ml-auto w-full max-w-md bg-background h-full overflow-auto shadow-xl">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="font-semibold">{entityName}</h3>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsSidebarOpen(false)}
                aria-label="Close"
              >
                <span className="text-lg">&times;</span>
              </Button>
            </div>
            <div className="p-4">
              {sidebarSlot}
            </div>
          </div>
        </div>
      )}

      {/* ============================================ */}
      {/* Mobile Search */}
      {/* ============================================ */}
      {isSearchOpen && (mobileSearchSlot || searchSlot) && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setIsSearchOpen(false)}
            onKeyDown={(e) => e.key === 'Escape' && setIsSearchOpen(false)}
            role="button"
            tabIndex={0}
            aria-label="Close search"
          />
          <div className="relative ml-auto w-full max-w-md bg-background h-full overflow-auto shadow-xl">
            <div className="flex items-center justify-between p-4 border-b">
              <div className="flex items-center gap-2">
                <Search className="h-5 w-5 text-muted-foreground" />
                <h3 className="font-semibold">Search</h3>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsSearchOpen(false)}
                aria-label="Close"
              >
                <span className="text-lg">&times;</span>
              </Button>
            </div>
            <div className="p-4">
              {mobileSearchSlot || searchSlot}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

EntityDetailTemplate.displayName = 'EntityDetailTemplate'

export { EntityDetailTemplate, entityDetailTemplateVariants }
