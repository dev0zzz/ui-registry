'use client'

import type { JSX } from 'react'

import Image from 'next/image'
import Link from 'next/link'
import { Calendar, Gift, Users } from 'lucide-react'

import type { CampaignDto } from '@/api/dtos/campaignDto'
import { cn } from '@/lib/utils'
import { formatDate } from '@/utilities/date'
import { Badge } from '@/components/atomic/atoms/Badge'
import { Card, CardContent } from '@/components/atomic/atoms/Card'

export interface CampaignCardProps {
  campaign: CampaignDto
  className?: string
}

export function CampaignCard({ campaign, className }: CampaignCardProps): JSX.Element {
  return (
    <Link href={`/campaigns/${campaign.id}`} prefetch={false} className='block group'>
      <Card
        padding='none'
        className={cn(
          'overflow-hidden rounded-2xl',
          'hover:shadow-md hover:border-primary/30 transition-all duration-200',
          className
        )}
      >
        <div className={cn('w-full h-32 relative', !campaign.imgUrl && 'bg-gradient-to-br from-primary/60 to-primary')}>
          {campaign.imgUrl ? (
            <Image src={campaign.imgUrl} alt={campaign.name} fill className='object-cover' />
          ) : (
            <div className='w-full h-full flex items-center justify-center'>
              <span className='text-primary-foreground text-4xl font-bold opacity-25'>{campaign.name.charAt(0)}</span>
            </div>
          )}

          <div className='absolute top-2 left-2'>
            <Badge variant='secondary' size='sm'>
              {campaign.targetAudience}
            </Badge>
          </div>

          <div className='absolute bottom-2 right-2'>
            <Badge variant='outline' size='sm' className='bg-background/90'>
              <Users className='h-3 w-3 mr-1' />
              {campaign.customerCount} Kunden
            </Badge>
          </div>
        </div>

        <CardContent className='p-3 space-y-2'>
          <h3 className='font-semibold text-sm group-hover:text-primary transition-colors line-clamp-1'>
            {campaign.name}
          </h3>

          {campaign.description && <p className='text-xs text-muted-foreground line-clamp-2'>{campaign.description}</p>}

          <div className='flex items-center gap-2 text-xs text-muted-foreground bg-muted rounded-lg px-2 py-2'>
            <Calendar className='h-3 w-3 flex-shrink-0' />
            <span>
              {formatDate(campaign.startDate)} - {campaign.endDate ? formatDate(campaign.endDate) : 'offen'}
            </span>
          </div>

          {campaign.giftCode && (
            <Badge variant='success' size='sm'>
              <Gift className='h-3 w-3 mr-1' />
              {campaign.giftCode}
            </Badge>
          )}

          {campaign.targetBranches.length > 0 && (
            <div className='flex flex-wrap gap-1'>
              {campaign.targetBranches.slice(0, 3).map((branch) => (
                <Badge key={branch} variant='outline' size='sm'>
                  {branch.length > 12 ? `${branch.substring(0, 12)}…` : branch}
                </Badge>
              ))}
              {campaign.targetBranches.length > 3 && (
                <Badge variant='secondary' size='sm'>
                  +{campaign.targetBranches.length - 3}
                </Badge>
              )}
            </div>
          )}

          {(campaign.printMedias.length > 0 || (campaign.services && campaign.services.length > 0)) && (
            <div className='flex flex-wrap gap-1 pt-1 border-t border-border'>
              {campaign.printMedias.slice(0, 2).map((media) => (
                <Badge key={media} variant='warning' size='sm'>
                  {media}
                </Badge>
              ))}
              {campaign.services?.slice(0, 2).map((service) => (
                <Badge key={service} variant='secondary' size='sm'>
                  {service}
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  )
}
