'use client'

import * as React from 'react'
import { useEffect, useState, useCallback, useRef } from 'react'
import { Search, X } from 'lucide-react'
import { useDebouncedCallback } from 'use-debounce'
import { cn } from '@/lib/utils'
import { Input } from '@/components/atomic/atoms/Input'
import { Kbd } from '@/components/atomic/atoms/Kbd'
import { Button } from '@/components/atomic/atoms/Button'

// ============================================
// Types
// ============================================

export interface MediaSearchProps {
  /** Current search value */
  value: string
  /** Search value change handler */
  onChange: (value: string) => void
  /** Placeholder text */
  placeholder?: string
  /** Total result count for display */
  totalCount?: number
  /** Show result count below input */
  showResultCount?: boolean
  /** Additional class name */
  className?: string
}

// ============================================
// Component
// ============================================

/**
 * MediaSearch - Search input for media catalog
 *
 * Debounced search input with Ctrl+K keyboard shortcut.
 *
 * @example
 * ```tsx
 * <MediaSearch
 *   value={searchQuery}
 *   onChange={setSearchQuery}
 *   placeholder="Videos & Dokumente suchen..."
 * />
 * ```
 */
function MediaSearch({
  value,
  onChange,
  placeholder = 'Videos & Dokumente suchen...',
  totalCount,
  showResultCount = false,
  className
}: MediaSearchProps): React.JSX.Element {
  const [localValue, setLocalValue] = useState(value)
  const inputRef = useRef<HTMLInputElement>(null)

  const debouncedOnChange = useDebouncedCallback((searchValue: string) => {
    onChange(searchValue)
  }, 300)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const newValue = e.target.value
    setLocalValue(newValue)
    debouncedOnChange(newValue)
  }

  const handleClear = (): void => {
    setLocalValue('')
    onChange('')
    inputRef.current?.focus()
  }

  // Keyboard shortcut handler - focus the input element
  const handleKeyboardShortcut = useCallback((e: KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault()
      inputRef.current?.focus()
    }
  }, [])

  useEffect(() => {
    document.addEventListener('keydown', handleKeyboardShortcut)
    return () => document.removeEventListener('keydown', handleKeyboardShortcut)
  }, [handleKeyboardShortcut])

  // Sync external value changes
  useEffect(() => {
    setLocalValue(value)
  }, [value])

  return (
    <div className={cn('relative', className)}>
      <div className='relative'>
        <Search
          size={16}
          className='absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none'
        />
        <Input
          ref={inputRef}
          type='text'
          value={localValue}
          onChange={handleChange}
          placeholder={placeholder}
          className='pl-9 pr-20 h-9 text-sm'
        />
        <div className='absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1'>
          {localValue ? (
            <Button variant='ghost' size='icon' onClick={handleClear} className='h-6 w-6' aria-label='Suche leeren'>
              <X size={14} className='text-muted-foreground' />
            </Button>
          ) : (
            <Kbd className='text-xs px-2 py-1'>
              <span className='text-[10px]'>Ctrl</span>+K
            </Kbd>
          )}
        </div>
      </div>
      {showResultCount && localValue && totalCount !== undefined && (
        <p className='text-xs text-muted-foreground mt-2 px-1'>
          {totalCount} Ergebnis{totalCount !== 1 ? 'se' : ''} gefunden
        </p>
      )}
    </div>
  )
}

MediaSearch.displayName = 'MediaSearch'

export { MediaSearch }
