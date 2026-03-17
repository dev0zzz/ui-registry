'use client'

import * as React from 'react'
import dynamic from 'next/dynamic'
import { Download, FileText } from 'lucide-react'

// Atomic Design Components
import { Button } from '@/components/atomic/atoms/Button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/atomic/atoms/Dialog'
import { Skeleton } from '@/components/atomic/atoms/Skeleton'
import { DashboardHeader } from '@/components/atomic/organisms/DashboardHeader'
const ReleaseNotes = dynamic(
  () => import('@/components/atomic/molecules/ReleaseNotes').then((m) => m.ReleaseNotes),
  { ssr: false }
)
import { CurrentWeekOverview } from '@/components/atomic/organisms/CurrentWeekOverview'
import type { DashboardOverviewCardsProps } from '@/components/atomic/organisms/DashboardOverviewCards'

const DashboardOverviewCards = dynamic(
  () =>
    import('@/components/atomic/organisms/DashboardOverviewCards').then(
      (mod) => mod.DashboardOverviewCards
    ),
  {
    loading: () => (
      <div className='grid grid-cols-1 lg:grid-cols-2 gap-4'>
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className='h-[280px] w-full rounded-lg' />
        ))}
      </div>
    ),
  }
)
import type { NotificationGroup, Notification } from '@/components/atomic/molecules/NotificationBell'

// Hooks & Context
import { useAuthContext } from '@/contexts/AuthContext'
import type { WeeklyStarInfo } from '@/components/atomic/organisms/CurrentWeekOverview'
import type { ProductDetailsDto } from '@/api/dtos/productDetailsDto'
import type { ProductSellDetailsDto } from '@/api/dtos/productSellDetailsDto'
import type { ProductStockDto } from '@/api/dtos/productStockDto'

// ============================================
// Types
// ============================================

/** Props for DashboardContent (strictly presentational - no internal hooks) */
export interface DashboardContentProps extends DashboardOverviewCardsProps {
  /** Render function for header - receives header component */
  renderHeader?: (header: React.ReactNode) => React.ReactNode
  /** Weekly star data for CurrentWeekOverview */
  weeklyStarData: WeeklyStarInfo | null
  /** Product data for CurrentWeekOverview */
  weeklyStarProduct: ProductDetailsDto | null
  /** Sell details for CurrentWeekOverview */
  weeklyStarSellDetails: ProductSellDetailsDto | null
  /** Inventory data for CurrentWeekOverview */
  weeklyStarInventory: ProductStockDto[] | null
  /** Loading state for CurrentWeekOverview */
  isLoadingWeeklyStar?: boolean

  // === Notification Props (required - parent provides data) ===
  /** Notification groups (required - parent handles data fetching) */
  notificationGroups: NotificationGroup[]
  /** New customer notifications (displayed as separate group with Building2 icon) */
  newCustomerNotifications?: Notification[]
  /** Unread notification count (required) */
  unreadNotificationCount: number
  /** Callback when notification is clicked (required - parent handles navigation) */
  onNotificationClick: (notification: Notification) => void
  /** Callback when "Mark all read" is clicked */
  onMarkAllRead?: () => void

  // === Navigation Callbacks (required - parent handles behavior) ===
  /** Callback for back navigation (required) */
  onBack: () => void
  /** Callback for forward navigation (required) */
  onForward: () => void
  /** Whether forward navigation is available */
  canGoForward?: boolean
  /** Callback for refresh (required) */
  onRefresh: () => void | Promise<void>
  /** Whether refresh is in progress */
  isRefreshing?: boolean

  // === PWA Props (required - parent handles behavior) ===
  /** Whether PWA install is available (required) */
  isInstallable: boolean
  /** Callback to install PWA (required) */
  onInstall: () => void
}

// ============================================
// Component
// ============================================

