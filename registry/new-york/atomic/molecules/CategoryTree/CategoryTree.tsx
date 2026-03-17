'use client'

import * as React from 'react'
import { useState, useMemo } from 'react'
import { ChevronRight, Folder, FolderOpen } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/atomic/atoms/Button'
import type { VideoCategory } from '@/types/spiralothek'

// ============================================
// Types
// ============================================

export interface CategoryTreeProps {
  /** Categories to display */
  categories: VideoCategory[]
  /** Currently selected category name */
  selectedCategory: string
  /** Currently selected subcategory name */
  selectedSubCategory?: string
  /** Selection change handler */
  onCategorySelect: (category: string, subCategory?: string) => void
}

interface TreeItemProps {
  category: VideoCategory
  isSelected: boolean
  selectedSubCategory?: string
  onSelect: (category: string, subCategory?: string) => void
}

// ============================================
// TreeItem Component
// ============================================

function TreeItem({ category, isSelected, selectedSubCategory, onSelect }: TreeItemProps): React.JSX.Element {
  const [isExpanded, setIsExpanded] = useState(isSelected)
  const hasSubCategories = category.subCategories && category.subCategories.length > 0

  const handleToggle = (): void => {
    if (hasSubCategories) {
      setIsExpanded(!isExpanded)
    }
    onSelect(category.category)
  }

  const handleSubCategoryClick = (subCategory: string): void => {
    onSelect(category.category, subCategory)
  }

  const isParentSelected = isSelected && !selectedSubCategory

  return (
    <div className='mb-1'>
      {/* Parent Category */}
      <Button
        variant='ghost'
        onClick={handleToggle}
        className={cn(
          'w-full h-auto flex items-center gap-2 px-3 py-2 rounded-lg justify-start',
          isParentSelected && 'bg-primary/10'
        )}
      >
        {/* Chevron */}
        {hasSubCategories ? (
          <ChevronRight
            size={14}
            className={cn(
              'text-muted-foreground transition-transform duration-200 flex-shrink-0',
              isExpanded && 'rotate-90',
              isParentSelected && 'text-primary'
            )}
          />
        ) : (
          <span className='w-4' />
        )}

        {/* Folder Icon */}
        {isExpanded && hasSubCategories ? (
          <FolderOpen
            size={16}
            className={cn('flex-shrink-0', isParentSelected ? 'text-primary' : 'text-primary/70')}
          />
        ) : (
          <Folder
            size={16}
            className={cn('flex-shrink-0', isParentSelected ? 'text-primary' : 'text-muted-foreground')}
          />
        )}

        {/* Label */}
        <span
          className={cn(
            'flex-1 text-left text-sm truncate',
            isParentSelected ? 'text-primary font-semibold' : 'text-foreground'
          )}
        >
          {category.category}
        </span>

        {/* Count Badge */}
        <span
          className={cn(
            'text-xs px-2 py-1 rounded-md tabular-nums',
            isParentSelected ? 'bg-primary/20 text-primary font-medium' : 'text-muted-foreground'
          )}
        >
          {category.videoCount}
        </span>
      </Button>

      {/* Subcategories */}
      {hasSubCategories && isExpanded && (
        <div className='ml-5 pl-3 border-l-2 border-border mt-1 space-y-1'>
          {category.subCategories?.map((sub) => {
            const isSubSelected = isSelected && selectedSubCategory === sub.category
            return (
              <Button
                variant='ghost'
                key={sub.category}
                onClick={() => handleSubCategoryClick(sub.category)}
                className={cn(
                  'w-full h-auto flex items-center gap-2 px-3 py-2 rounded-md justify-start',
                  isSubSelected && 'bg-primary/10'
                )}
              >
                {/* Dot indicator */}
                <span
                  className={cn(
                    'w-2 h-2 rounded-full flex-shrink-0 transition-colors',
                    isSubSelected ? 'bg-primary' : 'bg-border'
                  )}
                />

                {/* Label */}
                <span
                  className={cn(
                    'flex-1 text-left text-sm truncate',
                    isSubSelected ? 'text-primary font-medium' : 'text-muted-foreground'
                  )}
                >
                  {sub.category}
                </span>

                {/* Count */}
                <span className={cn('text-xs tabular-nums', isSubSelected ? 'text-primary' : 'text-muted-foreground')}>
                  {sub.videoCount}
                </span>
              </Button>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ============================================
// Main Component
// ============================================

/**
 * CategoryTree - Category navigation for Spiralothek sidebar
 *
 * Displays hierarchical category tree with expandable subcategories.
 *
 * @example
 * ```tsx
 * <CategoryTree
 *   categories={categories}
 *   selectedCategory="Videos"
 *   onCategorySelect={(cat, sub) => console.log(cat, sub)}
 * />
 * ```
 */
function CategoryTree({
  categories,
  selectedCategory,
  selectedSubCategory,
  onCategorySelect
}: CategoryTreeProps): React.JSX.Element {
  const totalCount = useMemo(() => {
    return categories.reduce((acc, cat) => acc + parseInt(cat.videoCount || '0'), 0)
  }, [categories])

  return (
    <nav className='flex flex-col h-full'>
      {/* All Items Option */}
      <Button
        variant={selectedCategory === '' ? 'default' : 'ghost'}
        onClick={() => onCategorySelect('')}
        className={cn(
          'w-full h-auto flex items-center gap-2 px-3 py-3 rounded-full mb-3 justify-start',
          selectedCategory === '' ? 'bg-primary text-white shadow-sm hover:bg-primary/90' : 'bg-muted hover:bg-muted/80'
        )}
      >
        <Folder
          size={18}
          className={cn('flex-shrink-0', selectedCategory === '' ? 'text-white' : 'text-muted-foreground')}
        />
        <span
          className={cn(
            'flex-1 text-left text-sm font-medium',
            selectedCategory === '' ? 'text-white' : 'text-foreground'
          )}
        >
          Alle Kategorien
        </span>
        <span
          className={cn(
            'text-xs px-2 py-1 rounded-full tabular-nums font-medium',
            selectedCategory === '' ? 'bg-white/20 text-white' : 'bg-muted-foreground/10 text-muted-foreground'
          )}
        >
          {totalCount}
        </span>
      </Button>

      {/* Category List */}
      <div className='flex-1 overflow-y-auto space-y-1 scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent'>
        {categories.map((category) => (
          <TreeItem
            key={category.category}
            category={category}
            isSelected={selectedCategory === category.category}
            selectedSubCategory={selectedSubCategory}
            onSelect={onCategorySelect}
          />
        ))}
      </div>
    </nav>
  )
}

CategoryTree.displayName = 'CategoryTree'

export { CategoryTree }
