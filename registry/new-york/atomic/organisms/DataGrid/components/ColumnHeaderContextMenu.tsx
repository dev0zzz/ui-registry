'use client'

import * as React from 'react'
import { createPortal } from 'react-dom'
import { PinIcon, PinOffIcon, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

// ============================================
// Types
// ============================================

export interface ColumnHeaderContextMenuProps {
  /** Column field identifier */
  field: string
  /** Column header display name */
  headerName: string
  /** Current pin state */
  pinnedPosition: 'left' | 'right' | null
  /** Whether pinning is allowed (false for action columns) */
  allowPinning: boolean
  /** Current number of left-pinned columns */
  leftPinnedCount: number
  /** Maximum number of columns that can be pinned left */
  maxLeftPinned?: number
  /** Callback when pin state changes */
  onPinChange: (field: string, position: 'left' | 'right' | null) => void
  /** Callback to move column left in order */
  onMoveLeft?: (field: string) => void
  /** Callback to move column right in order */
  onMoveRight?: (field: string) => void
  /** Current column index (for disable logic) */
  columnIndex?: number
  /** Total column count (for disable logic) */
  totalColumns?: number
  /** Children render function - receives onContextMenu and onClick handlers */
  children: (props: {
    onContextMenu: (e: React.MouseEvent) => void
    onMenuClick: (e: React.MouseEvent) => void
  }) => React.ReactNode
}

// ============================================
// Constants
// ============================================

const DEFAULT_MAX_LEFT_PINNED = 5

// ============================================
// MenuItem Component
// ============================================

interface MenuItemProps {
  children: React.ReactNode
  onClick: () => void
  disabled?: boolean
  className?: string
}

function MenuItem({ children, onClick, disabled, className }: MenuItemProps) {
  return (
    <button
      type='button'
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'flex w-full items-center gap-2 px-2 py-2 text-sm rounded-sm',
        'hover:bg-accent hover:text-accent-foreground',
        'focus:bg-accent focus:text-accent-foreground focus:outline-none',
        'disabled:pointer-events-none disabled:opacity-50',
        className
      )}
    >
      {children}
    </button>
  )
}

function MenuSeparator() {
  return <div className='my-1 h-px bg-border' />
}

function MenuLabel({ children }: { children: React.ReactNode }) {
  return <div className='px-2 py-2 text-xs font-medium text-muted-foreground'>{children}</div>
}

// ============================================
// Component
// ============================================

