'use client'

import * as React from 'react'
import { useMemo } from 'react'
import { ScrollArea } from '@/components/atomic/atoms/ScrollArea'
import { cn } from '@/lib/utils'
import { WeeklyStarCell, type WeeklyStarProduct } from '@/components/atomic/molecules/WeeklyStarCell'
import { getWeekNumber, getSeasonDates, getBlackWeekDates } from '@/utilities/date'
import type { Sprint, Cycle } from '@/components/atomic/organisms/RoadmapHeader'

// ============================================
// Types
// ============================================

interface SeasonDates {
  releaseKW: number
  auswahlKWs: number[]
  vorbereitungKWs: number[]
  entwicklungKWs: number[]
  feedbackKWs: number[]
  druckKWs: number[]
  schulungKWs: number[]
}

interface BlackWeekDates {
  blackFridayKW: number
  blackWeekKW: number
  auswahlKWs: number[]
  vorbereitungKWs: number[]
  entwicklungKWs: number[]
  feedbackKWs: number[]
  druckKWs: number[]
  schulungKWs: number[]
}

interface SpiralDayDates {
  spiralDayKW: number
}

interface SeasonDateMap {
  FRÜHJAHR: SeasonDates
  SOMMER: SeasonDates
  HERBST: SeasonDates
  HAUPTKATALOG: SeasonDates
  PSA: SeasonDates
  ZERSPANUNG: SeasonDates
  CHEMIE: SeasonDates
  SCHRAUBENKATALOG: SeasonDates
  BLACKWEEK: BlackWeekDates
  SPIRALDAY: SpiralDayDates
  WOCHENSTARS: Record<string, string>
}

/** Weekly star product data */
export interface WeeklyStarData {
  year: number
  week: number
  articleNumber: string
}

/** Props for RoadmapGrid (presentational - data fetching at page level) */
export interface RoadmapGridProps {
  /** Visible cycles data */
  visibleCyclesData: Cycle[]
  /** Weekly stars data (required - fetching at page level) */
  weeklyStarsData: WeeklyStarData[]
  /** Products map keyed by article number */
  productsMap: Record<string, WeeklyStarProduct | null>
  /** Loading state for products */
  isLoadingProducts?: boolean
}

// ============================================
// Constants
// ============================================

const ROADMAP_ROWS = [
  'WOCHENSTARS',
  'HAUPTKATALOG',
  'TopHIT',
  'TopHITIntern',
  'FRÜHJAHR',
  'SOMMER',
  'HERBST',
  'PSA',
  'ZERSPANUNG',
  'CHEMIE',
  'SCHRAUBEN',
  'BLACKWEEK',
  'SPIRALDAY'
] as const

const PHASE_COLORS: Record<string, string> = {
  AUSWAHL: 'bg-primary text-primary-foreground',
  VORBEREITUNG: 'bg-violet text-white',
  ENTWICKLUNG: 'bg-success text-white',
  FEEDBACK: 'bg-warning text-white',
  DRUCK: 'bg-destructive text-white',
  SCHULUNG: 'bg-rare text-rare-foreground',
  'BLACK FRIDAY': 'bg-violet text-violet-foreground',
  'BLACK WEEK': 'bg-violet text-white',
  RELEASE: 'bg-warning-light text-warning-light-foreground',
  'DIGITAL Q1': 'bg-warning-light text-warning-light-foreground',
  'DIGITAL Q2': 'bg-warning-light text-warning-light-foreground',
  'DIGITAL Q3': 'bg-warning-light text-warning-light-foreground',
  'PRINT Q4': 'bg-warning-light text-warning-light-foreground',
  SPIRALDAY: 'bg-warning-light text-warning-light-foreground'
}

const ROW_COLORS: Record<string, string> = {
  WOCHENSTARS: 'bg-warning-light',
  HAUPTKATALOG: 'bg-primary-light',
  TopHIT: 'bg-primary/10',
  TopHITIntern: 'bg-primary/5',
  FRÜHJAHR: 'bg-success-light',
  SOMMER: 'bg-warning-light',
  HERBST: 'bg-warning-light',
  PSA: 'bg-muted',
  ZERSPANUNG: 'bg-muted',
  CHEMIE: 'bg-violet-light',
  SCHRAUBEN: 'bg-muted',
  BLACKWEEK: 'bg-foreground text-background',
  SPIRALDAY: 'bg-primary/20'
}

// ============================================
// Styles
// ============================================

const headerCellClasses =
  'min-w-36 h-12 pt-2 flex items-center justify-center text-base text-foreground font-semibold rounded-md'
const defaultCellClasses =
  'flex-1 min-w-[28%] h-10 m-2 text-foreground font-semibold flex items-center justify-center rounded-md relative'
