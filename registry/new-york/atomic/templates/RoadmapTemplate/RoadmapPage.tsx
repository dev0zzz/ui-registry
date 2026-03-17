'use client'

import * as React from 'react'
import { useMemo, useState, useCallback, useEffect } from 'react'
import { PageShell } from '@/components/atomic/templates/PageShell'
import { useNavigationHistory } from '@/hooks/useNavigationHistory'
import { RoadmapHeader, type Cycle } from '@/components/atomic/organisms/RoadmapHeader'
import { RoadmapGrid, type WeeklyStarData } from '@/components/atomic/organisms/RoadmapGrid'
import type { WeeklyStarProduct } from '@/components/atomic/molecules/WeeklyStarCell'
import { getWeekNumber } from '@/utilities/date'
import { calculateCycles } from './utils/calculateCycles'

// ============================================
// Types
// ============================================

export interface RoadmapPageProps {
  /** Weekly stars data from parent */
  weeklyStarsData: WeeklyStarData[]
  /** Product lookup map */
  productsMap: Record<string, WeeklyStarProduct | null>
  /** Whether products are still loading */
  isLoadingProducts: boolean
}

// ============================================
// Component
// ============================================

/**
 * RoadmapPage - Main roadmap page with timeline navigation
 *
 * Displays sprint/cycle timeline with navigation controls and
 * strategy grid showing seasons, catalogs, and events.
 *
 * @example
 * ```tsx
 * <RoadmapPage
 *   weeklyStarsData={weeklyStarsData}
 *   productsMap={productsMap}
 *   isLoadingProducts={isLoadingProducts}
 * />
 * ```
 */
function RoadmapPage({ weeklyStarsData, productsMap, isLoadingProducts }: RoadmapPageProps): React.JSX.Element {
  const [currentDateMemo] = useState(() => new Date())
  const currentYear = currentDateMemo.getFullYear()
  const currentKW = getWeekNumber(currentDateMemo)
  const cycles = useMemo(() => calculateCycles(currentYear), [currentYear])

  // Navigation history hook for forward/back/refresh functionality
  const { canGoForward, goBack, goForward, refresh, isRefreshing } = useNavigationHistory()

  const [visibleCycles, setVisibleCycles] = useState([1, 2, 3])

  // Current cycle/sprint info
  const currentInfo = useMemo(() => {
    const currentCycle = cycles.find((cycle) => currentDateMemo >= cycle.startDate && currentDateMemo <= cycle.endDate)
    if (!currentCycle) return null

    const currentSprint = currentCycle.sprints.find(
      (sprint) => currentDateMemo >= sprint.startDate && currentDateMemo <= sprint.endDate
    )

    return {
      cycle: currentCycle,
      sprint: currentSprint
    }
  }, [currentDateMemo, cycles])

  // Navigation: Previous cycles
  const navigateLeft = useCallback(() => {
    const first = visibleCycles[0]
    if (first > 0) {
      const newStart = first - 1
      setVisibleCycles([newStart, newStart + 1, newStart + 2])
    }
  }, [visibleCycles])

  // Navigation: Next cycles
  const navigateRight = useCallback(() => {
    const last = visibleCycles[visibleCycles.length - 1]
    if (last < cycles.length - 1) {
      const newStart = visibleCycles[0] + 1
      setVisibleCycles([newStart, newStart + 1, newStart + 2].filter((idx) => idx < cycles.length))
    }
  }, [visibleCycles, cycles.length])

  // Navigation: Jump to current week
  const jumpToCurrent = useCallback(() => {
    const currentCycleIndex = cycles.findIndex(
      (cycle) => cycle.startDate.getTime() === currentInfo?.cycle.startDate.getTime()
    )
    if (currentCycleIndex !== -1) {
      setVisibleCycles(
        [currentCycleIndex, currentCycleIndex + 1, currentCycleIndex + 2].filter(
          (idx) => idx >= 0 && idx < cycles.length
        )
      )
    }
  }, [currentInfo, cycles])

  // Visible cycles data
  const visibleCyclesData = visibleCycles
    .map((index) => cycles[index])
    .filter((cycle): cycle is Cycle => cycle !== undefined)

  // Jump to current on mount
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- setting initial visible cycles on mount based on current date
    jumpToCurrent()
  }, [jumpToCurrent])

  return (
    <PageShell
      showSearch={false}
      headerSize='compact'
      hideSidebarTrigger
      onBack={goBack}
      onForward={goForward}
      onRefresh={refresh}
      isRefreshing={isRefreshing}
      canGoForward={canGoForward}
    >
      <div className='flex flex-col gap-4 h-full overflow-hidden'>
        <RoadmapHeader
          visibleCyclesData={visibleCyclesData}
          currentDate={currentDateMemo}
          currentKW={currentKW}
          currentInfo={currentInfo}
          onNavigateLeft={navigateLeft}
          onNavigateRight={navigateRight}
          onJumpToCurrent={jumpToCurrent}
        />
        <RoadmapGrid
          visibleCyclesData={visibleCyclesData}
          weeklyStarsData={weeklyStarsData}
          productsMap={productsMap}
          isLoadingProducts={isLoadingProducts}
        />
      </div>
    </PageShell>
  )
}

RoadmapPage.displayName = 'RoadmapPage'

export { RoadmapPage }