export function ColumnHeaderContextMenu({
  field,
  headerName,
  pinnedPosition,
  allowPinning,
  leftPinnedCount,
  maxLeftPinned = DEFAULT_MAX_LEFT_PINNED,
  onPinChange,
  onMoveLeft,
  onMoveRight,
  columnIndex = 0,
  totalColumns = 1,
  children
}: ColumnHeaderContextMenuProps) {
  // Menu state
  const [open, setOpen] = React.useState(false)
  const [position, setPosition] = React.useState({ x: 0, y: 0 })
  const menuRef = React.useRef<HTMLDivElement>(null)

  // Calculate if we can pin left (respecting max limit)
  const canPinLeft = pinnedPosition !== 'left' && leftPinnedCount < maxLeftPinned
  const isAtMaxLeftPinned = leftPinnedCount >= maxLeftPinned

  // Handle context menu open (right-click)
  const handleContextMenu = React.useCallback(
    (e: React.MouseEvent) => {
      if (!allowPinning) return
      e.preventDefault()
      e.stopPropagation()
      setPosition({ x: e.clientX, y: e.clientY })
      setOpen(true)
    },
    [allowPinning]
  )

  // Handle menu button click (left-click on menu icon)
  const handleMenuClick = React.useCallback(
    (e: React.MouseEvent) => {
      if (!allowPinning) return
      e.preventDefault()
      e.stopPropagation()
      // Position menu below the clicked element
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
      setPosition({ x: rect.left, y: rect.bottom + 4 })
      setOpen(true)
    },
    [allowPinning]
  )

  // Handle click outside to close
  React.useEffect(() => {
    if (!open) return

    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
      }
    }

    // Use setTimeout to avoid immediate close from the same click
    const timer = setTimeout(() => {
      document.addEventListener('mousedown', handleClickOutside)
      document.addEventListener('keydown', handleEscape)
    }, 0)

    return () => {
      clearTimeout(timer)
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [open])

  // Handle pin actions
  const handlePinLeft = React.useCallback(() => {
    if (canPinLeft) {
      onPinChange(field, 'left')
    }
    setOpen(false)
  }, [field, canPinLeft, onPinChange])

  const handlePinRight = React.useCallback(() => {
    onPinChange(field, 'right')
    setOpen(false)
  }, [field, onPinChange])

  const handleUnpin = React.useCallback(() => {
    onPinChange(field, null)
    setOpen(false)
  }, [field, onPinChange])

  const handleMoveLeft = React.useCallback(() => {
    onMoveLeft?.(field)
    setOpen(false)
  }, [field, onMoveLeft])

  const handleMoveRight = React.useCallback(() => {
    onMoveRight?.(field)
    setOpen(false)
  }, [field, onMoveRight])

  // Render menu via portal
  const menu =
    open &&
    typeof document !== 'undefined' &&
    createPortal(
      <div
        ref={menuRef}
        className='fixed z-50 min-w-[200px] rounded-md border bg-popover p-1 text-popover-foreground shadow-md animate-in fade-in-0 zoom-in-95'
        style={{
          left: position.x,
          top: position.y
        }}
      >
        <MenuLabel>Spalte: {headerName}</MenuLabel>
        <MenuSeparator />

        {/* Pin Left */}
        {pinnedPosition !== 'left' && (
          <MenuItem onClick={handlePinLeft} disabled={isAtMaxLeftPinned}>
            <PinIcon className='h-4 w-4' />
            <span>Links fixieren</span>
            {isAtMaxLeftPinned && <span className='ml-auto text-xs text-muted-foreground'>(max {maxLeftPinned})</span>}
          </MenuItem>
        )}

        {/* Pin Right */}
        {pinnedPosition !== 'right' && (
          <MenuItem onClick={handlePinRight}>
            <PinIcon className='h-4 w-4 rotate-180' />
            <span>Rechts fixieren</span>
          </MenuItem>
        )}

        {/* Unpin (only show if currently pinned) */}
        {pinnedPosition !== null && (
          <>
            <MenuSeparator />
            <MenuItem onClick={handleUnpin}>
              <PinOffIcon className='h-4 w-4' />
              <span>Fixierung aufheben</span>
            </MenuItem>
          </>
        )}

        {/* Move Left/Right */}
        {(onMoveLeft || onMoveRight) && (
          <>
            <MenuSeparator />
            {onMoveLeft && (
              <MenuItem onClick={handleMoveLeft} disabled={columnIndex === 0}>
                <ChevronLeft className='h-4 w-4' />
                <span>Spalte nach links</span>
              </MenuItem>
            )}
            {onMoveRight && (
              <MenuItem onClick={handleMoveRight} disabled={columnIndex >= totalColumns - 1}>
                <ChevronRight className='h-4 w-4' />
                <span>Spalte nach rechts</span>
              </MenuItem>
            )}
          </>
        )}

        {/* Show current state indicator */}
        {pinnedPosition !== null && (
          <>
            <MenuSeparator />
            <div className='px-2 py-2 text-xs text-muted-foreground'>
              Aktuell: {pinnedPosition === 'left' ? 'Links fixiert' : 'Rechts fixiert'}
            </div>
          </>
        )}
      </div>,
      document.body
    )

  return (
    <>
      {children({ onContextMenu: handleContextMenu, onMenuClick: handleMenuClick })}
      {menu}
    </>
  )
}
