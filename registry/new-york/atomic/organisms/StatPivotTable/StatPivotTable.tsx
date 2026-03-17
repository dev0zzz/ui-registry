'use client'

import { useState, useMemo, useCallback } from 'react'
import { Info, BarChart3 } from 'lucide-react'
import { Table, TableBody, TableRow, TableCell, TableHeader, TableHead } from '@/components/atomic/atoms/Table'
import { ScrollArea } from '@/components/atomic/atoms/ScrollArea'
import { Switch } from '@/components/atomic/atoms/Switch'
import { Button } from '@/components/atomic/atoms/Button'
import { Popover } from '@/components/atomic/atoms/Popover'
import { ToggleGroup, ToggleGroupItem } from '@/components/atomic/atoms/ToggleGroup'
import { StatTableHeader, KpiInfoPopoverContent } from '@/components/atomic/molecules/StatTableHeader'
import { StatKpiCells } from '@/components/atomic/molecules/StatKpiCells'
import { StatMonthCells } from '@/components/atomic/molecules/StatMonthCells'
import { cn } from '@/lib/utils'
import { useMonthOrdering } from './hooks/useMonthOrdering'
import { useStatData } from './hooks/useStatData'
import { StatChartsModal } from './components/StatChartsModal'
import type { StatPivotTableProps, YearlyStatBase } from './types'

// ============================================
// Constants
// ============================================

/** Default years to display (current year + 4 previous) */
const DEFAULT_YEAR_COUNT = 5

/** Mobile view modes */
type MobileView = 'monate' | 'kennzahlen'

// ============================================
// Helpers
// ============================================

/**
 * Generate link href for entity detail page
 */
function generateLinkHref(
  entityType: 'product' | 'supplier' | 'customer',
  entityId: string,
  month: string,
  year: number,
  customerId?: string
): string {
  const params = new URLSearchParams({ year: String(year), month })

  switch (entityType) {
    case 'product': {
      params.set('activeTab', 'sells')
      const basePath = customerId ? `/info/product/${entityId}/${customerId}` : `/info/product/${entityId}`
      return `${basePath}?${params.toString()}`
    }
    case 'supplier':
      params.set('activeTab', 'sales')
      return `/info/supplier/${entityId}?${params.toString()}`
    case 'customer':
      params.set('activeTab', 'sales')
      return `/info/customer/${entityId}?${params.toString()}`
    default:
      return '#'
  }
}

// ============================================
// Component
// ============================================

/**
 * StatPivotTable - Main statistics pivot table organism
 *
 * A complex table displaying yearly and monthly statistics with:
 * - Configurable KPI columns with formatting and colors
 * - Monthly sales data with links to detail views
 * - Rolling/normal month ordering toggle
 * - Family/individual product toggle (for products)
 * - Permission-based column visibility
 * - Empty state handling for pre-creation dates
 * - Responsive: Desktop shows combined, Mobile/Tablet shows tabs
 *
 * @example
 * ```tsx
 * <StatPivotTable
 *   data={productStatistics}
 *   kpiColumns={productKpiColumns}
 *   entityType="product"
 *   entityId="12345"
 *   creationDate="2023-06-15"
 *   showFamilyToggle
 *   useFamily={useFamily}
 *   onUseFamilyChange={setUseFamily}
 * />
 * ```
 */
