'use client'

import type { JSX } from 'react'
import { FileText, Target, Calendar, Gift, Users, Building2 } from 'lucide-react'

import { CampaignDto } from '@/api/dtos/campaignDto'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/atomic/atoms/Card'
import { Badge } from '@/components/atomic/atoms/Badge'
import { formatDate } from '@/utilities/date'

// ============================================
// Types
// ============================================

export interface CampaignOverviewTabProps {
  campaign: CampaignDto
}

// ============================================
// Helper Functions
// ============================================

const getAudienceLabel = (audience?: string): string => {
  switch (audience) {
    case 'Neukunde':
      return 'Neukunden'
    case 'existing':
      return 'Bestandskunden'
    case 'reactivation':
      return 'Reaktivierung'
    default:
      return audience || '-'
  }
}

const getStatusLabel = (status?: string): string => {
  switch (status) {
    case 'Active':
      return 'Aktiv'
    case 'Pending':
      return 'Ausstehend'
    case 'Completed':
      return 'Abgeschlossen'
    case 'Inactive':
      return 'Inaktiv'
    default:
      return status || '-'
  }
}

const getStatusColor = (status?: string): 'default' | 'secondary' | 'destructive' | 'success' | 'warning' => {
  switch (status) {
    case 'Active':
      return 'success'
    case 'Pending':
      return 'warning'
    case 'Completed':
      return 'secondary'
    case 'Inactive':
      return 'destructive'
    default:
      return 'default'
  }
}

// ============================================
// Component
// ============================================

export function CampaignOverviewTab({ campaign }: CampaignOverviewTabProps): JSX.Element {
  return (
    <div className='p-3 space-y-3'>
      {/* Basic Info */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <FileText className='h-5 w-5' />
            Kampagnen-Details
          </CardTitle>
        </CardHeader>
        <CardContent className='space-y-3'>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-3'>
            <div>
              <p className='text-sm text-muted-foreground'>Name</p>
              <p className='font-semibold'>{campaign.name}</p>
            </div>
            <div>
              <p className='text-sm text-muted-foreground'>Status</p>
              <Badge variant={getStatusColor(campaign.status)}>{getStatusLabel(campaign.status)}</Badge>
            </div>
            <div className='md:col-span-2'>
              <p className='text-sm text-muted-foreground'>Beschreibung</p>
              <p className='text-sm'>{campaign.description || '-'}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Target & Timing */}
      <div className='grid grid-cols-1 md:grid-cols-2 gap-3'>
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Target className='h-5 w-5' />
              Zielgruppe
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-3'>
            <div>
              <p className='text-sm text-muted-foreground'>Audience</p>
              <Badge variant='secondary'>{getAudienceLabel(campaign.targetAudience)}</Badge>
            </div>
            <div>
              <p className='text-sm text-muted-foreground'>Kundenanzahl</p>
              <p className='heading-2'>{campaign.customerCount}</p>
            </div>
            {campaign.includeCompanyGroups && <Badge variant='outline'>Inkl. Konzernkunden</Badge>}
            {campaign.includeCustomersNoSales && <Badge variant='outline'>Inkl. Kunden ohne Käufe</Badge>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Calendar className='h-5 w-5' />
              Zeitraum
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-3'>
            <div>
              <p className='text-sm text-muted-foreground'>Startdatum</p>
              <p className='font-semibold'>{formatDate(campaign.startDate)}</p>
            </div>
            <div>
              <p className='text-sm text-muted-foreground'>Enddatum</p>
              <p className='font-semibold'>{campaign.endDate ? formatDate(campaign.endDate) : 'Offen'}</p>
            </div>
            {campaign.inactiveSinceMonths !== undefined && campaign.inactiveSinceMonths > 0 && (
              <div>
                <p className='text-sm text-muted-foreground'>Inaktiv seit</p>
                <p className='font-semibold'>{campaign.inactiveSinceMonths} Monate</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Branches */}
      {campaign.targetBranches && campaign.targetBranches.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Building2 className='h-5 w-5' />
              Branchen ({campaign.targetBranches.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='flex flex-wrap gap-2'>
              {campaign.targetBranches.map((branch) => (
                <Badge key={branch} variant='outline'>
                  {branch}
                </Badge>
              ))}
              {campaign.includeUnkownBranches && <Badge variant='secondary'>+ Unbekannte</Badge>}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Gift Code & Additional Info */}
      {(campaign.giftCode ||
        campaign.printMedias?.length ||
        campaign.productsOrFamilies?.length ||
        campaign.services?.length) && (
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Gift className='h-5 w-5' />
              Zusätzliche Informationen
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-3'>
            {campaign.giftCode && (
              <div>
                <p className='text-sm text-muted-foreground'>Gutschein-Code</p>
                <Badge variant='success'>{campaign.giftCode}</Badge>
              </div>
            )}
            {campaign.printMedias && campaign.printMedias.length > 0 && (
              <div>
                <p className='text-sm text-muted-foreground mb-2'>Print-Medien</p>
                <div className='flex flex-wrap gap-2'>
                  {campaign.printMedias.map((media) => (
                    <Badge key={media} variant='outline'>
                      {media}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {campaign.productsOrFamilies && campaign.productsOrFamilies.length > 0 && (
              <div>
                <p className='text-sm text-muted-foreground mb-2'>Produkte / Produktfamilien</p>
                <div className='flex flex-wrap gap-2'>
                  {campaign.productsOrFamilies.map((product) => (
                    <Badge key={product} variant='outline'>
                      {product}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {campaign.services && campaign.services.length > 0 && (
              <div>
                <p className='text-sm text-muted-foreground mb-2'>Dienstleistungen</p>
                <div className='flex flex-wrap gap-2'>
                  {campaign.services.map((service) => (
                    <Badge key={service} variant='outline'>
                      {service}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Meta Info */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Users className='h-5 w-5' />
            Meta-Informationen
          </CardTitle>
        </CardHeader>
        <CardContent className='grid grid-cols-1 md:grid-cols-2 gap-3'>
          <div>
            <p className='text-sm text-muted-foreground'>Erstellt am</p>
            <p className='font-semibold'>{formatDate(campaign.createdAt.toString())}</p>
          </div>
          <div>
            <p className='text-sm text-muted-foreground'>Aktualisiert am</p>
            <p className='font-semibold'>{formatDate(campaign.updatedAt.toString())}</p>
          </div>
          {campaign.maxCustomerPerAdmCount && campaign.maxCustomerPerAdmCount > 0 && (
            <div>
              <p className='text-sm text-muted-foreground'>Max. Kunden pro ADM</p>
              <p className='font-semibold'>{campaign.maxCustomerPerAdmCount}</p>
            </div>
          )}
          {campaign.reminderCount && campaign.reminderCount > 0 && (
            <div>
              <p className='text-sm text-muted-foreground'>Erinnerungen</p>
              <p className='font-semibold'>{campaign.reminderCount}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default CampaignOverviewTab
