'use client'

import * as React from 'react'
import { useMemo } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'
import { QuickInfoCell } from '@/components/atomic/atoms/QuickInfoCell'
import { ProductImage } from '@/components/atomic/molecules/ProductImage'
import { ProductStatusBadges } from '@/components/atomic/molecules/ProductStatusBadges'
import { QuickInfoBar } from '@/components/atomic/molecules/QuickInfoBar'
import { EntityDetailTemplate } from '@/components/atomic/templates/EntityDetailTemplate'

// Config types (used in this file)
import type {
  BrowserNavigationConfig,
  EntityNavigationConfig,
  SearchConfig,
  HeroConfig,
  ProductIdentityConfig,
  SidebarConfig,
  TabsConfig,
  StylingConfig
} from './types'

// Re-export all config types for consumers (includes ProductQuickInfoItem)
export type {
  BrowserNavigationConfig,
  EntityNavigationConfig,
  SearchConfig,
  HeroConfig,
  ProductIdentityConfig,
  SidebarConfig,
  TabsConfig,
  StylingConfig,
  ProductQuickInfoItem
} from './types'

const productDetailTemplateVariants = cva('flex h-full flex-col', {
  variants: {
    padding: {
      none: '',
      sm: '[&>[data-slot=content]]:p-2',
      default: '[&>[data-slot=content]]:p-4',
      lg: '[&>[data-slot=content]]:p-6'
    }
  },
  defaultVariants: {
    padding: 'default'
  }
})

export interface ProductDetailTemplateProps extends VariantProps<typeof productDetailTemplateVariants> {
  /** Ref to the wrapper element */
  ref?: React.Ref<HTMLDivElement>

  /** Product identity configuration */
  product: ProductIdentityConfig

  /** Browser history navigation configuration */
  navigation?: BrowserNavigationConfig

  /** Entity-level navigation (previous/next item) */
  entityNavigation?: EntityNavigationConfig

  /** UnifiedSearch configuration */
  search?: SearchConfig

  /** Hero section configuration */
  hero?: HeroConfig

  /** Sidebar configuration */
  sidebar?: SidebarConfig

  /** Tabs configuration */
  tabsConfig?: TabsConfig

  /** Styling configuration */
  styling?: StylingConfig

  /** Main content (tab content, cards, etc.) */
  children: React.ReactNode
}

/**
 * ProductDetailTemplate - Template for product detail pages
 *
 * This is a product-specific wrapper around EntityDetailTemplate that provides:
 * - ProductImage component for the hero image
 * - ProductStatusBadges for status display
 * - AB1/AB2 title formatting
 * - Product-specific quick info layouts
 *
 * @example
 * ```tsx
 * <ProductDetailTemplate
 *   product={{ id: '12345', name: 'Product Name', articleNumber: '123-45' }}
 *   hero={{ imageUrl: product.imgUrl, statusProps: { status: '0' } }}
 *   tabsConfig={{ items: tabs, activeId: 'info', onChange: setActiveTab }}
 * >
 *   <ProductInfoContent />
 * </ProductDetailTemplate>
 * ```
 */
