'use client'

import * as React from 'react'
import { Archive } from 'lucide-react'
import { cn } from '@/lib/utils'
import { InfoCard } from '@/components/atomic/molecules/InfoCard'
import { Button } from '@/components/atomic/atoms/Button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/atomic/atoms/Dialog'
import { EntityStatus, type KlinkhammerPackaging } from '@/api/dtos/klinkhammerPackaging'

// ============================================
// Types
// ============================================

export interface VerpackungseinheitenCardProps {
  /** Packaging sizes data (VPE) */
  packagingSize?: KlinkhammerPackaging[] | null
  /** Whether user can edit packaging status */
  canEditPackaging?: boolean
  /** Handler for updating packaging status */
  onUpdatePackaging?: (data: { id: string; status: EntityStatus }) => void
  /** Additional CSS classes */
  className?: string
}

// ============================================
// Helpers
// ============================================

function getUnitStatus(status: EntityStatus): string {
  switch (status) {
    case EntityStatus.Inaktiv:
      return 'Inaktiv'
    case EntityStatus.Aktiv:
      return 'Aktiv'
    case EntityStatus.Pending:
      return 'Ausstehend'
    case EntityStatus.Gelöscht:
      return 'Gelöscht'
    default:
      return 'Unbekannt'
  }
}

function getStatusColor(status: EntityStatus): string {
  switch (status) {
    case EntityStatus.Aktiv:
      return 'text-success'
    case EntityStatus.Pending:
      return 'text-warning'
    case EntityStatus.Inaktiv:
      return 'text-muted-foreground'
    case EntityStatus.Gelöscht:
      return 'text-destructive'
    default:
      return ''
  }
}

function formatVpeWeight(g: number): string {
  if (!g || g === 0) return '–'
  return g >= 1000 ? `${(g / 1000).toLocaleString('de-DE')} kg` : `${g.toLocaleString('de-DE')} g`
}

function isAvailable(s: KlinkhammerPackaging): boolean {
  return s.vpeKategorieBez === 'Stück' || s.mengerVerfuegbar > 0
}

// ============================================
// Component
// ============================================

/**
 * VerpackungseinheitenCard - Packaging units display card
 *
 * Shows all packaging units (VPE) for a product in a table.
 * Editing (approve/reject/reset) happens in a separate modal.
 *
 * @example
 * ```tsx
 * <VerpackungseinheitenCard
 *   packagingSize={packagingData}
 *   canEditPackaging={hasPermission}
 *   onUpdatePackaging={handleUpdate}
 * />
 * ```
 */