function DashboardContent({
  renderHeader,
  weeklyStarData,
  weeklyStarProduct,
  weeklyStarSellDetails,
  weeklyStarInventory,
  isLoadingWeeklyStar = false,
  // Notification props (required)
  notificationGroups,
  newCustomerNotifications,
  unreadNotificationCount,
  onNotificationClick,
  onMarkAllRead,
  // Navigation callbacks (required)
  onBack,
  onForward,
  canGoForward = false,
  onRefresh,
  isRefreshing = false,
  // PWA props (required)
  isInstallable,
  onInstall,
  // Overview cards props
  openOffers,
  openOffersCount,
  isLoadingOpenOffers = false,
  recentContracts,
  recentContractsCount,
  isLoadingRecentContracts = false,
  newCustomers = [],
  newCustomersCount,
  isLoadingNewCustomers = false,
  selectedCustomerYear,
  onCustomerYearChange,
  selectedCustomerMonth,
  onCustomerMonthChange,
  newArticles = [],
  newArticlesCount,
  isLoadingNewArticles = false,
  selectedArticleYear,
  onArticleYearChange,
  selectedArticleMonth,
  onArticleMonthChange,
  onNavigate
}: DashboardContentProps): React.JSX.Element {
  const { loggedInNewUser } = useAuthContext()

  // Release Notes Dialog state (UI-only, not persisted)
  const [isReleaseNotesOpen, setIsReleaseNotesOpen] = React.useState(false)

  // Derive user info from context
  const displayName = React.useMemo(() => {
    if (!loggedInNewUser?.personalData) return ''
    const { firstName, lastName } = loggedInNewUser.personalData
    return `${firstName} ${lastName}`
  }, [loggedInNewUser])

  const rs2Kuerzel = React.useMemo(() => {
    return loggedInNewUser?.rs2Identities?.[0]?.rs2Id || ''
  }, [loggedInNewUser])

  const department = React.useMemo(() => {
    return loggedInNewUser?.department?.name || ''
  }, [loggedInNewUser])

  // Header component
  const header = (
    <DashboardHeader
      userName={displayName}
      userId={rs2Kuerzel}
      department={department}
      date={new Date()}
      notificationGroups={notificationGroups}
      newCustomerNotifications={newCustomerNotifications}
      unreadNotificationCount={unreadNotificationCount}
      onNotificationClick={onNotificationClick}
      onMarkAllRead={onMarkAllRead}
      onBack={onBack}
      onForward={onForward}
      canGoForward={canGoForward}
      onRefresh={onRefresh}
      isRefreshing={isRefreshing}
      actions={
        <>
          {/* Release Notes Button */}
          <Button variant='outline' size='sm' onClick={() => setIsReleaseNotesOpen(true)} className='gap-2'>
            <FileText className='h-4 w-4' />
            <span className='hidden sm:inline'>Release Notes</span>
          </Button>

          {/* PWA Install Button */}
          {isInstallable && (
            <Button variant='outline' size='sm' onClick={onInstall} className='gap-2'>
              <Download className='h-4 w-4' />
              <span className='hidden sm:inline'>App installieren</span>
            </Button>
          )}
        </>
      }
    />
  )

  // Main content
  const content = (
    <>
      <CurrentWeekOverview
        weeklyStarData={weeklyStarData}
        product={weeklyStarProduct}
        sellDetails={weeklyStarSellDetails}
        inventory={weeklyStarInventory}
        isLoading={isLoadingWeeklyStar}
      />

      {/* Overview Cards */}
      <DashboardOverviewCards
        openOffers={openOffers}
        openOffersCount={openOffersCount}
        isLoadingOpenOffers={isLoadingOpenOffers}
        recentContracts={recentContracts}
        recentContractsCount={recentContractsCount}
        isLoadingRecentContracts={isLoadingRecentContracts}
        newCustomers={newCustomers}
        newCustomersCount={newCustomersCount}
        isLoadingNewCustomers={isLoadingNewCustomers}
        selectedCustomerYear={selectedCustomerYear}
        onCustomerYearChange={onCustomerYearChange}
        selectedCustomerMonth={selectedCustomerMonth}
        onCustomerMonthChange={onCustomerMonthChange}
        newArticles={newArticles}
        newArticlesCount={newArticlesCount}
        isLoadingNewArticles={isLoadingNewArticles}
        selectedArticleYear={selectedArticleYear}
        onArticleYearChange={onArticleYearChange}
        selectedArticleMonth={selectedArticleMonth}
        onArticleMonthChange={onArticleMonthChange}
        onNavigate={onNavigate}
      />

      {/* Release Notes Dialog */}
      <Dialog open={isReleaseNotesOpen} onOpenChange={setIsReleaseNotesOpen}>
        <DialogContent className='max-w-3xl max-h-[80vh] overflow-y-auto'>
          <DialogHeader>
            <DialogTitle>Intranet Release Notes</DialogTitle>
          </DialogHeader>
          <ReleaseNotes />
        </DialogContent>
      </Dialog>
    </>
  )

  // If renderHeader is provided, use it (for custom layout)
  // Otherwise, render header + content in a flex column (standalone mode)
  if (renderHeader) {
    return (
      <>
        {renderHeader(header)}
        {content}
      </>
    )
  }

  // Standalone mode: render with basic structure
  return (
    <div className='flex h-full flex-col'>
      <div className='shrink-0'>{header}</div>
      <div className='flex-1 min-h-0 overflow-auto flex flex-col p-3 gap-3'>{content}</div>
    </div>
  )
}

DashboardContent.displayName = 'DashboardContent'

export { DashboardContent }
