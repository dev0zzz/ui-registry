'use client'

import type { JSX, ReactNode } from 'react'
import { ScrollArea } from '@/components/atomic/atoms/ScrollArea'
import { cn } from '@/lib/utils'
import type { CampaignDto } from '@/api/dtos/campaignDto'
import { CampaignCard } from '@/components/atomic/molecules/CampaignCard'

// ============================================
// Types
// ============================================

export interface CampaignKanbanColumnProps {
  title: string
  icon: ReactNode
  count: number
  campaigns: CampaignDto[]
  accentColor: string
  accentBg: string
}

// ============================================
// Component
// ============================================

export function CampaignKanbanColumn({
  title,
  icon,
  count,
  campaigns,
  accentColor,
  accentBg
}: CampaignKanbanColumnProps): JSX.Element {
  return (
    <div className='flex-1 min-w-[320px] flex flex-col bg-muted/50 rounded-xl border border-border'>
      {/* Column Header */}
      <div className='flex items-center gap-2 p-3 border-b border-border'>
        <div className={cn('p-2 rounded-lg', accentBg)}>{icon}</div>
        <h2 className='font-semibold text-sm flex-1'>{title}</h2>
        <span className={cn('text-xs px-2 py-1 rounded-full font-medium tabular-nums', accentBg, accentColor)}>
          {count}
        </span>
      </div>

      {/* Cards */}
      <ScrollArea className='flex-1 h-[calc(100vh-280px)]'>
        <div className='p-2 space-y-2'>
          {campaigns.length > 0 ? (
            campaigns.map((campaign) => <CampaignCard key={campaign.id} campaign={campaign} />)
          ) : (
            <div className='flex flex-col items-center justify-center py-8 text-center'>
              <div className={cn('p-3 rounded-full mb-2', accentBg)}>{icon}</div>
              <p className='text-xs text-muted-foreground'>Keine Kampagnen</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}

export default CampaignKanbanColumn
