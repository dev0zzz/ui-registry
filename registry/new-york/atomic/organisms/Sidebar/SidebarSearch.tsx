/**
 * SidebarSearch Component
 *
 * Wrapper for UnifiedSearch that adapts to sidebar collapsed/expanded state.
 * Uses UnifiedSearchPopover when collapsed, UnifiedSearch when expanded.
 *
 * This is a strictly presentational component - parent must provide all callbacks.
 *
 * @example
 * ```tsx
 * <SidebarSearch
 *   onSelect={(result) => router.push(`/info/${result.entityType}/${result.id}`)}
 * />
 * ```
 */

'use client'

import { useEffect, useCallback } from 'react'
import { useSidebar } from '@/components/atomic/organisms/Sidebar'
import { UnifiedSearch, UnifiedSearchPopover } from '@/components/atomic/organisms/UnifiedSearch'
import type { SearchResult } from '@/components/atomic/organisms/UnifiedSearch/config/types'

// ============================================
// Types
// ============================================

export interface SidebarSearchProps {
  /** Override the auto-detected collapsed state */
  forceCollapsed?: boolean
  /** Search preset to use */
  preset?: 'default' | 'sidebar' | 'products' | 'customers' | 'all'
  /** Callback when an entity is selected (required - parent handles navigation) */
  onSelect: (result: SearchResult) => void
}

// ============================================
// Component
// ============================================

function SidebarSearch({ forceCollapsed, preset = 'sidebar', onSelect }: SidebarSearchProps) {
  const { state, isMobile, setOpen, setOpenMobile } = useSidebar()
  // On mobile, always show expanded view
  const isCollapsed = forceCollapsed ?? (!isMobile && state === 'collapsed')

  // On mobile, close the sidebar sheet and navigate
  const handleSelect = useCallback(
    (result: SearchResult) => {
      if (isMobile) {
        setOpenMobile(false)
      }
      onSelect(result)
    },
    [isMobile, setOpenMobile, onSelect]
  )

  // Cmd/Ctrl+K global shortcut to focus sidebar search
  const focusSidebarSearch = useCallback(() => {
    // If sidebar is collapsed, expand it first, then focus after animation
    if (state === 'collapsed') {
      setOpen(true)
      setTimeout(() => {
        const input = document.querySelector<HTMLInputElement>('[data-sidebar-search]')
        input?.focus()
      }, 300) // Wait for sidebar expand animation
    } else {
      const input = document.querySelector<HTMLInputElement>('[data-sidebar-search]')
      input?.focus()
    }
  }, [state, setOpen])

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        focusSidebarSearch()
      }
    }
    document.addEventListener('keydown', handleGlobalKeyDown)
    return () => document.removeEventListener('keydown', handleGlobalKeyDown)
  }, [focusSidebarSearch])

  // Collapsed: Popover with icon button
  if (isCollapsed) {
    return <UnifiedSearchPopover preset={preset} onSelect={handleSelect} />
  }

  // Expanded: Inline search
  // - No filter chips (redirects anyway)
  // - No free text option (synthetic results handle ID patterns)
  // - Compact labels
  return (
    <UnifiedSearch
      preset={preset}
      size='sm'
      compactLabels
      entityIndicatorPosition='right'
      showEntityIndicators={false}
      showShortcut
      showFilterChips
      showEntityButtonLabels={false}
      showFreeText={false}
      onSelect={handleSelect}
    />
  )
}

SidebarSearch.displayName = 'SidebarSearch'

export { SidebarSearch }