function ProductDetailTemplate({
  ref,
  product,
  navigation,
  entityNavigation,
  search,
  hero,
  sidebar,
  tabsConfig,
  styling,
  children
}: ProductDetailTemplateProps): React.JSX.Element {
  // Destructure config values with defaults
  const { id: productId, name: productName, ab1, ab2, subtitle: productSubtitle, articleNumber } = product

  const { onBack, onForward, onRefresh, canGoBack = true, canGoForward = false, isRefreshing } = navigation ?? {}

  const {
    hasPrevious: hasPreviousEntity = false,
    hasNext: hasNextEntity = false,
    onPrevious: onNavigatePrevious,
    onNext: onNavigateNext
  } = entityNavigation ?? {}

  const {
    searchSlot,
    preset: searchPreset,
    entities: searchEntities,
    filters: searchFilters,
    lockedFilters: lockedSearchFilters,
    onFiltersChange: onSearchFiltersChange,
    onSelect: onSearchSelect
  } = search ?? {}

  const {
    imageUrl,
    images = [],
    hideImage = false,
    hideTitle = false,
    hidden: hideHero = false,
    compact: compactHero = false,
    compactImageSlot: compactHeroImageSlot,
    compactEntityType: compactHeroEntityType = 'product',
    statusProps,
    actions: headerActions,
    quickInfoItems = [],
    quickInfoContent
  } = hero ?? {}

  const { content: sidebarContent, title: sidebarTitle, showToggle: showSidebarToggle = true } = sidebar ?? {}

  const { items: tabs, activeId: activeTab, onChange: onTabChange } = tabsConfig ?? {}

  const { padding, className, contentClassName, hideSidebarTrigger = false } = styling ?? {}

  // Determine compact hero mode
  const isCompactHero = compactHero || (activeTab !== undefined && activeTab !== 'info')

  // Build the product image slot
  const imageSlot = useMemo(() => {
    if (hideImage) return undefined
    if (compactHeroImageSlot) return compactHeroImageSlot
    if (!imageUrl) return undefined

    return (
      <ProductImage
        src={imageUrl}
        alt={productName}
        images={images}
        productId={productId}
        productName={productName}
        size={isCompactHero ? 'sm' : 'lg'}
        showLightbox
        showCount
        className={isCompactHero ? 'h-12 w-12' : 'flex-shrink-0'}
      />
    )
  }, [hideImage, compactHeroImageSlot, imageUrl, productName, images, productId, isCompactHero])

  // Build the status badges slot
  const statusBadgesSlot = useMemo(() => {
    if (!statusProps) return undefined
    return <ProductStatusBadges {...statusProps} compact={isCompactHero} />
  }, [statusProps, isCompactHero])

  // Build the title slot for AB1/AB2 layout
  const titleSlot = useMemo(() => {
    if (!ab1 && !ab2) return undefined

    if (isCompactHero) {
      return (
        <h2 className='text-sm font-semibold flex items-baseline gap-1'>
          {ab1 && (
            <span className='flex flex-col items-start'>
              <span className='text-[10px] font-medium text-muted-foreground bg-muted px-1 py-1 rounded mb-1'>AB1</span>
              <span className='truncate'>{ab1}</span>
            </span>
          )}
          {ab1 && ab2 && <span className='text-muted-foreground flex-shrink-0 self-end'>│</span>}
          {ab2 && (
            <span className='flex flex-col items-start'>
              <span className='text-[10px] font-medium text-muted-foreground bg-muted px-1 py-1 rounded mb-1'>AB2</span>
              <span className='truncate'>{ab2}</span>
            </span>
          )}
        </h2>
      )
    }

    return (
      <div className='flex flex-col gap-1'>
        {ab1 && (
          <div className='flex items-center gap-1'>
            <span
              className='text-[9px] font-medium text-muted-foreground bg-muted px-1 py-1 rounded leading-none'
              style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
            >
              AB1
            </span>
            <span className='heading-2 leading-tight truncate'>{ab1}</span>
          </div>
        )}
        {ab2 && (
          <div className='flex items-center gap-1'>
            <span
              className='text-[9px] font-medium text-muted-foreground bg-muted px-1 py-1 rounded leading-none'
              style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
            >
              AB2
            </span>
            <span className='text-base leading-tight truncate'>{ab2}</span>
          </div>
        )}
        {productSubtitle && (
          <p className='text-sm text-muted-foreground leading-tight truncate ml-4'>{productSubtitle}</p>
        )}
      </div>
    )
  }, [ab1, ab2, productSubtitle, isCompactHero])

  // Build quick info content from items if no custom content provided
  const resolvedQuickInfoContent = useMemo(() => {
    if (quickInfoContent) return quickInfoContent
    if (!quickInfoItems || quickInfoItems.length === 0) return undefined

    return (
      <>
        <QuickInfoBar className='hidden md:flex'>
          {quickInfoItems.map((item, index) => (
            <QuickInfoCell
              key={index}
              header={item.label}
              headerStyle='filled'
              onClick={item.onClick}
              minWidth={item.minWidth}
              noTruncate={item.noTruncate}
              fixedWidth={item.fixedWidth}
              flexGrow={item.flexGrow}
            >
              {item.value}
            </QuickInfoCell>
          ))}
        </QuickInfoBar>
        <QuickInfoBar className='flex md:hidden -mx-1 px-1 overflow-x-auto'>
          {quickInfoItems.map((item, index) => (
            <QuickInfoCell
              key={index}
              header={item.label}
              headerStyle='filled'
              onClick={item.onClick}
              minWidth={item.minWidth}
              noTruncate={item.noTruncate}
              fixedWidth={item.fixedWidth}
              flexGrow={item.flexGrow}
              className='flex-shrink-0'
            >
              {item.value}
            </QuickInfoCell>
          ))}
        </QuickInfoBar>
      </>
    )
  }, [quickInfoContent, quickInfoItems])

  return (
    <EntityDetailTemplate
      ref={ref}
      entityId={productId}
      entityType={compactHeroEntityType}
      entityName={ab1 || productName}
      entitySubtitle={productSubtitle || (ab2 ? ab2 : undefined)}
      entityIdentifier={articleNumber}
      imageSlot={imageSlot}
      hideHero={hideHero}
      hideTitle={hideTitle}
      compactHero={isCompactHero}
      statusBadges={statusBadgesSlot}
      headerActions={headerActions}
      quickInfoContent={resolvedQuickInfoContent}
      titleSlot={titleSlot}
      onBack={onBack}
      onForward={onForward}
      onRefresh={onRefresh}
      canGoBack={canGoBack}
      canGoForward={canGoForward}
      isRefreshing={isRefreshing}
      hasPreviousEntity={hasPreviousEntity}
      hasNextEntity={hasNextEntity}
      onNavigatePrevious={onNavigatePrevious}
      onNavigateNext={onNavigateNext}
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={onTabChange}
      searchSlot={searchSlot}
      searchPreset={searchPreset}
      searchEntities={searchEntities}
      searchFilters={searchFilters}
      lockedSearchFilters={lockedSearchFilters}
      onSearchFiltersChange={onSearchFiltersChange}
      onSearchSelect={onSearchSelect}
      showSidebarToggle={showSidebarToggle}
      sidebarContent={sidebarContent}
      sidebarTitle={sidebarTitle || productName}
      hideSidebarTrigger={hideSidebarTrigger}
      padding={padding}
      className={cn(className)}
      contentClassName={contentClassName}
    >
      {children}
    </EntityDetailTemplate>
  )
}

ProductDetailTemplate.displayName = 'ProductDetailTemplate'

export { ProductDetailTemplate, productDetailTemplateVariants }
