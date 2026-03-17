'use client'

import * as React from 'react'

import { PageShell } from '@/components/atomic/templates/PageShell'
import { useNavigationHistory } from '@/hooks/useNavigationHistory'
import { ReportExporter, type ReportResponse } from '@/components/atomic/organisms/ReportExporter'
import type { ReportDto } from '@/api/services/reports.service'

// ============================================
// Types
// ============================================

export interface ReportsPageProps {
  /** Available reports from parent */
  reports: ReportDto[]
  /** Loading state */
  isLoading: boolean
  /** Callback to fetch report data */
  onGetReport: (reportType: string) => Promise<ReportResponse<unknown[]>>
}

// ============================================
// Component
// ============================================

/**
 * ReportsPage - Main reports page template
 *
 * Provides a simple interface for selecting and exporting reports.
 *
 * @example
 * ```tsx
 * <ReportsPage
 *   reports={reports}
 *   isLoading={isLoading}
 *   onGetReport={handleGetReport}
 * />
 * ```
 */
function ReportsPage({ reports, isLoading, onGetReport }: ReportsPageProps): React.JSX.Element {
  // Navigation history hook for forward/back/refresh functionality
  const { canGoForward, goBack, goForward, refresh, isRefreshing } = useNavigationHistory()

  return (
    <PageShell
      showSearch={false}
      onBack={goBack}
      onForward={goForward}
      onRefresh={refresh}
      isRefreshing={isRefreshing}
      canGoForward={canGoForward}
    >
      <div className='flex flex-col gap-4'>
        <h1 className='heading-1'>Reports</h1>
        <ReportExporter reports={reports} isLoading={isLoading} onGetReport={onGetReport} />
      </div>
    </PageShell>
  )
}

ReportsPage.displayName = 'ReportsPage'

export { ReportsPage }
