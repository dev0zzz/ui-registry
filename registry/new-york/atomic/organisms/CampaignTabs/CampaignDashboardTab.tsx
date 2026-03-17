'use client'

import type { JSX } from 'react'
import { BarChart3, TrendingUp, Users, Target, CheckCircle, Clock, AlertCircle } from 'lucide-react'

import { CampaignDto } from '@/api/dtos/campaignDto'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/atomic/atoms/Card'
import { Badge } from '@/components/atomic/atoms/Badge'

// ============================================
// Types
// ============================================

export interface CampaignDashboardTabProps {
  campaign: CampaignDto
}

// ============================================
// Component
// ============================================

export function CampaignDashboardTab({ campaign }: CampaignDashboardTabProps): JSX.Element {
  // TODO: Fetch real statistics from API in Phase 5
  // These are placeholder values for the UI structure
  const placeholderStats = {
    totalCustomers: campaign.customerCount,
    contacted: Math.floor(campaign.customerCount * 0.6),
    converted: Math.floor(campaign.customerCount * 0.15),
    appointments: Math.floor(campaign.customerCount * 0.25),
    noPotential: Math.floor(campaign.customerCount * 0.1),
    pending: Math.floor(campaign.customerCount * 0.5)
  }

  const conversionRate =
    placeholderStats.totalCustomers > 0
      ? ((placeholderStats.converted / placeholderStats.totalCustomers) * 100).toFixed(1)
      : '0'

  const contactRate =
    placeholderStats.totalCustomers > 0
      ? ((placeholderStats.contacted / placeholderStats.totalCustomers) * 100).toFixed(1)
      : '0'

  return (
    <div className='p-3 space-y-3'>
      {/* Notice Banner */}
      <Card className='border-warning/50 bg-warning/5'>
        <CardContent className='py-3'>
          <div className='flex items-center gap-2 text-warning'>
            <AlertCircle className='h-4 w-4' />
            <span className='text-sm font-medium'>
              Dashboard-Statistiken werden in Phase 5 mit echten Daten implementiert. Die aktuellen Werte sind
              Platzhalter-Berechnungen.
            </span>
          </div>
        </CardContent>
      </Card>

      {/* KPI Cards */}
      <div className='grid grid-cols-2 md:grid-cols-4 gap-3'>
        <Card>
          <CardHeader className='pb-2'>
            <CardDescription className='flex items-center gap-2'>
              <Users className='h-4 w-4' />
              Gesamt Kunden
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className='text-2xl font-bold'>{placeholderStats.totalCustomers}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='pb-2'>
            <CardDescription className='flex items-center gap-2'>
              <TrendingUp className='h-4 w-4' />
              Kontaktiert
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className='text-2xl font-bold'>{placeholderStats.contacted}</p>
            <p className='text-xs text-muted-foreground'>{contactRate}% der Kunden</p>
          </CardContent>
        </Card>

        <Card className='border-success/50'>
          <CardHeader className='pb-2'>
            <CardDescription className='flex items-center gap-2 text-success'>
              <CheckCircle className='h-4 w-4' />
              Konvertiert
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className='text-2xl font-bold text-success'>{placeholderStats.converted}</p>
            <p className='text-xs text-muted-foreground'>{conversionRate}% Conversion</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='pb-2'>
            <CardDescription className='flex items-center gap-2'>
              <Clock className='h-4 w-4' />
              Ausstehend
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className='text-2xl font-bold'>{placeholderStats.pending}</p>
          </CardContent>
        </Card>
      </div>

      {/* Status Breakdown */}
      <div className='grid grid-cols-1 md:grid-cols-2 gap-3'>
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Target className='h-5 w-5' />
              Status-Verteilung
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-3'>
            <div className='space-y-2'>
              <div className='flex items-center justify-between'>
                <span className='text-sm flex items-center gap-2'>
                  <Badge variant='default' size='sm'>
                    Offen
                  </Badge>
                </span>
                <span className='font-semibold'>{placeholderStats.pending}</span>
              </div>
              <div className='w-full bg-muted rounded-full h-2'>
                <div
                  className='bg-muted-foreground h-2 rounded-full'
                  style={{ width: `${(placeholderStats.pending / placeholderStats.totalCustomers) * 100}%` }}
                />
              </div>
            </div>

            <div className='space-y-2'>
              <div className='flex items-center justify-between'>
                <span className='text-sm flex items-center gap-2'>
                  <Badge variant='secondary' size='sm'>
                    Termin
                  </Badge>
                </span>
                <span className='font-semibold'>{placeholderStats.appointments}</span>
              </div>
              <div className='w-full bg-muted rounded-full h-2'>
                <div
                  className='bg-secondary h-2 rounded-full'
                  style={{ width: `${(placeholderStats.appointments / placeholderStats.totalCustomers) * 100}%` }}
                />
              </div>
            </div>

            <div className='space-y-2'>
              <div className='flex items-center justify-between'>
                <span className='text-sm flex items-center gap-2'>
                  <Badge variant='success' size='sm'>
                    Konvertiert
                  </Badge>
                </span>
                <span className='font-semibold'>{placeholderStats.converted}</span>
              </div>
              <div className='w-full bg-muted rounded-full h-2'>
                <div
                  className='bg-success h-2 rounded-full'
                  style={{ width: `${(placeholderStats.converted / placeholderStats.totalCustomers) * 100}%` }}
                />
              </div>
            </div>

            <div className='space-y-2'>
              <div className='flex items-center justify-between'>
                <span className='text-sm flex items-center gap-2'>
                  <Badge variant='destructive' size='sm'>
                    Kein Potenzial
                  </Badge>
                </span>
                <span className='font-semibold'>{placeholderStats.noPotential}</span>
              </div>
              <div className='w-full bg-muted rounded-full h-2'>
                <div
                  className='bg-destructive h-2 rounded-full'
                  style={{ width: `${(placeholderStats.noPotential / placeholderStats.totalCustomers) * 100}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <BarChart3 className='h-5 w-5' />
              Conversion Funnel
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='space-y-3'>
              {/* Funnel visualization placeholder */}
              <div className='relative'>
                <div className='w-full h-12 bg-muted rounded flex items-center justify-center'>
                  <span className='text-sm font-medium'>{placeholderStats.totalCustomers} Kunden gesamt</span>
                </div>
                <div className='w-4/5 mx-auto h-12 bg-muted/80 rounded flex items-center justify-center mt-1'>
                  <span className='text-sm font-medium'>{placeholderStats.contacted} Kontaktiert</span>
                </div>
                <div className='w-3/5 mx-auto h-12 bg-secondary/50 rounded flex items-center justify-center mt-1'>
                  <span className='text-sm font-medium'>{placeholderStats.appointments} Termine</span>
                </div>
                <div className='w-2/5 mx-auto h-12 bg-success/50 rounded flex items-center justify-center mt-1'>
                  <span className='text-sm font-medium'>{placeholderStats.converted} Konvertiert</span>
                </div>
              </div>

              <div className='pt-4 border-t'>
                <div className='flex justify-between text-sm'>
                  <span className='text-muted-foreground'>Conversion Rate</span>
                  <span className='font-bold text-success'>{conversionRate}%</span>
                </div>
                <div className='flex justify-between text-sm mt-2'>
                  <span className='text-muted-foreground'>Kontakt Rate</span>
                  <span className='font-bold'>{contactRate}%</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Timeline placeholder */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Clock className='h-5 w-5' />
            Aktivitäts-Verlauf
          </CardTitle>
          <CardDescription>
            Zeitliche Entwicklung der Kampagnen-Aktivitäten (wird in Phase 5 implementiert)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className='h-48 flex items-center justify-center bg-muted/20 rounded-lg border-2 border-dashed border-muted'>
            <div className='text-center text-muted-foreground'>
              <BarChart3 className='h-8 w-8 mx-auto mb-2' />
              <p className='text-sm'>Chart-Visualisierung</p>
              <p className='text-xs'>Coming in Phase 5</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default CampaignDashboardTab