const wochenstarCellClasses =
  'mb-2 flex-1 min-w-[28%] h-24 text-foreground font-semibold flex items-center justify-center rounded-md relative'

// ============================================
// Helpers
// ============================================

function getYearForKW(sprint: Sprint, kw: number): number {
  const startYear = sprint.startDate.getFullYear()
  const endYear = sprint.endDate.getFullYear()

  if (startYear !== endYear) {
    if (kw >= 51) return startYear
    if (kw <= 3) return endYear
  }
  return startYear
}

function getPhaseText(label: string, kw: number, seasonDates: SeasonDateMap): string {
  const season = seasonDates[label as keyof SeasonDateMap]
  if (!season) return ''

  if (label === 'HAUPTKATALOG') {
    if (kw === 2) return 'RELEASE'
    if (kw === 13) return 'DIGITAL Q1'
    if (kw === 26) return 'DIGITAL Q2'
    if (kw === 40) return 'DIGITAL Q3'
    if (kw === 45) return 'DRUCK'
    return ''
  }

  if (label === 'ZERSPANUNG') {
    if (kw === 9) return 'RELEASE'
    if (kw === 14) return 'ENTWICKLUNG'
    return ''
  }

  if (label === 'CHEMIE') {
    if (kw === 40) return 'RELEASE'
    return ''
  }

  if (label === 'SCHRAUBENKATALOG' || label === 'SCHRAUBEN') {
    if (kw === 45) return 'RELEASE'
    return ''
  }

  if (['FRÜHJAHR', 'SOMMER', 'HERBST', 'PSA'].includes(label)) {
    const seasonData = season as SeasonDates
    if (seasonData.releaseKW === kw) return 'RELEASE'
    if (seasonData.auswahlKWs?.includes(kw)) return 'AUSWAHL'
    if (seasonData.vorbereitungKWs?.includes(kw)) return 'VORBEREITUNG'
    if (seasonData.entwicklungKWs?.includes(kw)) return 'ENTWICKLUNG'
    if (seasonData.feedbackKWs?.includes(kw)) return 'FEEDBACK'
    if (seasonData.druckKWs?.includes(kw)) return 'DRUCK'
    if (seasonData.schulungKWs?.includes(kw)) return 'SCHULUNG'
    return ''
  }

  if (label === 'BLACKWEEK') {
    const blackWeekData = season as BlackWeekDates
    if (kw === blackWeekData.blackFridayKW) return 'BLACK FRIDAY'
    if (kw === blackWeekData.blackWeekKW) return 'BLACK WEEK'
    if (blackWeekData.auswahlKWs?.includes(kw)) return 'AUSWAHL'
    if (blackWeekData.vorbereitungKWs?.includes(kw)) return 'VORBEREITUNG'
    if (blackWeekData.entwicklungKWs?.includes(kw)) return 'ENTWICKLUNG'
    if (blackWeekData.feedbackKWs?.includes(kw)) return 'FEEDBACK'
    if (blackWeekData.druckKWs?.includes(kw)) return 'DRUCK'
    if (blackWeekData.schulungKWs?.includes(kw)) return 'SCHULUNG'
    return ''
  }

  if (label === 'SPIRALDAY') {
    const spiralDayData = season as SpiralDayDates
    if (kw === spiralDayData.spiralDayKW) return 'SPIRALDAY'
    return ''
  }

  return ''
}

// ============================================
// Component
// ============================================

/**
 * RoadmapGrid - Strategy timeline grid for Roadmap page
 *
 * Displays rows for different seasons, catalogs, and events with
 * color-coded phases (AUSWAHL, VORBEREITUNG, etc.)
 *
 * This is a presentational component. Data fetching should happen at the Page level.
 *
 * @example
 * ```tsx
 * <RoadmapGrid
 *   visibleCyclesData={cycles}
 *   weeklyStarsData={weeklyStarsData}
 *   productsMap={productsMap}
 *   isLoadingProducts={isLoading}
 * />
 * ```
 */
