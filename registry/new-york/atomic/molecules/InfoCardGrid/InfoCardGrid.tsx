'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

// ============================================
// Variants
// ============================================

const infoCardGridVariants = cva(
  '',
  {
    variants: {
      variant: {
        // Default: auto-fit with min 150px, used in SellCardContent
        default: 'grid items-stretch gap-2 grid-cols-[repeat(auto-fit,minmax(150px,1fr))]',
        // Fixed 4 columns, used in CalcCardContent
        columns4: 'grid items-stretch gap-2 grid-cols-4',
        // Fixed 6 columns, used in StockCardContent
        columns6: 'grid items-stretch gap-2 grid-cols-6',
        // Compact: auto-fit with min 200px, smaller gap, used in StockCardContent
        compact: 'grid items-stretch gap-2 grid-cols-[repeat(auto-fit,minmax(200px,1fr))]',
        // Unified: Responsive 6-column grid for mixed card layouts
        // 1 col mobile → 2 cols sm → 4 cols lg → 6 cols xl
        unified: 'grid items-stretch gap-2 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6',
        // Flex rows: Cards grow to fill available space, wrap at min-width
        flexRows: 'flex flex-col gap-2',
      },
      // Equal row heights: cards in same row grow to match tallest
      equalizeRows: {
        true: '[grid-auto-rows:minmax(auto,1fr)]',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'default',
      equalizeRows: false,
    },
  }
)

// ============================================
// Types
// ============================================

export interface InfoCardGridProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof infoCardGridVariants> {
  /** Ref to the grid element */
  ref?: React.Ref<HTMLDivElement>
  /** Grid variant */
  variant?: 'default' | 'columns4' | 'columns6' | 'compact' | 'unified' | 'flexRows'
  /** Enable equal row heights - cards in same row grow to match tallest */
  equalizeRows?: boolean
}

// ============================================
// Component
// ============================================

/**
 * InfoCardGrid - Grid layout for InfoCard components
 *
 * Provides consistent grid layouts used in ProductDetails cards.
 *
 * @example
 * ```tsx
 * // Default (SellCardContent style)
 * <InfoCardGrid>
 *   <InfoCard header="Netto" value="24,26" />
 *   <InfoCard header="Brutto" value="35,50" />
 * </InfoCardGrid>
 *
 * // Fixed 4 columns (CalcCardContent style)
 * <InfoCardGrid variant="columns4">
 *   <InfoCard header="Preis" value="100" />
 *   <InfoCard header="ROA" value="25%" />
 *   <InfoCard header="Ø VKPreis" value="95" />
 *   <InfoCard header="VPE" value="10" />
 * </InfoCardGrid>
 *
 * // Compact (StockCardContent style)
 * <InfoCardGrid variant="compact">
 *   <InfoCard header="Verfügbar" value="1.250" layout="compact" />
 *   <InfoCard header="Rückstand" value="150" layout="compact" />
 * </InfoCardGrid>
 * ```
 */
function InfoCardGrid({
  className,
  variant = 'default',
  equalizeRows = false,
  children,
  ref,
  ...props
}: InfoCardGridProps) {
  return (
    <div
      ref={ref}
      className={cn(infoCardGridVariants({ variant, equalizeRows }), className)}
      {...props}
    >
      {children}
    </div>
  )
}

InfoCardGrid.displayName = 'InfoCardGrid'

// ============================================
// Exports
// ============================================

export { InfoCardGrid, infoCardGridVariants }
