'use client'

import * as React from 'react'
import Link from 'next/link'
import {
  Star,
  Calendar,
  Megaphone,
  BookOpen,
  Printer,
  GraduationCap,
  ShoppingCart,
  Sparkles,
  type LucideIcon
} from 'lucide-react'

// Atomic Design Components
import { Card, CardHeader, CardContent } from '@/components/atomic/atoms/Card'
import { Badge } from '@/components/atomic/atoms/Badge'
import { Spinner } from '@/components/atomic/atoms/Spinner'
import { ProductCard } from '@/components/atomic/molecules/ProductCard'

// Types
import type { ProductDetailsDto } from '@/api/dtos/productDetailsDto'
import type { ProductSellDetailsDto } from '@/api/dtos/productSellDetailsDto'
import type { ProductStockDto } from '@/api/dtos/productStockDto'

// Utilities
import { getWeekNumber, getSeasonDates, getBlackWeekDates } from '@/utilities/date'
import { formatSpiralProductNumber, formatPrice } from '@/utilities/format'

// ============================================
// Types
// ============================================

interface RoadmapEvent {
  category: string
  phase: string
  variant: 'default' | 'secondary' | 'destructive' | 'success' | 'warning' | 'outline'
  icon: LucideIcon
}

/** Weekly star data from API */
export interface WeeklyStarInfo {
  articleNumber: string
  week: number
  year: number
}

/** Props for CurrentWeekOverview (presentational - data fetching at page level) */
export interface CurrentWeekOverviewProps {
  /** Weekly star data (null = no weekly star for this week) */
  weeklyStarData: WeeklyStarInfo | null
  /** Product details (null = not loaded yet or no product) */
  product: ProductDetailsDto | null
  /** Sell details (null = not loaded yet) */
  sellDetails: ProductSellDetailsDto | null
  /** Inventory data (null = not loaded yet) */
  inventory: ProductStockDto[] | null
  /** Combined loading state */
  isLoading?: boolean
}

// ============================================
// Component
// ============================================

/**
 * CurrentWeekOverview - Shows the current week's star product and active roadmap events
 *
 * This is a presentational component. Data fetching should happen at the Page level.
 *
 * @example
 * ```tsx
 * <CurrentWeekOverview
 *   weeklyStarData={weeklyStarData}
 *   product={product}
 *   sellDetails={sellDetails}
 *   inventory={inventory}
 *   isLoading={isLoading}
 * />
 * ```
 */
