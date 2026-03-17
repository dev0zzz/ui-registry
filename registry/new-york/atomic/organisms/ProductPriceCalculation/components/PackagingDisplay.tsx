'use client'

/**
 * @deprecated This component is deprecated. VPE functionality has been merged into PriceRoaInputs.
 * VPE items are now shown in the Kalkulation card footer with hover tooltips.
 * The VPE modal is accessible via the Archive icon in the Kalkulation card header.
 * This file can be safely deleted once all references are removed.
 */

import * as React from 'react'
import { Archive } from 'lucide-react'
import { InfoCard } from '@/components/atomic/molecules/InfoCard'
import { Button } from '@/components/atomic/atoms/Button'
import { Dash } from '@/components/atomic/atoms/Dash'
import {
  TooltipRoot as Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from '@/components/atomic/atoms/Tooltip'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/atomic/atoms/Dialog'
import { EntityStatus, type KlinkhammerPackaging } from '@/api/dtos/klinkhammerPackaging'

// ============================================
// Types
// ============================================

export interface PackagingDisplayProps {
  /** Packaging sizes data */
  packagingSize?: KlinkhammerPackaging[] | null
  /** Whether user can edit packaging */
  canEditPackaging?: boolean
  /** Handler for updating packaging status */
  onUpdatePackaging?: (data: { id: string; status: EntityStatus }) => void
}

// ============================================
// Helper Functions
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

function formatVpeDimensions(s: KlinkhammerPackaging): string {
  if (!s.laenge && !s.breite && !s.hoehe) return '–'
  return `${s.laenge || 0} x ${s.breite || 0} x ${s.hoehe || 0} mm`
}

function formatVpeWeight(g: number): string {
  if (!g || g === 0) return '–'
  return g >= 1000 ? `${(g / 1000).toLocaleString('de-DE')} kg` : `${g.toLocaleString('de-DE')} g`
}

// ============================================
// Component
// ============================================

/**
 * @deprecated Use PriceRoaInputs with packagingSize prop instead.
 * VPE functionality has been merged into the Kalkulation card.
 *
 * PackagingDisplay - VPE (Verpackungseinheiten) card with modal
 *
 * Shows packaging units summary in card, full table in modal.
 * Supports editing packaging status when canEditPackaging is true.
 *
 * @example
 * ```tsx
 * // OLD - deprecated:
 * <PackagingDisplay packagingSize={packagingData} ... />
 *
 * // NEW - use PriceRoaInputs:
 * <PriceRoaInputs
 *   priceValue={price}
 *   roaValue={roa}
 *   onPriceChange={handlePriceChange}
 *   onRoaChange={handleRoaChange}
 *   packagingSize={packagingData}
 *   canEditPackaging={hasPermission}
 *   onUpdatePackaging={handleUpdate}
 * />
 * ```
 */
export function PackagingDisplay({
  packagingSize,
  canEditPackaging = false,
  onUpdatePackaging
}: PackagingDisplayProps) {
  const [isVpeModalOpen, setIsVpeModalOpen] = React.useState(false)

  const updateInfo = (data: { id: string; status: EntityStatus }) => onUpdatePackaging?.(data)

  // Filter packaging (only Aktiv and Pending, not Inaktiv or Gelöscht)
  const filteredPackaging = React.useMemo(() => {
    if (!packagingSize || packagingSize.length === 0) return []
    return packagingSize.filter(
      (s) =>
        s.status !== EntityStatus.Inaktiv &&
        s.status !== EntityStatus.Gelöscht &&
        (s.vpeKategorieBez === 'Stück' || s.mengerVerfuegbar > 0)
    )
  }, [packagingSize])

  // All packaging for modal (sorted)
  const sortedPackaging = React.useMemo(() => {
    if (!packagingSize || packagingSize.length === 0) return []
    return [...packagingSize].sort((a, b) => {
      const aPriority = a.vpeKategorieBez === 'Stück' || a.mengerVerfuegbar > 0 ? 0 : 1
      const bPriority = b.vpeKategorieBez === 'Stück' || b.mengerVerfuegbar > 0 ? 0 : 1
      if (aPriority !== bPriority) return aPriority - bPriority
      return a.mengeProVpe - b.mengeProVpe
    })
  }, [packagingSize])

  return (
    <>
      {/* VPE Card - Icon-Button opens modal */}
      <div className='h-full'>
        <InfoCard
          header='VPE'
          headerStyle='transparent'
          headerAction={
            filteredPackaging.length > 0 ? (
              <Button variant='ghost' size='icon' className='h-5 w-5' onClick={() => setIsVpeModalOpen(true)}>
                <Archive className='h-3 w-3 text-primary' />
              </Button>
            ) : undefined
          }
          className='h-full'
        >
          {filteredPackaging.length > 0 ? (
            <div
              className={`grid ${filteredPackaging.length === 1 ? 'grid-cols-1' : filteredPackaging.length === 2 ? 'grid-cols-2' : 'grid-cols-3'} -mx-1 h-full`}
            >
              {filteredPackaging.slice(0, 3).map((s, index) => {
                const hasDimensions = s.laenge || s.breite || s.hoehe || s.gewicht

                return hasDimensions ? (
                  <TooltipProvider key={`${s.id}-${index}`}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className='flex flex-col px-2 cursor-help'>
                          <span className='text-data-lg'>{s.mengeProVpe}</span>
                          <span className='text-xs text-muted-foreground'>{s.vpeKategorieBez}</span>
                        </div>
                      </TooltipTrigger>
                      <TooltipContent>
                        <div className='text-xs space-y-1'>
                          <div>Maße: {formatVpeDimensions(s)}</div>
                          <div>Gewicht: {formatVpeWeight(s.gewicht)}</div>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                ) : (
                  <div key={`${s.id}-${index}`} className='flex flex-col px-2'>
                    <span className='text-data-lg'>{s.mengeProVpe}</span>
                    <span className='text-xs text-muted-foreground'>{s.vpeKategorieBez}</span>
                  </div>
                )
              })}
            </div>
          ) : (
            <Dash />
          )}
        </InfoCard>
      </div>

      {/* VPE Modal */}
      <Dialog open={isVpeModalOpen} onOpenChange={setIsVpeModalOpen}>
        <DialogContent className='max-w-3xl max-h-[80vh] overflow-y-auto'>
          <DialogHeader>
            <DialogTitle>Verpackungseinheiten {canEditPackaging && '- Bearbeiten'}</DialogTitle>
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
                  <th className='text-center py-2'>Gewicht (g)</th>
                  <th className='text-center py-2'>Status</th>
                  {canEditPackaging && <th className='text-center py-2'>Aktion</th>}
                </tr>
              </thead>
              <tbody>
                {sortedPackaging.map((size) => (
                  <tr
                    key={size.id}
                    className={`border-b ${
                      size.vpeKategorieBez === 'Stück' || size.mengerVerfuegbar > 0
                        ? 'font-semibold'
                        : 'text-muted-foreground'
                    }`}
                  >
                    <td className='py-2'>{size.vpeKategorieBez}</td>
                    <td className='text-center py-2'>{size.mengeProVpe}</td>
                    <td className='text-center py-2'>{size.laenge ?? '–'}</td>
                    <td className='text-center py-2'>{size.breite ?? '–'}</td>
                    <td className='text-center py-2'>{size.hoehe ?? '–'}</td>
                    <td className='text-center py-2'>
                      {size.gewicht ? Number(size.gewicht).toLocaleString('de-DE') : '–'}
                    </td>
                    <td className='text-center py-2'>{getUnitStatus(size.status)}</td>
                    {canEditPackaging && (
                      <td className='text-center py-2'>
                        {size.status === EntityStatus.Pending ? (
                          <div className='flex items-center justify-center gap-1'>
                            <Button
                              variant='outline'
                              size='icon'
                              className='h-6 w-6 text-success hover:text-success'
                              onClick={() => updateInfo({ id: size.id, status: EntityStatus.Aktiv })}
                            >
                              ✓
                            </Button>
                            <Button
                              variant='outline'
                              size='icon'
                              className='h-6 w-6 text-destructive hover:text-destructive'
                              onClick={() => updateInfo({ id: size.id, status: EntityStatus.Inaktiv })}
                            >
                              ✗
                            </Button>
                          </div>
                        ) : (
                          <Button
                            variant='outline'
                            size='icon'
                            className='h-6 w-6'
                            onClick={() => updateInfo({ id: size.id, status: EntityStatus.Pending })}
                          >
                            ↺
                          </Button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className='text-muted-foreground'>Keine Verpackungseinheiten vorhanden</p>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}

PackagingDisplay.displayName = 'PackagingDisplay'