export function VerpackungseinheitenCard({
  packagingSize,
  canEditPackaging = false,
  onUpdatePackaging,
  className
}: VerpackungseinheitenCardProps) {
  const [isEditModalOpen, setIsEditModalOpen] = React.useState(false)

  const sortedPackaging = React.useMemo(() => {
    if (!packagingSize || packagingSize.length === 0) return []
    return [...packagingSize].sort((a, b) => {
      const aPriority = isAvailable(a) ? 0 : 1
      const bPriority = isAvailable(b) ? 0 : 1
      if (aPriority !== bPriority) return aPriority - bPriority
      return a.mengeProVpe - b.mengeProVpe
    })
  }, [packagingSize])

  // Card shows active + pending items, modal shows all
  const visiblePackaging = React.useMemo(
    () => sortedPackaging.filter((s) => s.status === EntityStatus.Aktiv || s.status === EntityStatus.Pending),
    [sortedPackaging]
  )

  const handleUpdate = (data: { id: string; status: EntityStatus }) => onUpdatePackaging?.(data)

  // ============================================
  // Render helpers (read-only card views)
  // ============================================

  const renderTableRow = (size: KlinkhammerPackaging) => {
    const isPending = size.status === EntityStatus.Pending
    return (
      <tr
        key={size.id}
        className={cn(isPending && 'text-muted-foreground opacity-60')}
      >
        <td className='py-1.5 pr-2'>{size.vpeKategorieBez}</td>
        <td className='py-1.5 text-center tabular-nums'>{size.mengeProVpe}</td>
        <td className='py-1.5 text-center tabular-nums'>{size.laenge || '–'}</td>
        <td className='py-1.5 text-center tabular-nums'>{size.breite || '–'}</td>
        <td className='py-1.5 text-center tabular-nums'>{size.hoehe || '–'}</td>
        <td className='py-1.5 text-center tabular-nums'>{formatVpeWeight(size.gewicht)}</td>
        <td className={cn('py-1.5 text-center', getStatusColor(size.status))}>{getUnitStatus(size.status)}</td>
      </tr>
    )
  }

  // ============================================
  // Render helpers (modal with actions)
  // ============================================

  const renderActionButtons = (size: KlinkhammerPackaging) => {
    if (size.status === EntityStatus.Pending) {
      return (
        <div className='flex items-center justify-center gap-1'>
          <Button
            variant='outline'
            size='icon'
            className='h-6 w-6 text-success hover:text-success'
            onClick={() => handleUpdate({ id: size.id, status: EntityStatus.Aktiv })}
          >
            ✓
          </Button>
          <Button
            variant='outline'
            size='icon'
            className='h-6 w-6 text-destructive hover:text-destructive'
            onClick={() => handleUpdate({ id: size.id, status: EntityStatus.Inaktiv })}
          >
            ✗
          </Button>
        </div>
      )
    }

    return (
      <Button
        variant='outline'
        size='icon'
        className='h-6 w-6'
        onClick={() => handleUpdate({ id: size.id, status: EntityStatus.Pending })}
      >
        ↺
      </Button>
    )
  }

  // ============================================
  // Empty state
  // ============================================

  if (!sortedPackaging.length) {
    return (
      <InfoCard header='Verpackungseinheiten' headerStyle='transparent' className={className}>
        <p className='text-muted-foreground text-sm'>Keine Verpackungseinheiten vorhanden</p>
      </InfoCard>
    )
  }

  // ============================================
  // Main render
  // ============================================

  return (
    <>
      <InfoCard
        header='Verpackungseinheiten'
        headerStyle='transparent'
        headerAction={
          canEditPackaging ? (
            <Button variant='ghost' size='icon' className='h-5 w-5' onClick={() => setIsEditModalOpen(true)}>
              <Archive className='h-3 w-3 text-primary' />
            </Button>
          ) : undefined
        }
        scrollHeight='max-h-64'
        className={cn('h-full', className)}
      >
        <div className='text-xs'>
          <table className='w-full'>
            <thead>
              <tr className='border-b border-border text-muted-foreground'>
                <th className='text-left py-1.5 pr-2 font-medium'>Verpackung</th>
                <th className='text-center py-1.5 font-medium'>Menge</th>
                <th className='text-center py-1.5 font-medium'>L</th>
                <th className='text-center py-1.5 font-medium'>B</th>
                <th className='text-center py-1.5 font-medium'>H</th>
                <th className='text-center py-1.5 font-medium'>Gewicht</th>
                <th className='text-center py-1.5 font-medium'>Status</th>
              </tr>
            </thead>
            <tbody>{visiblePackaging.map(renderTableRow)}</tbody>
          </table>
        </div>
      </InfoCard>

      {/* Edit Modal */}
      {canEditPackaging && (
        <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
          <DialogContent className='max-w-3xl max-h-[80vh] overflow-y-auto'>
            <DialogHeader>
              <DialogTitle>Verpackungseinheiten bearbeiten</DialogTitle>
            </DialogHeader>
            {sortedPackaging.length > 0 ? (
              <table className='w-full text-sm'>
                <thead>
                  <tr className='border-b'>
                    <th className='text-left py-2'>Verpackung</th>
                    <th className='text-center py-2'>Menge</th>
                    <th className='text-center py-2'>L (mm)</th>
                    <th className='text-center py-2'>B (mm)</th>
                    <th className='text-center py-2'>H (mm)</th>
                    <th className='text-center py-2'>Gewicht</th>
                    <th className='text-center py-2'>Status</th>
                    <th className='text-center py-2'>Aktion</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedPackaging.map((size) => (
                    <tr
                      key={size.id}
                      className={cn(
                        'border-b',
                        isAvailable(size) ? 'font-semibold' : 'text-muted-foreground'
                      )}
                    >
                      <td className='py-2'>{size.vpeKategorieBez}</td>
                      <td className='text-center py-2 tabular-nums'>{size.mengeProVpe}</td>
                      <td className='text-center py-2 tabular-nums'>{size.laenge || '–'}</td>
                      <td className='text-center py-2 tabular-nums'>{size.breite || '–'}</td>
                      <td className='text-center py-2 tabular-nums'>{size.hoehe || '–'}</td>
                      <td className='text-center py-2 tabular-nums'>{formatVpeWeight(size.gewicht)}</td>
                      <td className={cn('text-center py-2', getStatusColor(size.status))}>
                        {getUnitStatus(size.status)}
                      </td>
                      <td className='text-center py-2'>{renderActionButtons(size)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className='text-muted-foreground'>Keine Verpackungseinheiten vorhanden</p>
            )}
          </DialogContent>
        </Dialog>
      )}
    </>
  )
}

VerpackungseinheitenCard.displayName = 'VerpackungseinheitenCard'