function RoadmapGrid({
  visibleCyclesData,
  weeklyStarsData,
  productsMap,
  isLoadingProducts = false
}: RoadmapGridProps): React.JSX.Element {
  const currentDate = new Date()
  const currentKW = getWeekNumber(currentDate)

  // Convert API data to lookup map
  const weeklyStarsMap = useMemo(() => {
    return weeklyStarsData.reduce(
      (acc, star) => {
        const key = `${star.year}-${star.week}`
        acc[key] = star.articleNumber
        return acc
      },
      {} as Record<string, string>
    )
  }, [weeklyStarsData])

  // Get dates for all seasons
  const seasonDates: SeasonDateMap = useMemo(
    () => ({
      FRÜHJAHR: getSeasonDates(0, 15, true),
      SOMMER: getSeasonDates(3, 15),
      HERBST: getSeasonDates(8, 15),
      HAUPTKATALOG: getSeasonDates(1, 15),
      PSA: getSeasonDates(1, 28),
      ZERSPANUNG: getSeasonDates(4, 15),
      CHEMIE: getSeasonDates(5, 15),
      SCHRAUBENKATALOG: getSeasonDates(6, 15),
      BLACKWEEK: getBlackWeekDates(),
      SPIRALDAY: {
        spiralDayKW: getWeekNumber(new Date(2025, 5, 5))
      },
      WOCHENSTARS: weeklyStarsMap
    }),
    [weeklyStarsMap]
  )

  // Render a single row
  const renderRow = (label: string): React.JSX.Element => {
    const rowColor = ROW_COLORS[label] || ''
    return (
      <section
        key={`row-${label}`}
        className='flex gap-2 border-b border-border last:border-none'
        aria-label={`${label} Roadmap Section`}
      >
        <header className={cn(headerCellClasses, label === 'WOCHENSTARS' && 'h-24', rowColor)}>
          {label === 'WOCHENSTARS' ? 'WOCHENSTAR' : label}
        </header>
        <div className='flex flex-1 gap-2'>
          {visibleCyclesData.map((cycle) => (
            <article key={`${label.toLowerCase()}-${cycle.number}`} className='w-1/3 max-w-1/3 flex gap-2'>
              {cycle.sprints.map((sprint) => (
                <section
                  key={`${label.toLowerCase()}-${cycle.number}-${sprint.number}`}
                  className='w-1/2 max-w-1/2 flex gap-2'
                  aria-label={`Sprint ${sprint.number}`}
                >
                  {sprint.kw.map((kw) => {
                    // Special handling for WOCHENSTARS
                    if (label === 'WOCHENSTARS') {
                      const year = getYearForKW(sprint, kw)
                      const lookupKey = `${year}-${kw}`
                      const articleNumber = weeklyStarsMap[lookupKey]

                      if (articleNumber) {
                        const product = productsMap[articleNumber]
                        const isLoading = isLoadingProducts && !product
                        return (
                          <article
                            key={`${label.toLowerCase()}-${cycle.number}-${sprint.number}-${kw}`}
                            className={wochenstarCellClasses}
                          >
                            <WeeklyStarCell product={product} isLoading={isLoading} />
                          </article>
                        )
                      }
                      return (
                        <article
                          key={`${label.toLowerCase()}-${cycle.number}-${sprint.number}-${kw}`}
                          className={wochenstarCellClasses}
                          aria-label={`Empty Wochenstar Cell KW${kw}`}
                        />
                      )
                    }

                    // Standard rows with phase colors
                    const phaseText = getPhaseText(label, kw, seasonDates)
                    const phaseColor = PHASE_COLORS[phaseText] || ''

                    return (
                      <article
                        key={`${label.toLowerCase()}-${cycle.number}-${sprint.number}-${kw}`}
                        className={cn(defaultCellClasses, phaseColor)}
                        aria-label={phaseText ? `${phaseText} Phase KW${kw}` : `Empty Cell KW${kw}`}
                      >
                        {phaseText && (
                          <div className='w-full flex items-center justify-center px-2 overflow-hidden'>
                            <span className='sr-only'>{phaseText}</span>
                            <p className='text-xs rounded-md block truncate'>{phaseText}</p>
                          </div>
                        )}
                      </article>
                    )
                  })}
                </section>
              ))}
            </article>
          ))}
        </div>
      </section>
    )
  }

  // Calculate current KW highlight position
  const flatKWs = visibleCyclesData.flatMap((cycle) => cycle.sprints.flatMap((sprint) => sprint.kw))
  const currentKWPosition = flatKWs.findIndex((kw) => kw === currentKW)

  return (
    <ScrollArea className='max-h-full'>
      <main className='w-full' aria-label='Strategy Roadmap'>
        <div className='flex flex-col gap-2'>
          <div className='relative'>
            {/* Current KW highlight */}
            {currentKWPosition !== -1 && (
              <div
                key='current-kw-highlight'
                className='absolute bg-primary/10 top-0 h-full pointer-events-none rounded-md'
                style={{
                  left: `calc(144px + 8px + ${currentKWPosition} * ((100% - 144px) / 12))`,
                  width: 'calc((100% - 144px - 40px - 48px) / 12)'
                }}
              />
            )}
            <div className='flex flex-col'>{ROADMAP_ROWS.map((label) => renderRow(label))}</div>
          </div>
        </div>
      </main>
    </ScrollArea>
  )
}

RoadmapGrid.displayName = 'RoadmapGrid'

export { RoadmapGrid }
