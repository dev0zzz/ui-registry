'use client'

import * as React from 'react'
import Link from 'next/link'
import { Info, ExternalLink } from 'lucide-react'
import { Badge } from '@/components/atomic/atoms/Badge'
import { Popover } from '@/components/atomic/atoms/Popover'
import { Button } from '@/components/atomic/atoms/Button'
import { cn } from '@/lib/utils'

// ============================================
// Types
// ============================================

export type StatusBadgeVariant = 'default' | 'secondary' | 'destructive' | 'warning' | 'success' | 'info' | 'outline'

export interface StatusBadgeConfig {
  id: string
  label: string
  variant: StatusBadgeVariant
  condition: boolean
  icon?: React.ReactNode
  popoverContent?: React.ReactNode
  hideInCompact?: boolean
}

export interface StatusLinkConfig {
  id: string
  label: string
  href: string
  entityId: string
  condition: boolean
  variant?: StatusBadgeVariant
  formatId?: (id: string) => string
  hideInCompact?: boolean
}

export interface StatusBadgeGroupProps {
  badges?: StatusBadgeConfig[]
  links?: StatusLinkConfig[]
  compact?: boolean
  className?: string
}

// ============================================
// Helper Components
// ============================================

interface BlockReasonPopoverProps {
  label: string
  reasons: string | string[]
  variant: 'warning' | 'destructive'
}

function BlockReasonPopover({ label, reasons, variant }: BlockReasonPopoverProps) {
  const reasonList = Array.isArray(reasons) ? reasons : [reasons]

  return (
    <Popover
      content={
        <div className="space-y-1 text-sm">
          {reasonList.map((reason, index) => (
            <p key={index}>{reason}</p>
          ))}
        </div>
      }
      side="bottom"
      size="auto"
    >
      <Button
        variant={variant === 'destructive' ? 'destructive' : 'outline'}
        size="sm"
        className={cn(
          'h-6 px-2 text-xs font-semibold gap-1',
          variant === 'warning' && 'bg-warning text-warning-foreground hover:bg-warning/80'
        )}
      >
        {label}
        <Info className="h-3 w-3" />
      </Button>
    </Popover>
  )
}

interface LinkedBadgeProps {
  href: string
  label: string
  entityId: string
  variant?: StatusBadgeVariant
  formatId?: (id: string) => string
}

function LinkedBadge({
  href,
  label,
  entityId,
  variant = 'info',
  formatId,
}: LinkedBadgeProps) {
  const displayId = formatId ? formatId(entityId) : entityId

  return (
    <Link href={href} className="inline-flex">
      <Badge
        variant={variant}
        className="gap-1 cursor-pointer hover:opacity-80 transition-opacity"
      >
        {label} ({displayId})
        <ExternalLink className="h-3 w-3" />
      </Badge>
    </Link>
  )
}

interface StatusBadgeProps {
  config: StatusBadgeConfig
}

function StatusBadge({ config }: StatusBadgeProps) {
  const { label, variant, icon, popoverContent } = config

  if (popoverContent) {
    return (
      <Popover content={popoverContent} side="bottom" size="auto">
        <Button
          variant={variant === 'destructive' ? 'destructive' : variant === 'warning' ? 'outline' : 'outline'}
          size="sm"
          className={cn(
            'h-6 px-2 text-xs font-semibold gap-1',
            variant === 'warning' && 'bg-warning text-warning-foreground hover:bg-warning/80'
          )}
        >
          {icon}
          {label}
          <Info className="h-3 w-3" />
        </Button>
      </Popover>
    )
  }

  return (
    <Badge variant={variant}>
      {icon}
      {label}
    </Badge>
  )
}

// ============================================
// Main Component
// ============================================

function StatusBadgeGroup({
  badges = [],
  links = [],
  compact = false,
  className,
}: StatusBadgeGroupProps) {
  const visibleBadges = badges.filter(
    (badge) => badge.condition && (!compact || !badge.hideInCompact)
  )

  const visibleLinks = links.filter(
    (link) => link.condition && (!compact || !link.hideInCompact)
  )

  if (visibleBadges.length === 0 && visibleLinks.length === 0) {
    return null
  }

  return (
    <div className={cn('flex flex-wrap gap-2 items-center', className)}>
      {visibleBadges.map((badge) => (
        <StatusBadge key={badge.id} config={badge} />
      ))}

      {visibleLinks.map((link) => (
        <LinkedBadge
          key={link.id}
          href={link.href}
          label={link.label}
          entityId={link.entityId}
          variant={link.variant}
          formatId={link.formatId}
        />
      ))}
    </div>
  )
}

StatusBadgeGroup.displayName = 'StatusBadgeGroup'

export { StatusBadgeGroup, BlockReasonPopover, LinkedBadge, StatusBadge }
