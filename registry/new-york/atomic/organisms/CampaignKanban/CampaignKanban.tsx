'use client'

import { useMemo, type JSX } from 'react'
import { Zap, Clock, CheckCircle2 } from 'lucide-react'

import type { CampaignDto } from '@/api/dtos/campaignDto'
import { CampaignKanbanColumn } from './CampaignKanbanColumn'

// ============================================
// Types
// ============================================

export interface CampaignKanbanProps {
  campaigns: CampaignDto[]
}

// ============================================
// Column Configuration
// ============================================

const KANBAN_COLUMNS = [
  {
    id: 'active',
    title: 'Aktiv',
    status: 'Active',
    icon: <Zap className='h-4 w-4 text-success' />,
    accentColor: 'text-success',
    accentBg: 'bg-success/10'
  },
  {
    id: 'pending',
    title: 'Kommend',
    status: 'Pending',
    icon: <Clock className='h-4 w-4 text-warning' />,
    accentColor: 'text-warning',
    accentBg: 'bg-warning/10'
  },
  {
    id: 'completed',
    title: 'Abgeschlossen',
    status: 'Completed',
    icon: <CheckCircle2 className='h-4 w-4 text-muted-foreground' />,
    accentColor: 'text-muted-foreground',
    accentBg: 'bg-muted'
  }
] as const

// ============================================
// Component
// ============================================

export function CampaignKanban({ campaigns }: CampaignKanbanProps): JSX.Element {
  // Filter campaigns by status
  const campaignsByStatus = useMemo(() => {
    return {
      Active: campaigns.filter((c) => c.status === 'Active'),
      Pending: campaigns.filter((c) => c.status === 'Pending'),
      Completed: campaigns.filter((c) => c.status === 'Completed')
    }
  }, [campaigns])

  return (
    <div className='flex-1 flex gap-4 overflow-x-auto pb-4'>
      {KANBAN_COLUMNS.map((column) => (
        <CampaignKanbanColumn
          key={column.id}
          title={column.title}
          icon={column.icon}
          count={campaignsByStatus[column.status].length}
          campaigns={campaignsByStatus[column.status]}
          accentColor={column.accentColor}
          accentBg={column.accentBg}
        />
      ))}
    </div>
  )
}

export default CampaignKanban
