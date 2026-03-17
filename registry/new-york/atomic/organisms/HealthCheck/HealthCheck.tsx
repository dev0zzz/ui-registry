'use client'

import * as React from 'react'
import { AlertCircle, CheckCircle, HelpCircle, Info } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Badge } from '@/components/atomic/atoms/Badge'
import { Button } from '@/components/atomic/atoms/Button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/atomic/atoms/Dialog'
import { Tooltip } from '@/components/atomic/atoms/Tooltip'
import type { HealthDto } from '@/api/services/health.service'

// ============================================
// Types
// ============================================

export type HealthStatus = 'Healthy' | 'Degraded' | 'Unhealthy' | 'Unknown'

/** Health entry data from API */
export interface HealthEntry {
  status: string
  description?: string
  tags?: string[]
}

/** Props for presentational HealthCheck component (no data fetching) */
export interface HealthCheckProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'size'> {
  ref?: React.Ref<HTMLDivElement>
  /** Whether sidebar is collapsed (icon-only mode) */
  collapsed?: boolean
  /** Health data - if not provided, shows loading/unknown state */
  healthData?: HealthDto | null
  /** Loading state */
  isLoading?: boolean
  /** Error state */
  error?: Error | null
}

function getStatusColor(status?: HealthStatus): 'success' | 'warning' | 'destructive' | 'secondary' {
  switch (status) {
    case 'Healthy':
      return 'success'
    case 'Degraded':
      return 'warning'
    case 'Unhealthy':
      return 'destructive'
    default:
      return 'secondary'
  }
}

function getStatusIcon(status?: HealthStatus): React.ReactNode {
  const iconClass = 'h-4 w-4'
  switch (status) {
    case 'Healthy':
      return <CheckCircle className={iconClass} />
    case 'Degraded':
      return <HelpCircle className={iconClass} />
    case 'Unhealthy':
      return <AlertCircle className={iconClass} />
    default:
      return <Info className={iconClass} />
  }
}

function getStatusLabel(status?: HealthStatus): string {
  switch (status) {
    case 'Healthy':
      return 'System OK'
    case 'Degraded':
      return 'System eingeschränkt'
    case 'Unhealthy':
      return 'System Fehler'
    default:
      return 'Status unbekannt'
  }
}

/**
 * HealthCheck - Presentational health status indicator
 *
 * Displays system health status in a button that opens a dialog with details.
 * This is a presentational component that receives health data via props.
 * For a self-fetching version, use HealthCheckWithData.
 *
 * @example
 * ```tsx
 * // Presentational usage (data from parent)
 * <HealthCheck healthData={data} isLoading={isLoading} error={error} />
 *
 * // Self-fetching usage
 * <HealthCheckWithData collapsed={isCollapsed} />
 * ```
 */
function HealthCheck({
  className,
  collapsed = false,
  healthData,
  isLoading = false,
  error = null,
  ref,
  ...props
}: HealthCheckProps): React.ReactElement {
  const [isOpen, setIsOpen] = React.useState(false)

  const status = healthData?.status as HealthStatus | undefined
  const statusColor = getStatusColor(status)
  const statusIcon = getStatusIcon(status)
  const statusLabel = getStatusLabel(status)

  const buttonVariant = statusColor === 'success' ? 'outline' : 'default'
  const buttonClass = cn(
    'transition-colors',
    statusColor === 'success' && 'border-success text-success hover:bg-success/10',
    statusColor === 'warning' && 'bg-warning text-warning-foreground hover:bg-warning/90',
    statusColor === 'destructive' && 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
    statusColor === 'secondary' && 'bg-muted text-muted-foreground'
  )

  const buttonContent = (
    <Button variant={buttonVariant} size='icon' className={buttonClass} aria-label={statusLabel} disabled={isLoading}>
      {isLoading ? (
        <div className='h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent' />
      ) : (
        statusIcon
      )}
    </Button>
  )

  const triggerButton = collapsed ? (
    <Tooltip content={statusLabel} side='right'>
      <DialogTrigger asChild>{buttonContent}</DialogTrigger>
    </Tooltip>
  ) : (
    <DialogTrigger asChild>{buttonContent}</DialogTrigger>
  )

  return (
    <div ref={ref} className={className} {...props}>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        {triggerButton}

        <DialogContent className='max-w-md'>
          <DialogHeader>
            <DialogTitle className='flex items-center gap-2'>
              {statusIcon}
              Health Check
            </DialogTitle>
            <DialogDescription>Systemstatus und Dienst-Übersicht</DialogDescription>
          </DialogHeader>

          <div className='py-4'>
            {error ? (
              <div className='text-destructive'>
                <p>Ein Fehler ist aufgetreten:</p>
                <p className='text-sm opacity-80'>{error instanceof Error ? error.message : 'Unbekannter Fehler'}</p>
              </div>
            ) : (
              <div className='space-y-4'>
                <div className='flex items-center justify-between p-3 bg-muted rounded-lg'>
                  <span className='font-medium'>Gesamtstatus</span>
                  <Badge variant={statusColor}>{status || 'Unbekannt'}</Badge>
                </div>

                {healthData?.entries &&
                  Object.entries(healthData.entries).map(([key, entry]) => (
                    <div key={key} className='border rounded-lg p-3'>
                      <div className='flex items-center justify-between mb-2'>
                        <h4 className='font-medium capitalize'>{key}</h4>
                        <Badge variant={getStatusColor(entry.status as HealthStatus)} size='sm'>
                          {entry.status}
                        </Badge>
                      </div>

                      {entry.description && (
                        <div className='text-sm text-muted-foreground space-y-1'>
                          {entry.description.split('\r\n').map((line, index) => (
                            <p key={index} className='capitalize'>
                              {line}
                            </p>
                          ))}
                        </div>
                      )}

                      {entry.tags && entry.tags.length > 0 && (
                        <div className='flex flex-wrap gap-1 mt-2'>
                          {entry.tags.map((tag, index) => (
                            <Badge key={index} variant='secondary' size='sm'>
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant='outline' onClick={() => setIsOpen(false)}>
              Schließen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

HealthCheck.displayName = 'HealthCheck'

export { HealthCheck }
