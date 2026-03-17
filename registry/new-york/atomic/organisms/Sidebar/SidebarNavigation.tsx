/**
 * SidebarNavigation Component
 *
 * Renders navigation items from routes.tsx with permission checks.
 * Uses shadcn Sidebar components with collapsible sub-menus.
 *
 * @example
 * ```tsx
 * <SidebarNavigation items={navigation} />
 * ```
 */

'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
  useSidebar
} from '@/components/atomic/organisms/Sidebar'
import { Collapsible, CollapsibleContent } from '@/components/atomic/atoms/Collapsible'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem
} from '@/components/atomic/atoms/DropdownMenu'
import { type NavigationItem } from '@/config/routes'
import { navigationIcons, type NavigationIconKey } from '@/config/navigationIcons'

// ============================================
// Types
// ============================================

export interface SidebarNavigationProps {
  /** Navigation items to render */
  items: NavigationItem[]
  /** Function to check if user has access to a resource */
  checkAccess?: (resource: string) => boolean
  /** Currently active path (auto-detected if not provided) */
  activePath?: string
}

// ============================================
// Helper: Get Icon Component
// ============================================

function getNavigationIcon(iconKey?: NavigationIconKey) {
  if (!iconKey || !navigationIcons[iconKey]) {
    return null
  }
  const IconComponent = navigationIcons[iconKey]
  return <IconComponent className='h-4 w-4' />
}

// ============================================
// Helper: Check if path is active
// ============================================

function isPathActive(itemPath: string, currentPath: string, currentSearchParams: URLSearchParams): boolean {
  if (itemPath === '#') return false

  // Parse itemPath for query parameters
  const [itemBasePath, itemQueryString] = itemPath.split('?')

  // If no query parameters, use normal logic
  if (!itemQueryString) {
    return currentPath === itemBasePath || currentPath.startsWith(itemBasePath + '/')
  }

  // With query parameters: path must match + all query params must match
  if (currentPath !== itemBasePath) return false

  const itemParams = new URLSearchParams(itemQueryString)
  for (const [key, value] of itemParams) {
    if (currentSearchParams.get(key) !== value) return false
  }
  return true
}

// ============================================
// Sub-Component: Navigation Item with Children
// ============================================

interface NavItemWithChildrenProps {
  item: NavigationItem
  currentPath: string
  currentSearchParams: URLSearchParams
  checkAccess?: (resource: string) => boolean
  isCollapsed: boolean
}

function NavItemWithChildren({
  item,
  currentPath,
  currentSearchParams,
  checkAccess,
  isCollapsed
}: NavItemWithChildrenProps) {
  const isAnyChildActive = item.children?.some((child) => isPathActive(child.path, currentPath, currentSearchParams))
  const [isOpen, setIsOpen] = React.useState(isAnyChildActive)

  // Filter children by access
  const visibleChildren = item.children?.filter((child) => !checkAccess || checkAccess(child.neededResource))

  if (!visibleChildren || visibleChildren.length === 0) {
    return null
  }

  // Collapsed: Show dropdown menu on click
  if (isCollapsed) {
    return (
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton tooltip={item.label}>
              {getNavigationIcon(item.iconKey)}
              <span className='group-data-[collapsible=icon]:hidden'>{item.label}</span>
              <ChevronRight
                className={cn('ml-auto h-4 w-4 transition-transform duration-200 group-data-[collapsible=icon]:hidden')}
              />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent side='right' align='start' sideOffset={4}>
            {visibleChildren.map((child) => (
              <DropdownMenuItem key={child.path} asChild>
                <Link
                  href={child.path}
                  className={cn(
                    'flex items-center gap-2',
                    isPathActive(child.path, currentPath, currentSearchParams) && 'bg-accent'
                  )}
                >
                  {getNavigationIcon(child.iconKey)}
                  <span>{child.label}</span>
                </Link>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    )
  }

  // Expanded: Show collapsible sub-menu
  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className='group/collapsible'>
      <SidebarMenuItem>
        <SidebarMenuButton tooltip={item.label} onClick={() => setIsOpen(!isOpen)}>
          {getNavigationIcon(item.iconKey)}
          <span className='group-data-[collapsible=icon]:hidden'>{item.label}</span>
          <ChevronRight
            className={cn(
              'ml-auto h-4 w-4 transition-transform duration-200 group-data-[collapsible=icon]:hidden',
              isOpen && 'rotate-90'
            )}
          />
        </SidebarMenuButton>
        <CollapsibleContent>
          <SidebarMenuSub>
            {visibleChildren.map((child) => (
              <SidebarMenuSubItem key={child.path}>
                <SidebarMenuSubButton asChild isActive={isPathActive(child.path, currentPath, currentSearchParams)}>
                  <Link href={child.path} prefetch={false}>
                    {getNavigationIcon(child.iconKey)}
                    <span>{child.label}</span>
                  </Link>
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  )
}

// ============================================
// Sub-Component: Simple Navigation Item
// ============================================

interface NavItemProps {
  item: NavigationItem
  currentPath: string
  currentSearchParams: URLSearchParams
}

function NavItem({ item, currentPath, currentSearchParams }: NavItemProps) {
  const isActive = isPathActive(item.path, currentPath, currentSearchParams)

  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild isActive={isActive} tooltip={item.label}>
        <Link href={item.path} prefetch={false}>
          {getNavigationIcon(item.iconKey)}
          <span className='group-data-[collapsible=icon]:hidden'>{item.label}</span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}

// ============================================
// Main Component
// ============================================

function SidebarNavigation({ items, checkAccess, activePath }: SidebarNavigationProps) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { state, isMobile } = useSidebar()
  const currentPath = activePath ?? pathname
  // On mobile, always show expanded view
  const isCollapsed = !isMobile && state === 'collapsed'

  // Filter items by visibility and access
  const visibleItems = items.filter((item) => !item.hidden && (!checkAccess || checkAccess(item.neededResource)))

  return (
    <SidebarGroup>
      <SidebarGroupContent>
        <SidebarMenu>
          {visibleItems.map((item) => {
            // Item with children (collapsible or dropdown)
            if (item.children && item.children.length > 0) {
              return (
                <NavItemWithChildren
                  key={item.path + item.label}
                  item={item}
                  currentPath={currentPath}
                  currentSearchParams={searchParams}
                  checkAccess={checkAccess}
                  isCollapsed={isCollapsed}
                />
              )
            }

            // Simple item (link)
            return <NavItem key={item.path} item={item} currentPath={currentPath} currentSearchParams={searchParams} />
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}

SidebarNavigation.displayName = 'SidebarNavigation'

export { SidebarNavigation }
