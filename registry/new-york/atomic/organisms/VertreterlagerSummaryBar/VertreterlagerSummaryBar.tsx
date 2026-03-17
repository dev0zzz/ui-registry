'use client'

import * as React from 'react'
import { useMemo } from 'react'
import { cn } from '@/lib/utils'
import { InfoCard, type InfoCardProps } from '@/components/atomic/molecules/InfoCard'
import type { VertreterlagerSummaryDto } from '@/api/dtos/gridDtos/vertreterlagerSummaryDto'
import { formatPrice } from '@/utilities/format'

// ============================================
// Types
// ============================================

export interface VertreterlagerSummaryBarProps {
  data: VertreterlagerSummaryDto | undefined
  isLoading: boolean
  layout?: 'inline' | 'vertical'
  className?: string
}

interface StatCard {
  id: string
  header: string
  getValue: (data: VertreterlagerSummaryDto | undefined) => string | undefined
  accentBorder?: InfoCardProps['accentBorder']
}

// ============================================
// Configuration
// ============================================

const STAT_CARDS: StatCard[] = [
  {
    id: 'positions',
    header: 'Positionen',
    getValue: (d) => d?.positionCount?.toLocaleString('de-DE'),
    accentBorder: 'primary',
  },
  {
    id: 'bestand',
    header: 'Gesamtbestand',
    getValue: (d) => d?.totalBestand?.toLocaleString('de-DE'),
    accentBorder: 'success',
  },
  {
    id: 'bedarf',
    header: 'Gesamtbedarf',
    getValue: (d) => d?.totalBedarf?.toLocaleString('de-DE'),
  },
  {
    id: 'ruckstand',
    header: 'Rückstand',
    getValue: (d) => d?.totalRuckstand?.toLocaleString('de-DE'),
    accentBorder: 'warning',
  },
  {
    id: 'estValue',
    header: 'Gesamtwert (EST)',
    getValue: (d) => (d?.totalEstValue != null ? `${formatPrice(d.totalEstValue, true)} €` : undefined),
    accentBorder: 'success',
  },
  {
    id: 'bruttoValue',
    header: 'Gesamtwert (Brutto)',
    getValue: (d) => (d?.totalBruttoValue != null ? `${formatPrice(d.totalBruttoValue, true)} €` : undefined),
  },
]

// ============================================
// Component
// ============================================

export function VertreterlagerSummaryBar({
  data,
  isLoading,
  layout = 'inline',
  className,
}: VertreterlagerSummaryBarProps): React.JSX.Element {
  const isInline = layout === 'inline'

  const cards = useMemo(
    () =>
      STAT_CARDS.map((card) => (
        <InfoCard
          key={card.id}
          header={card.header}
          value={card.getValue(data)}
          loading={isLoading}
          size={isInline ? 'inline' : undefined}
          accentBorder={card.accentBorder}
          className={isInline ? 'flex-1' : undefined}
        />
      )),
    [data, isLoading, isInline]
  )

  if (isInline) {
    return <div className={cn('hidden lg:flex items-stretch border-b bg-muted/30', className)}>{cards}</div>
  }

  return <div className={cn('space-y-2', className)}>{cards}</div>
}
