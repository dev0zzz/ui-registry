'use client'

import { useState, useCallback } from 'react'

const STORAGE_KEY = 'unified-search-recent'
const MAX_RECENT_SEARCHES = 8

function getStoredSearches(): string[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return []
    const parsed = JSON.parse(stored)
    return Array.isArray(parsed) ? parsed.slice(0, MAX_RECENT_SEARCHES) : []
  } catch {
    return []
  }
}

function saveSearches(searches: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(searches.slice(0, MAX_RECENT_SEARCHES)))
  } catch {
    // Silently fail if localStorage is unavailable
  }
}

export interface UseRecentSearchesReturn {
  recentSearches: string[]
  addSearch: (query: string) => void
  removeSearch: (query: string) => void
  clearSearches: () => void
}

export function useRecentSearches(): UseRecentSearchesReturn {
  const [recentSearches, setRecentSearches] = useState<string[]>(getStoredSearches)

  const addSearch = useCallback((query: string) => {
    const trimmed = query.trim()
    if (!trimmed || trimmed.length < 2) return

    setRecentSearches((prev) => {
      const filtered = prev.filter((s) => s !== trimmed)
      const updated = [trimmed, ...filtered].slice(0, MAX_RECENT_SEARCHES)
      saveSearches(updated)
      return updated
    })
  }, [])

  const removeSearch = useCallback((query: string) => {
    setRecentSearches((prev) => {
      const updated = prev.filter((s) => s !== query)
      saveSearches(updated)
      return updated
    })
  }, [])

  const clearSearches = useCallback(() => {
    setRecentSearches([])
    saveSearches([])
  }, [])

  return { recentSearches, addSearch, removeSearch, clearSearches }
}
