'use client'

import * as React from 'react'
import { RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/atomic/atoms/Button'
import { SidebarTrigger } from '@/components/atomic/organisms/Sidebar'

// ============================================
// Types
// ============================================

export interface Sprint {
  number: number
  startDate: Date
  endDate: Date
  kw: number[]
}

export interface Cycle {
  number: number
  startDate: Date
  endDate: Date
  sprints: Sprint[]
}

export interface CurrentInfo {
  cycle: Cycle
  sprint?: Sprint
}

export interface RoadmapHeaderProps {
  /** Visible cycles data */
  visibleCyclesData: Cycle[]
  /** Current date */
  currentDate: Date
  /** Current calendar week */
  currentKW: number
  /** Current cycle/sprint info */
  currentInfo: CurrentInfo | null
  /** Navigate to previous cycles */
  onNavigateLeft: () => void
  /** Navigate to next cycles */
  onNavigateRight: () => void
  /** Jump to current week */
  onJumpToCurrent: () => void
}

// ============================================
// Styles
// ============================================

const headerCellClasses =
  'min-w-36 h-12 flex items-center justify-center text-base uppercase tracking-wider bg-muted text-foreground font-semibold rounded-md'
const cycleBarClasses =
  'flex-1 min-w-[31%] bg-muted text-foreground font-semibold rounded-md text-lg transition-colors duration-200'
const sprintBarClasses =
  'flex-1 min-w-[31%] bg-muted/70 text-foreground font-semibold rounded-md transition-colors duration-200'
const kwBarClasses =
  'flex-1 min-w-[31%] bg-muted/50 text-foreground font-semibold rounded-md transition-colors duration-200'
const currentItemClasses = '!bg-primary/20 !text-primary ring-2 ring-primary/30'

// ============================================
// Helpers
// ============================================

function formatDateWithoutYear(date: Date): string {
  return date.toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit'
  })
}

// ============================================
// Component
// ============================================

/**
 * RoadmapHeader - Navigation and timeline header for Roadmap page
 *
 * Displays navigation controls and three rows of timeline information:
 * - Cycles (Zyklus)
 * - Sprints
 * - Calendar weeks (KW)
 *
 * @example
 * ```tsx
 * <RoadmapHeader
 *   visibleCyclesData={cycles}
 *   currentDate={new Date()}
 *   currentKW={3}
 *   currentInfo={{ cycle, sprint }}
 *   onNavigateLeft={() => {}}
 *   onNavigateRight={() => {}}
 *   onJumpToCurrent={() => {}}
 * />
 * ```
 */
