/**
 * useKeyboardNavigation Hook
 *
 * Handles keyboard navigation for search results:
 * - Arrow Up/Down to navigate
 * - Enter to select
 * - Escape to close
 * - Tab to exit (don't trap focus)
 *
 * Uses a flat index approach (State Machine Pattern) instead of nested if/else.
 */

'use client'

import { useState, useCallback, useMemo, useEffect } from 'react'
import type { SearchEntityType } from '@/components/atomic/atoms/EntityIcon'
import type {
  GroupedSearchResults,
  SearchResult,
  FlatNavigationItem,
  UseKeyboardNavigationReturn
} from '../config/types'

// ============================================
// Types
// ============================================

interface UseKeyboardNavigationOptions {
  /** Grouped search results */
  results: GroupedSearchResults
  /** Whether the dropdown is open */
  isOpen: boolean
  /** Callback when an item is selected */
  onSelect: (item: FlatNavigationItem) => void
  /** Callback to close the dropdown */
  onClose: () => void
  /** Current search query (for free text option) */
  query?: string
  /** Whether to show free text option */
  showFreeText?: boolean
  /** Entity types for table search options */
  tableSearchEntities?: SearchEntityType[]
  /** Active entity filter — only include results from this entity type */
  activeEntityFilter?: SearchEntityType | null
}

// ============================================
// Hook
// ============================================

