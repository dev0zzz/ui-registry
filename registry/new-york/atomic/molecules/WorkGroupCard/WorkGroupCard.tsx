'use client'

import * as React from 'react'
import { Pencil, Users } from 'lucide-react'

import type { WorkGroupDto } from '@/api/dtos/workGroupDto'
import { cn } from '@/lib/utils'
import { Card, CardHeader, CardContent } from '@/components/atomic/atoms/Card'
import { Badge } from '@/components/atomic/atoms/Badge'
import { Button } from '@/components/atomic/atoms/Button'
import { Avatar, AvatarGroup } from '@/components/atomic/atoms/Avatar'
import { Tooltip } from '@/components/atomic/atoms/Tooltip'

export interface WorkGroupCardProps {
  workGroup: WorkGroupDto
  onEdit?: () => void
  canEdit?: boolean
  className?: string
}

type BadgeVariant = 'default' | 'secondary' | 'destructive' | 'success' | 'warning'

function getImageUrl(url: string | undefined): string | undefined {
  if (!url || url.trim() === '') return undefined
  if (url.startsWith('http')) return url.replace(/([^:])\/\/+/g, '$1/')
  return `${process.env.NEXT_PUBLIC_API_URL || ''}${url}`.replace(/([^:])\/\/+/g, '$1/')
}

function getTypeVariant(type: string): BadgeVariant {
  switch (type) {
    case 'Region':
      return 'default'
    case 'Idgl':
      return 'success'
    case 'Idm':
      return 'secondary'
    case 'Junior':
      return 'warning'
    default:
      return 'default'
  }
}

export function WorkGroupCard({
  workGroup,
  onEdit,
  canEdit = false,
  className
}: WorkGroupCardProps): React.JSX.Element {
  const { name, type, description, owner, members, workGroups: nestedGroups } = workGroup

  return (
    <Card className={cn('w-full max-w-sm', className)}>
      <CardHeader className='pb-2'>
        <div className='flex items-center justify-between gap-2'>
          <div className='flex items-center gap-2 min-w-0'>
            <span className='font-semibold truncate'>{name}</span>
            <Badge variant={getTypeVariant(type)} size='sm'>
              {type}
            </Badge>
          </div>

          {/* Owner Avatar */}
          <Tooltip
            content={
              <div>
                <p className='text-xs'>{owner.fullName}</p>
                <p className='text-xs text-muted-foreground'>Eigentümer</p>
              </div>
            }
          >
            <div>
              <Avatar size='sm' name={owner.fullName} src={getImageUrl(owner.imgUrl)} />
            </div>
          </Tooltip>
        </div>
      </CardHeader>

      <CardContent className='space-y-3'>
        {/* Description */}
        {description && <p className='text-sm text-muted-foreground line-clamp-2'>{description}</p>}

        {/* Members */}
        <div className='flex items-center justify-between'>
          {members.length > 0 ? (
            <Tooltip
              content={
                <div className='space-y-1'>
                  {members.slice(0, 5).map((member) => (
                    <p key={member.id} className='text-xs'>
                      {member.fullName}
                    </p>
                  ))}
                  {members.length > 5 && <p className='text-xs text-muted-foreground'>+{members.length - 5} weitere</p>}
                </div>
              }
            >
              <div>
                <AvatarGroup max={3} size='sm'>
                  {members.map((member) => (
                    <Avatar key={member.id} name={member.fullName} src={getImageUrl(member.imgUrl)} />
                  ))}
                </AvatarGroup>
              </div>
            </Tooltip>
          ) : (
            <div className='flex items-center gap-1 text-muted-foreground'>
              <Users className='h-4 w-4' />
              <span className='text-sm'>Keine Mitglieder</span>
            </div>
          )}

          {/* Edit Button */}
          {canEdit && onEdit && (
            <Button variant='ghost' size='sm' onClick={onEdit}>
              <Pencil className='h-4 w-4 mr-1' />
              Bearbeiten
            </Button>
          )}
        </div>

        {/* Nested WorkGroups (for Idgl type) */}
        {nestedGroups && nestedGroups.length > 0 && (
          <div className='flex flex-wrap gap-1 pt-2 border-t border-border'>
            {nestedGroups.map((subGroup) => (
              <Badge key={subGroup.id} variant='secondary' size='sm'>
                {subGroup.name}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
