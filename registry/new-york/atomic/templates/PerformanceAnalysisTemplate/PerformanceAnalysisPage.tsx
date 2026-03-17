'use client'

import * as React from 'react'
import { useState } from 'react'
import { User, MapPin, UserCog } from 'lucide-react'

import { PageShell } from '@/components/atomic/templates/PageShell'
import { useNavigationHistory } from '@/hooks/useNavigationHistory'
import { Tabs, TabsList, TabsTrigger } from '@/components/atomic/atoms/Tabs'

// Atomic DataGrid-based performance grids
import { AdmPerformanceGrid } from '@/components/atomic/organisms/AdmPerformanceGrid'
import { RegionPerformanceGrid } from '@/components/atomic/organisms/RegionPerformanceGrid'
import { RmPerformanceGrid } from '@/components/atomic/organisms/RmPerformanceGrid'

// ============================================
// Types
// ============================================

type PerformanceTab = 'adm' | 'region' | 'rm'

// ============================================
// Component
// ============================================

/**
 * PerformanceAnalysisPage - Performance analysis page with tabs
 *
 * Displays performance grids for ADM, Region, and RM with multi-year comparison.
 * Tabs are displayed in the header, info text is shown in the grid toolbar.
 *
 * @example
 * ```tsx
 * <PerformanceAnalysisPage />
 * ```
 */
function PerformanceAnalysisPage(): React.JSX.Element {
  // Navigation history hook for forward/back/refresh functionality
  const { canGoForward, goBack, goForward, refresh, isRefreshing } = useNavigationHistory()

  // Tab state
  const [activeTab, setActiveTab] = useState<PerformanceTab>('adm')

  // Tabs rendered in header (wrapped in Tabs for context)
  const headerTabs = (
    <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as PerformanceTab)} variant='underline'>
      <TabsList className='border-b-0 h-auto'>
        <TabsTrigger value='adm' className='gap-2'>
          <User className='h-4 w-4' />
          ADMs
        </TabsTrigger>
        <TabsTrigger value='region' className='gap-2'>
          <MapPin className='h-4 w-4' />
          Regionen
        </TabsTrigger>
        <TabsTrigger value='rm' className='gap-2'>
          <UserCog className='h-4 w-4' />
          RMs
        </TabsTrigger>
      </TabsList>
    </Tabs>
  )

  return (
    <PageShell
      title='Performance Analyse'
      showSearch={false}
      hideSubheader
      headerSize='compact'
      onBack={goBack}
      onForward={goForward}
      onRefresh={refresh}
      isRefreshing={isRefreshing}
      canGoForward={canGoForward}
      headerContent={headerTabs}
    >
      {activeTab === 'adm' && <AdmPerformanceGrid showExplanation />}
      {activeTab === 'region' && <RegionPerformanceGrid showExplanation />}
      {activeTab === 'rm' && <RmPerformanceGrid showExplanation />}
    </PageShell>
  )
}

PerformanceAnalysisPage.displayName = 'PerformanceAnalysisPage'

export { PerformanceAnalysisPage }
