'use client'

import { cn } from '@/lib/utils'

import { Card, CardContent } from '@/components/atomic/atoms/Card'
import { EntityIcon } from '@/components/atomic/atoms/EntityIcon/EntityIcon'
import { StatusBadge } from '@/components/atomic/atoms/StatusBadge/StatusBadge'
import { ProductImage } from '@/components/atomic/molecules/ProductImage/ProductImage'
import { getEntityColorClasses } from '@/types/entities'
import type { SearchEntityType } from '@/types/entities'

// ============================================
// Types
// ============================================

export interface GenericGalleryCardField {
  label: string
  value: React.ReactNode
}

export interface EntityBadgeConfig {
  entityType: SearchEntityType
  id: string
}

export interface GenericGalleryCardProps {
  /** Entity type for badge color (customer, product, supplier, salesOrder, etc.) */
  entityType?: SearchEntityType
  /** Entity ID shown in badge */
  entityId?: string
  /** Additional entity badges (e.g., customer, ADM, IDM) */
  entityBadges?: EntityBadgeConfig[]
  /** Main title */
  title: string
  /** Optional subtitle */
  subtitle?: string
  /** Optional image URL (ProductImage if provided) */
  imageUrl?: string
  /** Optional status badge */
  status?: string
  /** StatusBadge preset */
  statusPreset?: 'entity' | 'order'
  /** Additional tags/badges shown in badge row (e.g., origin) */
  tags?: React.ReactNode
  /** Key-value fields in footer section */
  fields?: GenericGalleryCardField[]
  /** Click handler */
  onClick?: () => void
  /** Additional CSS classes */
  className?: string
}

// ============================================
// Component
// ============================================

export function GenericGalleryCard({
  entityType,
  entityId,
  entityBadges,
  title,
  subtitle,
  imageUrl,
  status,
  statusPreset = 'order',
  tags,
  fields,
  onClick,
  className
}: GenericGalleryCardProps) {
  const colorClasses = entityType ? getEntityColorClasses(entityType) : null

  return (
    <Card className={cn('group h-full cursor-pointer transition-shadow hover:shadow-md', className)} onClick={onClick}>
      <CardContent className='flex h-full flex-col gap-3 p-4'>
        {/* ---- Body: variable height content ---- */}
        <div className='flex flex-col gap-3'>
          {/* Row 1: Product image (only when imageUrl provided) */}
          {imageUrl && (
            <ProductImage
              src={imageUrl}
              alt={title}
              size='md'
              showLightbox={false}
              showCount={false}
              className='shrink-0'
            />
          )}

          {/* Row 2: Entity badges + Status + Tags */}
          {(entityId || status || entityBadges?.length || tags) && (
            <div className='flex flex-wrap items-center gap-2'>
              {entityId && colorClasses && entityType && (
                <div
                  className={cn(
                    'inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5',
                    colorClasses.bg,
                    colorClasses.border
                  )}
                >
                  <EntityIcon entityType={entityType} size='xs' className={colorClasses.text} />
                  <span className={cn('text-xs font-semibold tabular-nums', colorClasses.text)}>{entityId}</span>
                </div>
              )}
              {entityBadges?.map((badge) => {
                const badgeColors = getEntityColorClasses(badge.entityType)
                return (
                  <div
                    key={`${badge.entityType}-${badge.id}`}
                    className={cn(
                      'inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5',
                      badgeColors.bg,
                      badgeColors.border
                    )}
                  >
                    <EntityIcon entityType={badge.entityType} size='xs' className={badgeColors.text} />
                    <span className={cn('text-xs font-semibold tabular-nums', badgeColors.text)}>{badge.id}</span>
                  </div>
                )
              })}
              {status && <StatusBadge status={status} preset={statusPreset} size='sm' showDash={false} />}
              {tags}
            </div>
          )}

          {/* Row 3: Title */}
          <p className='line-clamp-2 text-sm leading-snug text-foreground' title={title}>
            {title}
          </p>

          {/* Row 4: Subtitle */}
          {subtitle && (
            <p className='line-clamp-1 text-xs text-muted-foreground' title={subtitle}>
              {subtitle}
            </p>
          )}
        </div>

        {/* ---- Footer: key-value fields, pinned to bottom ---- */}
        {fields && fields.length > 0 && (
          <div className='mt-auto flex flex-col gap-1 border-t border-border pt-2'>
            {fields.map((field) => (
              <div key={field.label} className='flex items-center justify-between gap-2'>
                <span className='text-xs text-muted-foreground'>{field.label}</span>
                <span className='text-xs font-medium tabular-nums'>{field.value}</span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
