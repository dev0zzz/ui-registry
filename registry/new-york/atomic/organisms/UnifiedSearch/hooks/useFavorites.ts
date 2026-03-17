'use client'

import { useState, useCallback } from 'react'
import type { SearchResult } from '../config/types'

const STORAGE_KEY = 'unified-search-favorites'
const MAX_FAVORITES = 20

export interface FavoriteItem {
  id: string
  entityType: string
  title: string
  subtitle?: string
  description?: string
  image?: string
  badge?: string
  badgeEntityType?: string
  addedAt: number
}

function getStoredFavorites(): FavoriteItem[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return []
    const parsed = JSON.parse(stored)
    return Array.isArray(parsed) ? parsed.slice(0, MAX_FAVORITES) : []
  } catch {
    return []
  }
}

function saveFavorites(favorites: FavoriteItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites.slice(0, MAX_FAVORITES)))
  } catch {
    // Silently fail if localStorage is unavailable
  }
}

export interface UseFavoritesReturn {
  favorites: FavoriteItem[]
  addFavorite: (result: SearchResult) => void
  removeFavorite: (id: string, entityType: string) => void
  isFavorite: (id: string, entityType: string) => boolean
  clearFavorites: () => void
}

export function useFavorites(): UseFavoritesReturn {
  const [favorites, setFavorites] = useState<FavoriteItem[]>(getStoredFavorites)

  const addFavorite = useCallback((result: SearchResult) => {
    setFavorites((prev) => {
      // Don't add duplicates
      if (prev.some((f) => f.id === result.id && f.entityType === result.entityType)) return prev
      const item: FavoriteItem = {
        id: result.id,
        entityType: result.entityType,
        title: result.title,
        subtitle: result.subtitle,
        description: result.description,
        image: result.image,
        badge: result.badge,
        badgeEntityType: result.badgeEntityType,
        addedAt: Date.now()
      }
      const updated = [item, ...prev].slice(0, MAX_FAVORITES)
      saveFavorites(updated)
      return updated
    })
  }, [])

  const removeFavorite = useCallback((id: string, entityType: string) => {
    setFavorites((prev) => {
      const updated = prev.filter((f) => !(f.id === id && f.entityType === entityType))
      saveFavorites(updated)
      return updated
    })
  }, [])

  const isFavorite = useCallback(
    (id: string, entityType: string) => {
      return favorites.some((f) => f.id === id && f.entityType === entityType)
    },
    [favorites]
  )

  const clearFavorites = useCallback(() => {
    setFavorites([])
    saveFavorites([])
  }, [])

  return { favorites, addFavorite, removeFavorite, isFavorite, clearFavorites }
}