export function useKeyboardNavigation({
  results,
  isOpen,
  onSelect,
  onClose,
  query = '',
  showFreeText = false,
  tableSearchEntities = [],
  activeEntityFilter = null
}: UseKeyboardNavigationOptions): UseKeyboardNavigationReturn {
  const [selectedIndex, setSelectedIndex] = useState(-1)

  // Flatten all items into a single navigable list
  // IMPORTANT: Order must match visual render order in SearchResults.tsx:
  // 1. FreeText → 2. Results → 3. TableSearch
  const flatItems = useMemo((): FlatNavigationItem[] => {
    const items: FlatNavigationItem[] = []

    // 1. Free text option (if enabled and has query)
    if (showFreeText && query.trim().length > 0) {
      items.push({ type: 'freeText', value: query })
    }

    // 2. All search results (grouped) - BEFORE TableSearch to match visual order
    // Order by typical ID length: shorter IDs first (ADM 1-3 digits, IDM 2 chars, etc.)
    const entityOrder: SearchEntityType[] = [
      'adm', // 1-3 digits
      'idm', // 2 characters
      'family', // 4 characters
      'supplier', // up to 6 digits
      'customer', // 6 digits
      'companyGroup', // 6 digits (55xxxx)
      'product', // 7 characters
      'contact',
      'offer',
      'contract',
      'order',
      'invoice',
      'salesOrder',
      'deliveryNote'
    ]

    entityOrder.forEach((entityType) => {
      // Skip entities not matching the active filter
      if (activeEntityFilter && entityType !== activeEntityFilter) return
      const entityResults = results[entityType]
      if (entityResults && entityResults.length > 0) {
        entityResults.forEach((result) => {
          items.push({ type: 'result', result })
        })
      }
    })

    // 3. Table search options (at the end, matching visual position)
    tableSearchEntities.forEach((entityType) => {
      items.push({ type: 'tableSearch', entityType })
    })

    return items
  }, [results, query, showFreeText, tableSearchEntities, activeEntityFilter])

  // Find index of first actual result (skip freeText and tableSearch)
  const firstResultIndex = useMemo(() => {
    return flatItems.findIndex((item) => item.type === 'result')
  }, [flatItems])

  // Reset selection when items change or dropdown closes
  useEffect(() => {
    if (!isOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- resetting keyboard navigation state when dropdown closes
      setSelectedIndex(-1)
    } else if (flatItems.length > 0 && selectedIndex === -1) {
      // Auto-select first RESULT (not freeText/tableSearch) for better UX
      // User expects Enter to select the visible search result
      const targetIndex = firstResultIndex >= 0 ? firstResultIndex : 0
       
      setSelectedIndex(targetIndex)
    }
  }, [isOpen, flatItems.length, selectedIndex, firstResultIndex])

  // Reset selection when results change significantly
  useEffect(() => {
    if (selectedIndex >= flatItems.length) {
      // Prefer first result over index 0 (which might be freeText/tableSearch)
      const targetIndex = firstResultIndex >= 0 ? firstResultIndex : flatItems.length > 0 ? 0 : -1
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clamping selection index when results shrink
      setSelectedIndex(targetIndex)
    }
  }, [flatItems.length, selectedIndex, firstResultIndex])

  // Scroll selected item into view when navigating with keyboard
  useEffect(() => {
    if (!isOpen || selectedIndex < 0) return

    // Small delay to ensure DOM is updated
    requestAnimationFrame(() => {
      // Use more specific selector to avoid conflicts with multiple search dropdowns
      const selectedElement = document.querySelector('[role="listbox"] [data-selected="true"]')
      if (selectedElement) {
        selectedElement.scrollIntoView({
          block: 'nearest',
          behavior: 'smooth'
        })
      }
    })
  }, [selectedIndex, isOpen])

  // Handle keyboard events
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!isOpen || flatItems.length === 0) {
        // Open on arrow down if closed
        if (e.key === 'ArrowDown' && !isOpen) {
          return // Let parent handle opening
        }
        return
      }

      switch (e.key) {
        case 'ArrowDown': {
          e.preventDefault()
          setSelectedIndex((prev) => {
            const next = prev + 1
            return next >= flatItems.length ? 0 : next // Wrap around
          })
          break
        }

        case 'ArrowUp': {
          e.preventDefault()
          setSelectedIndex((prev) => {
            const next = prev - 1
            return next < 0 ? flatItems.length - 1 : next // Wrap around
          })
          break
        }

        case 'Enter': {
          e.preventDefault()

          // Count actual results (exclude freeText and tableSearch)
          const resultCount = flatItems.filter((item) => item.type === 'result').length

          // Single result optimization: Always select the only result
          // This is a common UX pattern (VS Code, Google, etc.)
          if (resultCount === 1 && firstResultIndex >= 0) {
            onSelect(flatItems[firstResultIndex])
            break
          }

          // Normal flow: Use selected index or fallback to first result
          if (selectedIndex >= 0 && selectedIndex < flatItems.length) {
            onSelect(flatItems[selectedIndex])
          } else if (firstResultIndex >= 0) {
            onSelect(flatItems[firstResultIndex])
          } else if (flatItems.length > 0) {
            // Fallback: select first item (typically freeText) when useEffect
            // hasn't set selectedIndex yet (race condition on fast Enter)
            onSelect(flatItems[0])
          }
          break
        }

        case 'Escape': {
          e.preventDefault()
          onClose()
          break
        }

        case 'Tab': {
          // Don't prevent default - let focus move naturally
          onClose()
          break
        }

        case 'Home': {
          e.preventDefault()
          setSelectedIndex(0)
          break
        }

        case 'End': {
          e.preventDefault()
          setSelectedIndex(flatItems.length - 1)
          break
        }

        default:
          // Other keys: do nothing, let input handle them
          break
      }
    },
    [isOpen, flatItems, selectedIndex, firstResultIndex, onSelect, onClose]
  )

  // Reset selection manually
  const resetSelection = useCallback(() => {
    setSelectedIndex(-1)
  }, [])

  return {
    selectedIndex,
    handleKeyDown,
    resetSelection
  }
}

// ============================================
// Helper: Get flat index for a specific result
// ============================================

export function getFlatIndexForResult(flatItems: FlatNavigationItem[], result: SearchResult): number {
  return flatItems.findIndex(
    (item) => item.type === 'result' && item.result.id === result.id && item.result.entityType === result.entityType
  )
}

// ============================================
// Helper: Check if an item is selected
// ============================================

export function isItemSelected(
  flatItems: FlatNavigationItem[],
  selectedIndex: number,
  item: FlatNavigationItem
): boolean {
  if (selectedIndex < 0 || selectedIndex >= flatItems.length) return false
  const selected = flatItems[selectedIndex]

  if (item.type === 'freeText' && selected.type === 'freeText') {
    return true
  }

  if (item.type === 'tableSearch' && selected.type === 'tableSearch') {
    return item.entityType === selected.entityType
  }

  if (item.type === 'result' && selected.type === 'result') {
    return item.result.id === selected.result.id && item.result.entityType === selected.result.entityType
  }

  return false
}
