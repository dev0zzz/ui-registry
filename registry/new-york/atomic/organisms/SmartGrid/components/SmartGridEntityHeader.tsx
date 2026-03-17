'use client'

import * as React from 'react'
import Image from 'next/image'
import { Package } from 'lucide-react'
import { EntityIcon } from '@/components/atomic/atoms/EntityIcon'
import type { SmartGridEntityHeader as SmartGridEntityHeaderProps } from '../types'

/**
 * SmartGridEntityHeader - Compact entity info header for grid tabs
 *
 * Displays entity information (image, title, badges, actions) in a compact
 * horizontal layout above the SmartGrid toolbar. Used to replace the Hero
 * Section on grid tabs to gain vertical space.
 *
 * Layout:
 * ```
 * ┌────────────────────────────────────────────────────────────────┐
 * │  ┌────┐  Artikelname XYZ (12345-678)   ○Aktiv ○Lager  [📜][📝]│
 * │  │BILD│  Zusatz-Bezeichnung                                    │
 * │  │48px│                                                        │
 * │  └────┘                                                        │
 * └────────────────────────────────────────────────────────────────┘
 * ```
 *
 * @example
 * ```tsx
 * <SmartGridEntityHeader
 *   entityType="product"
 *   image={product.imgUrl}
 *   title={product.name}
 *   articleNumber={product.id}
 *   subtitle={product.zusatzBezeichnung}
 *   badges={<ProductStatusBadges {...statusProps} compact />}
 *   actions={<ArticleHistoryModal />}
 * />
 * ```
 */
export function SmartGridEntityHeader({
  image,
  imageAlt,
  entityType,
  title,
  subtitle,
  badges,
  actions
}: SmartGridEntityHeaderProps): React.JSX.Element {
  return (
    <div className='flex items-center gap-3 px-4 py-2 border-b border-border bg-muted/30'>
      {/* Image */}
      <div className='flex-shrink-0'>
        {image ? (
          <div className='relative h-12 w-12 rounded-md overflow-hidden bg-muted'>
            <Image src={image} alt={imageAlt ?? title} fill className='object-contain' sizes='48px' />
          </div>
        ) : (
          <div className='flex h-12 w-12 items-center justify-center rounded-md bg-muted'>
            {entityType ? (
              <EntityIcon entityType={entityType} size='xl' className='text-muted-foreground' />
            ) : (
              <Package className='h-6 w-6 text-muted-foreground' />
            )}
          </div>
        )}
      </div>

      {/* Title + Subtitle */}
      <div className='flex-1 min-w-0'>
        <div className='flex items-center gap-2 flex-wrap'>
          <h2 className='text-sm font-semibold truncate'>{title}</h2>
        </div>
        {subtitle && <p className='text-xs text-muted-foreground truncate'>{subtitle}</p>}
        {/* Badges ALWAYS under subtitle - no responsive swap */}
        {badges && (
          <div className='flex items-center gap-1 mt-1 [&_*]:!text-xs [&_.gap-2]:gap-1 [&_svg]:!text-primary'>
            {badges}
          </div>
        )}
      </div>

      {/* Actions */}
      {actions && <div className='flex items-center gap-2 flex-shrink-0'>{actions}</div>}
    </div>
  )
}

SmartGridEntityHeader.displayName = 'SmartGridEntityHeader'