function StatPivotTable<T extends YearlyStatBase>({
  data,
  kpiColumns,
  entityType,
  entityId,
  creationDate,
  customerId,
  showFamilyToggle = false,
  useFamily = false,
  onUseFamilyChange,
  showVariantToggle = false,
  useVariant = false,
  onUseVariantChange,
  brancheStatistics,
  isLoadingBrancheStatistics,
  costPrice,
  permissions = { canSeeConsumptions: true },
  isRestrictedMode = false,
  getLinkHref: customGetLinkHref
}: StatPivotTableProps<T>) {
  // State for rolling mode toggle
  const [isRolling, setIsRolling] = useState(false)
  // State for mobile view mode
  const [mobileView, setMobileView] = useState<MobileView>('monate')
  // State for charts modal
  const [isChartsModalOpen, setIsChartsModalOpen] = useState(false)
  // State for monthly mode (Verkauf vs. Verbrauch)
  const [monthlyMode, setMonthlyMode] = useState<'verkauf' | 'verbrauch'>('verkauf')

  // Hooks for month ordering and data management
  const { months, currentMonth, currentYear } = useMonthOrdering(isRolling)
  const { getYearData, getOrderedYearData, hasDataForYear, isYearBeforeCreation } = useStatData(data, isRolling)

  // Calculate years to display
  const years = useMemo(() => {
    return Array.from({ length: DEFAULT_YEAR_COUNT }, (_, i) => currentYear - i)
  }, [currentYear])

  // Link generator function - use custom if provided, otherwise default
  const getLinkHref = useCallback(
    (month: string, year: number) => {
      if (customGetLinkHref) {
        return customGetLinkHref(month, year)
      }
      return generateLinkHref(entityType, entityId, month, year, customerId)
    },
    [customGetLinkHref, entityType, entityId, customerId]
  )

  // Filter columns based on permissions and restricted mode
  const visibleKpiColumns = kpiColumns.filter(
    (col) => (!col.permission || permissions?.canSeeConsumptions) && !(col.restricted && isRestrictedMode)
  )

  // Controls slot for desktop header (horizontal layout in Kennzahlen header)
  const controlsSlot = useMemo(
    () => (
      <div className='flex items-center gap-3'>
        {/* Monthly mode toggle (Verkauf/Verbrauch) - only when consumptions visible */}
        {permissions?.canSeeConsumptions && (
          <ToggleGroup
            type='single'
            value={monthlyMode}
            onValueChange={(v) => v && setMonthlyMode(v as 'verkauf' | 'verbrauch')}
            size='sm'
            className='bg-muted rounded-md gap-0 pointer-events-auto'
          >
            <ToggleGroupItem
              value='verkauf'
              className='px-2 text-[11px] rounded-none first:rounded-l-md last:rounded-r-md data-[state=on]:bg-primary data-[state=on]:text-primary-foreground'
            >
              Verk.
            </ToggleGroupItem>
            <ToggleGroupItem
              value='verbrauch'
              className='px-2 text-[11px] rounded-none first:rounded-l-md last:rounded-r-md data-[state=on]:bg-primary data-[state=on]:text-primary-foreground'
            >
              Verbr.
            </ToggleGroupItem>
          </ToggleGroup>
        )}

        {/* Rolling toggle */}
        { }
        <label className='flex items-center gap-1 cursor-pointer pointer-events-auto'>
          <Switch size='sm' checked={isRolling} onCheckedChange={setIsRolling} />
          <span className='text-[11px] text-muted-foreground'>Gleit.</span>
        </label>

        {/* Family toggle (products only) */}
        {showFamilyToggle && onUseFamilyChange && (
           
          <label className='flex items-center gap-1 cursor-pointer pointer-events-auto'>
            <Switch
              size='sm'
              checked={useFamily}
              onCheckedChange={(value) => {
                onUseFamilyChange(value)
                // Deactivate variant toggle when family is activated
                if (value && onUseVariantChange) {
                  onUseVariantChange(false)
                }
              }}
            />
            <span className='text-[11px] text-muted-foreground'>Fam.</span>
          </label>
        )}

        {/* Variant toggle (products with variations only) */}
        {showVariantToggle && onUseVariantChange && (
           
          <label className='flex items-center gap-1 cursor-pointer pointer-events-auto'>
            <Switch
              size='sm'
              checked={useVariant}
              onCheckedChange={(value) => {
                onUseVariantChange(value)
                // Deactivate family toggle when variant is activated
                if (value && onUseFamilyChange) {
                  onUseFamilyChange(false)
                }
              }}
            />
            <span className='text-[11px] text-muted-foreground'>Var.</span>
          </label>
        )}

        {/* Chart button (rightmost) */}
        <Button
          variant='ghost'
          size='icon'
          className='h-5 w-5 pointer-events-auto'
          onClick={() => setIsChartsModalOpen(true)}
          title='Statistik-Visualisierung öffnen'
        >
          <BarChart3 className='h-3.5 w-3.5 text-primary' />
        </Button>
      </div>
    ),
    [
      isRolling,
      showFamilyToggle,
      useFamily,
      onUseFamilyChange,
      showVariantToggle,
      useVariant,
      onUseVariantChange,
      monthlyMode,
      permissions?.canSeeConsumptions
    ]
  )

  // ============================================
  // Desktop Combined Table (2xl and above)
  // ============================================
  const renderDesktopTable = () => (
    <div className='w-full flex-1 min-h-0 flex flex-col border rounded-lg overflow-hidden bg-card'>
      <ScrollArea orientation='horizontal' viewportClassName='rounded-none' className='flex-1 min-h-0'>
        <Table noWrapper size='sm'>
          {/* Header with two rows (group headers + column headers) */}
          <StatTableHeader
            kpiColumns={visibleKpiColumns}
            months={months}
            isRolling={isRolling}
            currentMonth={currentMonth}
            controlsSlot={controlsSlot}
            permissions={permissions}
            monthSectionLabel={monthlyMode === 'verkauf' ? 'Monatliche Verkäufe' : 'Monatlicher Verbrauch'}
          />

          {/* Body with one row per year */}
          <TableBody>
            {years.map((year) => {
              const yearData = getYearData(year) as T | undefined
              // Use ordered data for monthly cells when rolling mode is enabled
              const orderedData = getOrderedYearData(year)
              const hasData = hasDataForYear(year)
              const isBeforeCreation = isYearBeforeCreation(year, creationDate, useFamily, useVariant)

              return (
                <TableRow
                  key={year}
                  className={cn(
                    'border-b border-border hover:bg-muted/50 transition-colors',
                    isBeforeCreation && 'opacity-50'
                  )}
                >
                  {/* Year cell (sticky) */}
                  <TableCell sticky className='font-semibold text-foreground px-2 py-2 whitespace-nowrap'>
                    {year}
                  </TableCell>

                  {/* KPI cells - use original data (KPIs are yearly totals) */}
                  <StatKpiCells
                    yearData={yearData}
                    kpiColumns={visibleKpiColumns}
                    isBeforeCreation={isBeforeCreation}
                    hasData={hasData}
                    permissions={permissions}
                  />

                  {/* Month cells - use ordered data when rolling */}
                  <StatMonthCells
                    year={year}
                    months={months}
                    monthlyData={
                      isRolling ? (orderedData?.monthlyStatistics ?? []) : (yearData?.monthlyStatistics ?? [])
                    }
                    isRolling={isRolling}
                    currentMonth={currentMonth}
                    currentYear={currentYear}
                    creationDate={creationDate}
                    getLinkHref={getLinkHref}
                    valueField={monthlyMode === 'verbrauch' ? 'consumption' : 'quantity'}
                  />
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </ScrollArea>
    </div>
  )

  // ============================================
  // Mobile/Tablet Table with Tabs (below 2xl)
  // ============================================
  const renderMobileTable = () => (
    <div className='w-full flex-1 min-h-0 flex flex-col border rounded-lg overflow-hidden bg-card'>
      {/* Header with toggles and tabs (transparent wie InfoCard) */}
      <div className='flex flex-wrap justify-between items-center gap-2 p-2 border-b border-border'>
        {/* Toggles */}
        <div className='flex items-center gap-3 flex-shrink-0'>
          { }
          <label className='flex items-center gap-2 cursor-pointer pointer-events-auto'>
            <Switch size='sm' checked={isRolling} onCheckedChange={setIsRolling} />
            <span className='text-xs text-muted-foreground whitespace-nowrap'>Gleitend</span>
          </label>
          {showFamilyToggle && onUseFamilyChange && (
             
            <label className='flex items-center gap-2 cursor-pointer pointer-events-auto'>
              <Switch
                size='sm'
                checked={useFamily}
                onCheckedChange={(value) => {
                  onUseFamilyChange(value)
                  // Deactivate variant toggle when family is activated
                  if (value && onUseVariantChange) {
                    onUseVariantChange(false)
                  }
                }}
              />
              <span className='text-xs text-muted-foreground whitespace-nowrap'>Familie</span>
            </label>
          )}
          {showVariantToggle && onUseVariantChange && (
             
            <label className='flex items-center gap-2 cursor-pointer pointer-events-auto'>
              <Switch
                size='sm'
                checked={useVariant}
                onCheckedChange={(value) => {
                  onUseVariantChange(value)
                  // Deactivate family toggle when variant is activated
                  if (value && onUseFamilyChange) {
                    onUseFamilyChange(false)
                  }
                }}
              />
              <span className='text-xs text-muted-foreground whitespace-nowrap'>Variante</span>
            </label>
          )}

          {/* Monthly mode toggle (Verkauf/Verbrauch) - only when consumptions visible */}
          {permissions?.canSeeConsumptions && (
            <ToggleGroup
              type='single'
              value={monthlyMode}
              onValueChange={(v) => v && setMonthlyMode(v as 'verkauf' | 'verbrauch')}
              size='sm'
              className='bg-muted rounded-md gap-0'
            >
              <ToggleGroupItem
                value='verkauf'
                className='px-2 text-[11px] rounded-none first:rounded-l-md last:rounded-r-md data-[state=on]:bg-primary data-[state=on]:text-primary-foreground'
              >
                Verk.
              </ToggleGroupItem>
              <ToggleGroupItem
                value='verbrauch'
                className='px-2 text-[11px] rounded-none first:rounded-l-md last:rounded-r-md data-[state=on]:bg-primary data-[state=on]:text-primary-foreground'
              >
                Verbr.
              </ToggleGroupItem>
            </ToggleGroup>
          )}
        </div>

        {/* Tab buttons, info popover, and chart button */}
        <div className='flex items-center gap-1 flex-shrink-0'>
          <ToggleGroup
            type='single'
            value={mobileView}
            onValueChange={(value) => value && setMobileView(value as MobileView)}
            size='sm'
            className='bg-muted rounded-lg gap-0'
          >
            <ToggleGroupItem
              value='monate'
              className='rounded-none first:rounded-l-lg last:rounded-r-lg px-3 text-xs data-[state=on]:bg-primary data-[state=on]:text-primary-foreground'
            >
              Monate
            </ToggleGroupItem>
            <ToggleGroupItem
              value='kennzahlen'
              className='rounded-none first:rounded-l-lg last:rounded-r-lg px-3 text-xs data-[state=on]:bg-primary data-[state=on]:text-primary-foreground'
            >
              KPIs
            </ToggleGroupItem>
          </ToggleGroup>
          <Popover
            content={<KpiInfoPopoverContent kpiColumns={visibleKpiColumns} permissions={permissions} />}
            side='bottom'
            size='auto'
          >
            <Button variant='ghost' size='icon' className='h-5 w-5 [&>svg]:pointer-events-auto'>
              <Info className='h-3 w-3 text-primary' />
            </Button>
          </Popover>
          {/* Chart button (rightmost) */}
          <Button
            variant='ghost'
            size='icon'
            className='h-5 w-5'
            onClick={() => setIsChartsModalOpen(true)}
            title='Statistik-Visualisierung öffnen'
          >
            <BarChart3 className='h-3 w-3 text-primary' />
          </Button>
        </div>
      </div>

      {/* Table */}
      <ScrollArea orientation='horizontal' viewportClassName='rounded-none' className='flex-1 min-h-0'>
        <Table noWrapper size='sm'>
          <TableHeader>
            <TableRow className='border-b border-border'>
              {/* Year header (sticky, transparent) */}
              <TableHead className='sticky left-0 z-20 bg-card px-2 py-1 text-left text-xs font-medium text-muted-foreground min-w-[80px] border-r border-border'>
                Jahr
              </TableHead>

              {mobileView === 'monate'
                ? // Month headers
                  months.map((month, index) => {
                    const isCurrentMonthCol = isRolling ? index === 0 : index === currentMonth
                    return (
                      <TableHead
                        key={month.key}
                        className={cn(
                          'text-right text-xs font-medium min-w-[40px] px-1 py-1',
                          isCurrentMonthCol ? 'text-primary' : 'text-muted-foreground'
                        )}
                      >
                        {month.value}
                      </TableHead>
                    )
                  })
                : // KPI headers
                  visibleKpiColumns.map((col) => (
                    <TableHead
                      key={col.id}
                      className='text-right text-xs font-medium text-muted-foreground min-w-[40px] px-2 py-1'
                      title={col.headerTitle || col.description}
                    >
                      {col.header}
                    </TableHead>
                  ))}
            </TableRow>
          </TableHeader>

          <TableBody>
            {years.map((year) => {
              const yearData = getYearData(year) as T | undefined
              // Use ordered data for monthly cells when rolling mode is enabled
              const orderedData = getOrderedYearData(year)
              const hasData = hasDataForYear(year)
              const isBeforeCreation = isYearBeforeCreation(year, creationDate, useFamily, useVariant)

              return (
                <TableRow
                  key={year}
                  className={cn(
                    'border-b border-border hover:bg-muted/50 transition-colors',
                    isBeforeCreation && 'opacity-50'
                  )}
                >
                  {/* Year cell (sticky) */}
                  <TableCell sticky className='font-semibold text-foreground px-2 py-2 border-r border-border'>
                    {year}
                  </TableCell>

                  {mobileView === 'monate' ? (
                    // Month cells - use ordered data when rolling
                    <StatMonthCells
                      year={year}
                      months={months}
                      monthlyData={
                        isRolling ? (orderedData?.monthlyStatistics ?? []) : (yearData?.monthlyStatistics ?? [])
                      }
                      isRolling={isRolling}
                      currentMonth={currentMonth}
                      currentYear={currentYear}
                      creationDate={creationDate}
                      getLinkHref={getLinkHref}
                      valueField={monthlyMode === 'verbrauch' ? 'consumption' : 'quantity'}
                    />
                  ) : (
                    // KPI cells - use original data (KPIs are yearly totals)
                    <StatKpiCells
                      yearData={yearData}
                      kpiColumns={visibleKpiColumns}
                      isBeforeCreation={isBeforeCreation}
                      hasData={hasData}
                      permissions={permissions}
                      addBorderToLast={false}
                    />
                  )}
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </ScrollArea>
    </div>
  )

  return (
    <>
      {/* Desktop: Combined table (2xl and above = 1536px+) */}
      <div className='hidden 2xl:flex 2xl:flex-col flex-1 min-h-0'>{renderDesktopTable()}</div>

      {/* Mobile/Tablet/Laptop: Tabs for Monate/Kennzahlen (below 2xl) */}
      <div className='flex flex-col flex-1 min-h-0 2xl:hidden'>{renderMobileTable()}</div>

      {/* Charts Modal */}
      <StatChartsModal
        isOpen={isChartsModalOpen}
        onClose={() => setIsChartsModalOpen(false)}
        data={data}
        kpiColumns={visibleKpiColumns}
        permissions={permissions}
        // Toggle controls (Familie/Variante only, no Gleitend in modal)
        showFamilyToggle={showFamilyToggle}
        useFamily={useFamily}
        onUseFamilyChange={onUseFamilyChange}
        showVariantToggle={showVariantToggle}
        useVariant={useVariant}
        onUseVariantChange={onUseVariantChange}
        isRestrictedMode={isRestrictedMode}
        // Branche statistics (products only)
        brancheStatistics={brancheStatistics}
        isLoadingBrancheStatistics={isLoadingBrancheStatistics}
        costPrice={costPrice}
      />
    </>
  )
}

StatPivotTable.displayName = 'StatPivotTable'

export { StatPivotTable }
