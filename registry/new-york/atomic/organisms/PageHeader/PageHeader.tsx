'use client'

import * as React from 'react'
import Link from 'next/link'
import { Search } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/atomic/atoms/Breadcrumb'
import { Button } from '@/components/atomic/atoms/Button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/atomic/atoms/DropdownMenu'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/atomic/atoms/Sheet'
import { IconTabs, type IconTabItem } from '@/components/atomic/molecules/IconTabs'
import { NavigationControls } from '@/components/atomic/molecules/NavigationControls'

const pageHeaderVariants = cva(
  'flex items-center gap-2 px-4 bg-background',
  {
    variants: {
      size: {
        default: 'h-12', // 48px
        compact: 'h-10', // 40px
      },
    },
    defaultVariants: {
      size: 'default',
    },
  }
)

const MAX_VISIBLE_ITEMS = 3

export interface BreadcrumbItemConfig {
  /** Display label */
  label: string
  /** Link URL - if provided, item is clickable */
  href?: string
  /** Optional icon */
  icon?: LucideIcon
}

export interface PageHeaderProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof pageHeaderVariants> {
  ref?: React.Ref<HTMLElement>
  /** Breadcrumb path items */
  breadcrumbs?: BreadcrumbItemConfig[]
  /** Title fallback when no breadcrumbs */
  title?: string
  /** Callback when refresh is clicked */
  onRefresh?: () => void
  /** Loading state for refresh button */
  isRefreshing?: boolean
  /** Callback when back is clicked */
  onBack?: () => void
  /** Callback when forward is clicked */
  onForward?: () => void
  /** Whether back navigation is available */
  canGoBack?: boolean
  /** Whether forward navigation is available */
  canGoForward?: boolean
  /** Hide navigation controls */
  hideNavigation?: boolean
  /** Custom search slot (replaces built-in search) */
  searchSlot?: React.ReactNode
  /** Show search area - default: true */
  showSearch?: boolean
  /** Custom sidebar trigger slot */
  sidebarTrigger?: React.ReactNode
  /** Hide sidebar trigger */
  hideSidebarTrigger?: boolean
  /** Inline tabs (displayed in header row) */
  inlineTabs?: IconTabItem[]
  /** Active tab ID for inline tabs */
  activeTab?: string
  /** Callback when inline tab changes */
  onTabChange?: (tabId: string) => void
  /** Show entity colors on inline tabs */
  showEntityColors?: boolean
  /** Custom content rendered after navigation controls (before spacer) */
  headerContent?: React.ReactNode
  /** Label for "Show more" breadcrumb ellipsis (i18n) */
  ellipsisLabel?: string
  /** Label for mobile search button (i18n) */
  searchLabel?: string
  /** Title for mobile search sheet (i18n) */
  searchSheetTitle?: string
}

function renderBreadcrumbContent(item: BreadcrumbItemConfig, isLast: boolean): React.ReactNode {
  const Icon = item.icon

  if (isLast) {
    return (
      <BreadcrumbPage className="flex items-center gap-1 max-w-[150px]">
        {Icon && <Icon className="size-4 shrink-0" />}
        <span className="truncate">{item.label}</span>
      </BreadcrumbPage>
    )
  }

  if (item.href) {
    return (
      <BreadcrumbLink asChild>
        <Link href={item.href} className="flex items-center gap-1 max-w-[120px]">
          {Icon && <Icon className="size-4 shrink-0" />}
          <span className="truncate">{item.label}</span>
        </Link>
      </BreadcrumbLink>
    )
  }

  return (
    <span className="flex items-center gap-1 text-muted-foreground max-w-[120px]">
      {Icon && <Icon className="size-4 shrink-0" />}
      <span className="truncate">{item.label}</span>
    </span>
  )
}

