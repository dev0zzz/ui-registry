'use client'

import * as React from 'react'
import { useState } from 'react'
import { Search } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/atomic/atoms/Button'
import { Tooltip } from '@/components/atomic/atoms/Tooltip'
import { PopoverRoot, PopoverContent, PopoverTrigger } from '@/components/atomic/atoms/Popover'
import type { SearchEntityType } from '@/components/atomic/atoms/EntityIcon'
import type { SearchFilter, SearchResult } from './config/types'
import { UnifiedSearch } from './UnifiedSearch'

interface UnifiedSearchPopoverProps {
  preset?: string
  enabledEntities?: SearchEntityType[]
  lockedFilters?: SearchFilter[]
  tooltip?: string
  buttonSize?: 'sm' | 'default' | 'lg' | 'icon'
  align?: 'start' | 'center' | 'end'
  side?: 'top' | 'right' | 'bottom' | 'left'
  trigger?: React.ReactNode
  onSelect?: (result: SearchResult) => void
  className?: string
  ref?: React.Ref<HTMLButtonElement>
}

function UnifiedSearchPopover({
  preset = 'sidebar',
  enabledEntities,
  lockedFilters,
  tooltip = 'Suchen (⌘K)',
  buttonSize = 'icon',
  align = 'start',
  side = 'bottom',
  trigger,
  onSelect,
  className,
  ref
}: UnifiedSearchPopoverProps): React.ReactElement {
  const [isOpen, setIsOpen] = useState(false)

  function handleSelect(result: SearchResult): void {
    setIsOpen(false)
    onSelect?.(result)
  }

  const buttonContent = trigger ?? (
    <Button ref={ref} variant='ghost' size={buttonSize} className={cn('shrink-0', className)} aria-label='Suchen'>
      <Search className='h-4 w-4' />
    </Button>
  )

  return (
    <PopoverRoot open={isOpen} onOpenChange={setIsOpen}>
      <Tooltip content={tooltip}>
        <PopoverTrigger asChild>{buttonContent}</PopoverTrigger>
      </Tooltip>

      <PopoverContent align={align} side={side} className='flex max-h-[80vh] w-[600px] max-w-[calc(100vw-5rem)] flex-col overflow-hidden p-2' onOpenAutoFocus={(e) => e.preventDefault()}>
        <UnifiedSearch
          mode='inline'
          preset={preset}
          enabledEntities={enabledEntities}
          lockedFilters={lockedFilters}
          size='sm'
          compactLabels
          showEntityIndicators={false}
          showEntityButtonLabels={false}
          autoFocus
          onSelect={handleSelect}
        />
      </PopoverContent>
    </PopoverRoot>
  )
}

UnifiedSearchPopover.displayName = 'UnifiedSearchPopover'

export { UnifiedSearchPopover }