function CurrentWeekOverview({
  weeklyStarData: _weeklyStarData,
  product,
  sellDetails,
  inventory,
  isLoading = false
}: CurrentWeekOverviewProps): React.JSX.Element {
  const currentDate = new Date()
  const currentYear = currentDate.getFullYear()
  const currentKW = getWeekNumber(currentDate)

  // Calculate total available stock (LC + HL)
  const availableStock = React.useMemo(() => {
    if (!inventory) return 0
    return inventory
      .filter((loc) => loc.location === 'LC' || loc.location === 'HL')
      .reduce((sum, loc) => sum + loc.available, 0)
  }, [inventory])

  // Calculate active roadmap events for current KW
  const activeEvents = React.useMemo((): RoadmapEvent[] => {
    const events: RoadmapEvent[] = []
    const kw = currentKW

    // Phase config mapping
    const phaseConfig: Record<string, { variant: RoadmapEvent['variant']; icon: LucideIcon }> = {
      RELEASE: { variant: 'warning', icon: Sparkles },
      AUSWAHL: { variant: 'default', icon: Calendar },
      VORBEREITUNG: { variant: 'secondary', icon: BookOpen },
      ENTWICKLUNG: { variant: 'success', icon: Megaphone },
      FEEDBACK: { variant: 'warning', icon: Megaphone },
      DRUCK: { variant: 'destructive', icon: Printer },
      SCHULUNG: { variant: 'secondary', icon: GraduationCap },
      'BLACK FRIDAY': { variant: 'secondary', icon: ShoppingCart },
      'BLACK WEEK': { variant: 'secondary', icon: ShoppingCart },
      SPIRALDAY: { variant: 'warning', icon: Star }
    }

    // Check seasons
    const seasons = [
      { name: 'Frühjahr', data: getSeasonDates(0, 15, true) },
      { name: 'Sommer', data: getSeasonDates(3, 15) },
      { name: 'Herbst', data: getSeasonDates(8, 15) },
      { name: 'PSA', data: getSeasonDates(1, 28) }
    ]

    seasons.forEach(({ name, data }) => {
      if (data.releaseKW === kw) {
        events.push({ category: name, phase: 'RELEASE', ...phaseConfig.RELEASE })
      } else if (data.auswahlKWs?.includes(kw)) {
        events.push({ category: name, phase: 'AUSWAHL', ...phaseConfig.AUSWAHL })
      } else if (data.vorbereitungKWs?.includes(kw)) {
        events.push({ category: name, phase: 'VORBEREITUNG', ...phaseConfig.VORBEREITUNG })
      } else if (data.entwicklungKWs?.includes(kw)) {
        events.push({ category: name, phase: 'ENTWICKLUNG', ...phaseConfig.ENTWICKLUNG })
      } else if (data.feedbackKWs?.includes(kw)) {
        events.push({ category: name, phase: 'FEEDBACK', ...phaseConfig.FEEDBACK })
      } else if (data.druckKWs?.includes(kw)) {
        events.push({ category: name, phase: 'DRUCK', ...phaseConfig.DRUCK })
      } else if (data.schulungKWs?.includes(kw)) {
        events.push({ category: name, phase: 'SCHULUNG', ...phaseConfig.SCHULUNG })
      }
    })

    // Check Hauptkatalog
    if (kw === 2) events.push({ category: 'Hauptkatalog', phase: 'RELEASE', ...phaseConfig.RELEASE })
    if (kw === 13) events.push({ category: 'Hauptkatalog', phase: 'DIGITAL Q1', ...phaseConfig.RELEASE })
    if (kw === 26) events.push({ category: 'Hauptkatalog', phase: 'DIGITAL Q2', ...phaseConfig.RELEASE })
    if (kw === 40) events.push({ category: 'Hauptkatalog', phase: 'DIGITAL Q3', ...phaseConfig.RELEASE })
    if (kw === 45) events.push({ category: 'Hauptkatalog', phase: 'DRUCK', ...phaseConfig.DRUCK })

    // Check Zerspanung
    if (kw === 9) events.push({ category: 'Zerspanung', phase: 'RELEASE', ...phaseConfig.RELEASE })
    if (kw === 14) events.push({ category: 'Zerspanung', phase: 'ENTWICKLUNG', ...phaseConfig.ENTWICKLUNG })

    // Check Chemie
    if (kw === 40) events.push({ category: 'Chemie', phase: 'RELEASE', ...phaseConfig.RELEASE })

    // Check Schraubenkatalog
    if (kw === 45) events.push({ category: 'Schraubenkatalog', phase: 'RELEASE', ...phaseConfig.RELEASE })

    // Check Black Week
    const blackWeek = getBlackWeekDates()
    if (kw === blackWeek.blackFridayKW) {
      events.push({ category: 'Black Week', phase: 'BLACK FRIDAY', ...phaseConfig['BLACK FRIDAY'] })
    } else if (kw === blackWeek.blackWeekKW) {
      events.push({ category: 'Black Week', phase: 'BLACK WEEK', ...phaseConfig['BLACK WEEK'] })
    } else if (blackWeek.auswahlKWs?.includes(kw)) {
      events.push({ category: 'Black Week', phase: 'AUSWAHL', ...phaseConfig.AUSWAHL })
    } else if (blackWeek.vorbereitungKWs?.includes(kw)) {
      events.push({ category: 'Black Week', phase: 'VORBEREITUNG', ...phaseConfig.VORBEREITUNG })
    } else if (blackWeek.entwicklungKWs?.includes(kw)) {
      events.push({ category: 'Black Week', phase: 'ENTWICKLUNG', ...phaseConfig.ENTWICKLUNG })
    } else if (blackWeek.feedbackKWs?.includes(kw)) {
      events.push({ category: 'Black Week', phase: 'FEEDBACK', ...phaseConfig.FEEDBACK })
    } else if (blackWeek.druckKWs?.includes(kw)) {
      events.push({ category: 'Black Week', phase: 'DRUCK', ...phaseConfig.DRUCK })
    } else if (blackWeek.schulungKWs?.includes(kw)) {
      events.push({ category: 'Black Week', phase: 'SCHULUNG', ...phaseConfig.SCHULUNG })
    }

    // Check Spiral Day (KW 23 in June)
    const spiralDayKW = getWeekNumber(new Date(currentYear, 5, 5))
    if (kw === spiralDayKW) {
      events.push({ category: 'Spiral Day', phase: 'SPIRALDAY', ...phaseConfig.SPIRALDAY })
    }

    return events
  }, [currentKW, currentYear])

  // Get the display price (Aktion if available, otherwise Brutto)
  const displayPrice = sellDetails?.discountPrice || sellDetails?.bruttoPrice
  const isDiscounted = !!sellDetails?.discountPrice

  return (
    <Card>
      <CardHeader className='flex flex-row items-center justify-between pb-2'>
        <div className='flex items-center gap-2'>
          <Calendar className='h-4 w-4 text-primary' />
          <h2 className='heading-2'>Kalenderwoche {currentKW}</h2>
        </div>
        <Link href='/roadmap' prefetch={false} className='text-sm text-primary hover:underline'>
          Zur Roadmap
        </Link>
      </CardHeader>
      <CardContent>
        <div className='flex flex-col md:flex-row gap-6'>
          {/* Wochenstar */}
          <div className='flex-shrink-0'>
            <div className='flex items-center gap-2 mb-3'>
              <Star className='h-4 w-4 text-warning' />
              <h3 className='text-sm font-medium'>Wochenstar</h3>
            </div>
            {isLoading ? (
              <div className='w-56 h-40 flex items-center justify-center'>
                <Spinner size='lg' />
              </div>
            ) : product ? (
              <ProductCard
                product={{
                  id: product.id,
                  name: product.name,
                  imageUrl: product.imgUrl,
                  price: displayPrice ? parseFloat(displayPrice) : undefined,
                  discountPrice:
                    isDiscounted && sellDetails?.bruttoPrice ? parseFloat(sellDetails.bruttoPrice) : undefined,
                  stock: availableStock
                }}
                href={`/info/product/${product.id}`}
                formatProductId={formatSpiralProductNumber}
                formatPrice={(price) => formatPrice(price) ?? ''}
              />
            ) : (
              <div className='w-56 h-32 flex items-center justify-center bg-muted rounded-lg text-muted-foreground text-sm text-center p-4'>
                Kein Wochenstar für KW {currentKW}
              </div>
            )}
          </div>

          {/* Aktive Ereignisse */}
          <div className='flex-1 min-w-0'>
            <div className='flex items-center gap-2 mb-3'>
              <Megaphone className='h-4 w-4 text-secondary-foreground' />
              <h3 className='text-sm font-medium'>Aktive Phasen & Ereignisse</h3>
            </div>
            {activeEvents.length > 0 ? (
              <div className='flex flex-wrap gap-2'>
                {activeEvents.map((event, index) => {
                  const IconComponent = event.icon
                  return (
                    <Badge
                      key={`${event.category}-${event.phase}-${index}`}
                      variant={event.variant}
                      className='flex items-center gap-2 py-2 px-3'
                      icon={<IconComponent className='h-4 w-4' />}
                    >
                      <span className='font-medium'>{event.category}</span>
                      <span className='opacity-80'>• {event.phase}</span>
                    </Badge>
                  )
                })}
              </div>
            ) : (
              <p className='text-muted-foreground text-sm'>Keine aktiven Phasen in dieser Woche</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

CurrentWeekOverview.displayName = 'CurrentWeekOverview'

export { CurrentWeekOverview }