function PageHeader({
  ref,
  className,
  size,
  breadcrumbs,
  title,
  onRefresh,
  isRefreshing,
  onBack,
  onForward,
  canGoBack = true,
  canGoForward = false,
  hideNavigation = false,
  searchSlot,
  showSearch = true,
  sidebarTrigger,
  hideSidebarTrigger = false,
  inlineTabs,
  activeTab,
  onTabChange,
  showEntityColors = true,
  headerContent,
  ellipsisLabel = 'Show more',
  searchLabel = 'Open search',
  searchSheetTitle = 'Search',
  ...props
}: PageHeaderProps): React.JSX.Element {
  return (
    <header
      ref={ref}
      className={cn(pageHeaderVariants({ size, className }))}
      {...props}
    >
      <div className="flex items-center gap-1">
        {!hideSidebarTrigger && sidebarTrigger}
        {!hideNavigation && (
          <NavigationControls
            size={size === 'compact' ? 'sm' : 'default'}
            onBack={onBack}
            onForward={onForward}
            onRefresh={onRefresh}
            canGoBack={canGoBack}
            canGoForward={canGoForward}
            isRefreshing={isRefreshing}
            hideRefresh={!onRefresh}
          />
        )}
      </div>

      {(breadcrumbs && breadcrumbs.length > 0) || title ? (
        <div className="flex-none min-w-0 max-w-[200px] md:max-w-[350px] lg:max-w-none">
          {breadcrumbs && breadcrumbs.length > 0 ? (
          <Breadcrumb>
            <BreadcrumbList>
              {breadcrumbs.length > MAX_VISIBLE_ITEMS ? (
                <>
                  <BreadcrumbItem>
                    {renderBreadcrumbContent(breadcrumbs[0], false)}
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <DropdownMenu>
                      <DropdownMenuTrigger className="flex items-center gap-1">
                        <BreadcrumbEllipsis className="size-4" />
                        <span className="sr-only">{ellipsisLabel}</span>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start">
                        {breadcrumbs.slice(1, -1).map((item, index) => (
                          <DropdownMenuItem key={index} asChild={!!item.href}>
                            {item.href ? (
                              <Link href={item.href}>{item.label}</Link>
                            ) : (
                              <span>{item.label}</span>
                            )}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    {renderBreadcrumbContent(
                      breadcrumbs[breadcrumbs.length - 1],
                      true
                    )}
                  </BreadcrumbItem>
                </>
              ) : (
                breadcrumbs.map((item, index) => {
                  const isLast = index === breadcrumbs.length - 1
                  return (
                    <React.Fragment key={index}>
                      <BreadcrumbItem>
                        {renderBreadcrumbContent(item, isLast)}
                      </BreadcrumbItem>
                      {!isLast && <BreadcrumbSeparator />}
                    </React.Fragment>
                  )
                })
              )}
            </BreadcrumbList>
          </Breadcrumb>
          ) : title ? (
            <h1 className="text-sm font-medium truncate">{title}</h1>
          ) : null}
        </div>
      ) : null}

      {inlineTabs && inlineTabs.length > 0 && (
        <div className="flex items-center gap-3 ml-2">
          <div className="h-5 w-px bg-border" />
          <IconTabs
            tabs={inlineTabs}
            value={activeTab}
            onValueChange={onTabChange}
            showEntityColors={showEntityColors}
            size={size === 'compact' ? 'sm' : 'default'}
          />
        </div>
      )}

      {headerContent}

      <div className="flex-1" />

      {showSearch && searchSlot && (
        <>
          {/* Desktop: render search slot directly */}
          <div className="hidden md:flex min-w-0 max-w-md">
            {searchSlot}
          </div>
          {/* Mobile: search icon that opens sheet with search slot */}
          <div className="flex md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size={size === 'compact' ? 'sm' : 'default'}
                  className="gap-2"
                  aria-label={searchLabel}
                >
                  <Search className="size-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" size="full" className="flex flex-col">
                <SheetHeader>
                  <SheetTitle>{searchSheetTitle}</SheetTitle>
                </SheetHeader>
                <div className="flex-1 py-4">
                  {searchSlot}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </>
      )}
    </header>
  )
}

export { PageHeader, pageHeaderVariants }
