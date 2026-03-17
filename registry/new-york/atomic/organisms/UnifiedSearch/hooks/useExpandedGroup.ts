'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import type { SearchEntityType } from '@/components/atomic/atoms/EntityIcon'
import type { SearchResult } from '../config/types'
import { searchService } from '@/api/services/search.service'
import { ENTITY_CONFIGS } from '../config/entityConfigs'

// ============================================
// Constants
// ============================================

const EXPANDED_LIMIT = 200

// ============================================
// Types
// ============================================

export interface UseExpandedGroupReturn {
  /** Currently expanded entity type (null = none) */
  expandedEntity: SearchEntityType | null
  /** Results loaded for the expanded entity */
  expandedResults: SearchResult[]
  /** Whether expanded results are loading */
  isExpandLoading: boolean
  /** Expand a group to show more results */
  expandGroup: (entity: SearchEntityType, query: string) => void
  /** Collapse back to normal view */
  collapseGroup: () => void
}

// ============================================
// Hook
// ============================================

export function useExpandedGroup(searchText: string, activeEntityFilter: SearchEntityType | null): UseExpandedGroupReturn {
  const [expandedEntity, setExpandedEntity] = useState<SearchEntityType | null>(null)
  const [expandedResults, setExpandedResults] = useState<SearchResult[]>([])
  const [isExpandLoading, setIsExpandLoading] = useState(false)
  const abortControllerRef = useRef<AbortController | null>(null)

  // Reset when searchText or activeEntityFilter changes
  useEffect(() => {
    if (expandedEntity) {
      abortControllerRef.current?.abort()
       
      setExpandedEntity(null)
      setExpandedResults([])
      setIsExpandLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentionally only reacting to searchText/activeEntityFilter changes, not expandedEntity
  }, [searchText, activeEntityFilter])

  const expandGroup = useCallback(async (entity: SearchEntityType, query: string) => {
    // Cancel any in-flight request
    abortControllerRef.current?.abort()
    const controller = new AbortController()
    abortControllerRef.current = controller

    setExpandedEntity(entity)
    setIsExpandLoading(true)
    setExpandedResults([])

    try {
      // Use Meilisearch when available (same source as estimatedTotalHits)
      if (process.env.NEXT_PUBLIC_FEATURE_MEILISEARCH === 'true') {
        const response = await searchService.unifiedSearch(query, [entity], EXPANDED_LIMIT, controller.signal)
        if (!controller.signal.aborted && response.data?.data?.data) {
          const entityResults = response.data.data.data[entity] || []
          setExpandedResults(entityResults.slice(0, EXPANDED_LIMIT))
          setIsExpandLoading(false)
          return
        }
      }

      // Fallback: use entity searchFn (hardcoded pageSize, fewer results)
      const config = ENTITY_CONFIGS[entity]
      if (!config?.searchFn) {
        setIsExpandLoading(false)
        return
      }

      const results = await config.searchFn(query, controller.signal)
      if (!controller.signal.aborted) {
        setExpandedResults(results.slice(0, EXPANDED_LIMIT))
        setIsExpandLoading(false)
      }
    } catch {
      if (!controller.signal.aborted) {
        setIsExpandLoading(false)
      }
    }
  }, [])

  const collapseGroup = useCallback(() => {
    abortControllerRef.current?.abort()
    setExpandedEntity(null)
    setExpandedResults([])
    setIsExpandLoading(false)
  }, [])

  return {
    expandedEntity,
    expandedResults,
    isExpandLoading,
    expandGroup,
    collapseGroup
  }
}
