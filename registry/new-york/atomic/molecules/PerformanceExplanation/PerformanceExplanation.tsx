'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

// ============================================
// Types
// ============================================

export interface PerformanceExplanationProps {
  /** Additional class names */
  className?: string
}

// ============================================
// Component
// ============================================

/**
 * PerformanceExplanation - Explanation component for performance analysis data structure
 *
 * Explains the meaning of the two rows in each cell (Gesamt vs. YTD).
 *
 * @example
 * ```tsx
 * <PerformanceExplanation />
 * ```
 */
function PerformanceExplanation({ className }: PerformanceExplanationProps): React.JSX.Element {
  return (
    <div className={cn('w-full mb-2', className)}>
      <div className='flex items-start gap-4 px-3 py-2 bg-primary/10 border border-primary/20 rounded-lg text-xs w-full'>
        <div className='flex flex-col gap-1'>
          <div className='flex items-center gap-1'>
            <span className='font-semibold text-foreground'>Oberer Wert:</span>
            <span className='text-muted-foreground'>Gesamtergebnis des gesamten Jahres</span>
          </div>
          <div className='flex items-center gap-1'>
            <span className='font-semibold text-foreground'>Unterer Wert:</span>
            <span className='text-muted-foreground'>
              Year-to-Date (YTD) - Ergebnis von Jahresbeginn bis zum heutigen Stichtag
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

PerformanceExplanation.displayName = 'PerformanceExplanation'

export { PerformanceExplanation }