function RoadmapHeader({
  visibleCyclesData,
  currentDate,
  currentKW,
  currentInfo,
  onNavigateLeft,
  onNavigateRight,
  onJumpToCurrent
}: RoadmapHeaderProps): React.JSX.Element {
  return (
    <header className='flex flex-col gap-4'>
      {/* Navigation controls */}
      <nav className='flex items-center justify-between w-full h-12 px-1' aria-label='Roadmap Navigation'>
        <div className='flex items-center gap-2'>
          <SidebarTrigger />
          <Button variant='ghost' size='icon' onClick={onJumpToCurrent} aria-label='Zur aktuellen Woche springen'>
            <RotateCcw className='h-4 w-4' />
          </Button>
          <Button variant='ghost' size='icon' onClick={onNavigateLeft} aria-label='Vorherige Zyklen'>
            <ChevronLeft className='h-4 w-4' />
          </Button>
        </div>

        <div className='flex gap-2 items-center text-sm font-medium text-foreground'>
          {currentInfo && (
            <>
              <span className='bg-muted px-3 py-2 rounded-md'>Zyklus {currentInfo.cycle.number}</span>
              <span className='bg-muted px-3 py-2 rounded-md'>Sprint {currentInfo.sprint?.number}</span>
            </>
          )}
          <span className='bg-primary/20 text-primary px-3 py-2 rounded-md font-semibold'>
            Kalenderwoche {currentKW}
          </span>
          <span className='bg-muted/50 px-3 py-2 rounded-md'>
            {currentDate.toLocaleDateString('de-DE', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric'
            })}
          </span>
        </div>

        <Button variant='ghost' size='icon' onClick={onNavigateRight} aria-label='Nächste Zyklen'>
          <ChevronRight className='h-4 w-4' />
        </Button>
      </nav>

      {/* Timeline rows */}
      <section className='space-y-2' aria-label='Roadmap Timeline'>
        {/* ZYKLUS Row */}
        <section className='flex mb-2 gap-2' aria-label='Zyklen'>
          <header className={headerCellClasses}>Zyklus</header>
          <div className='flex flex-1 gap-2'>
            {visibleCyclesData.map((cycle) => {
              const isCurrentTimeframe = currentDate >= cycle.startDate && currentDate <= cycle.endDate
              return (
                <article
                  key={cycle.number}
                  className={cn(
                    cycleBarClasses,
                    isCurrentTimeframe && currentItemClasses,
                    'flex flex-col items-center justify-center h-12'
                  )}
                  aria-label={`Zyklus ${cycle.number}`}
                  aria-current={isCurrentTimeframe ? 'true' : undefined}
                >
                  <h2 className='heading-3'>Z{cycle.number}</h2>
                </article>
              )
            })}
          </div>
        </section>

        {/* Sprints Row */}
        <section className='flex mb-2 gap-2' aria-label='Sprints'>
          <header className={cn(headerCellClasses, 'bg-muted/70')}>Sprint</header>
          <div className='flex flex-1 gap-2'>
            {visibleCyclesData.map((cycle) => (
              <div key={`sprint-${cycle.number}`} className='flex-1 min-w-[31%] flex gap-2'>
                {cycle.sprints.map((sprint) => {
                  const isCurrentSprint = currentDate >= sprint.startDate && currentDate <= sprint.endDate
                  return (
                    <article
                      key={`sprint-${cycle.number}-${sprint.number}`}
                      className={cn(
                        sprintBarClasses,
                        isCurrentSprint && currentItemClasses,
                        'flex flex-col items-center justify-center h-12'
                      )}
                      aria-label={`Sprint ${sprint.number} von Zyklus ${cycle.number}`}
                      aria-current={isCurrentSprint ? 'true' : undefined}
                    >
                      <h3 className='heading-3'>SP{sprint.number}</h3>
                    </article>
                  )
                })}
              </div>
            ))}
          </div>
        </section>

        {/* KW Row */}
        <section className='flex gap-2' aria-label='Kalenderwochen'>
          <header className={cn(headerCellClasses, 'bg-muted/50')}>Woche</header>
          <div className='flex flex-1 gap-2'>
            {visibleCyclesData.map((cycle) => (
              <div key={`kw-${cycle.number}`} className='flex-1 min-w-[31%] flex gap-2'>
                {cycle.sprints.map((sprint) => {
                  const isCurrentSprint = currentDate >= sprint.startDate && currentDate <= sprint.endDate
                  return (
                    <div key={`kw-${cycle.number}-${sprint.number}`} className='flex-1 flex gap-2'>
                      {sprint.kw.map((kw) => {
                        const isCurrentKW = currentKW === kw && isCurrentSprint
                        const weekDates = (() => {
                          const sprintStart = new Date(sprint.startDate)
                          const weekStart = new Date(sprintStart)
                          weekStart.setDate(sprintStart.getDate() + (kw - sprint.kw[0]) * 7)
                          const weekEnd = new Date(weekStart)
                          weekEnd.setDate(weekStart.getDate() + 6)
                          return { weekStart, weekEnd }
                        })()

                        return (
                          <article
                            key={`kw-${cycle.number}-${sprint.number}-${kw}`}
                            className={cn(
                              kwBarClasses,
                              isCurrentKW && currentItemClasses,
                              'flex flex-col items-center justify-center h-12'
                            )}
                            aria-label={`Kalenderwoche ${kw}`}
                            aria-current={isCurrentKW ? 'true' : undefined}
                          >
                            <h4 className='heading-3'>KW{kw}</h4>
                            <time
                              className='text-xs -mt-1 opacity-70'
                              dateTime={`${weekDates.weekStart.toISOString()}/${weekDates.weekEnd.toISOString()}`}
                            >
                              {formatDateWithoutYear(weekDates.weekStart)}-{formatDateWithoutYear(weekDates.weekEnd)}
                            </time>
                          </article>
                        )
                      })}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </section>
      </section>
    </header>
  )
}

RoadmapHeader.displayName = 'RoadmapHeader'

export { RoadmapHeader }
