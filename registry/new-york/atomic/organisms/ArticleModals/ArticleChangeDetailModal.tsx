'use client'

import * as React from 'react'
import { ClipboardList } from 'lucide-react'

import { formatDateWithTime } from '@/utilities/date'
import type { ArticleChangeDetailDto, ChangeEntry } from '@/api/dtos/articleChangeDetailDto'
import { Button } from '@/components/atomic/atoms/Button'
import { Tooltip } from '@/components/atomic/atoms/Tooltip'
import { SpiralSpinner } from '@/components/atomic/atoms/SpiralSpinner'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/atomic/atoms/Dialog'

// ============================================
// Types
// ============================================

export interface ArticleChangeDetailModalProps {
  /** Change detail data (required - fetching at page level) */
  changeDetailData: ArticleChangeDetailDto | null | undefined
  /** Loading state for change detail data */
  isLoading?: boolean
  /** Button size */
  size?: 'xs' | 'sm' | 'md' | 'lg'
}

// ============================================
// Helpers
// ============================================

/**
 * Check if a date is within the last 7 days
 */
function isRecentlyModified(date: string | null | undefined): boolean {
  if (!date) return false
  const modified = new Date(date)
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
  return modified >= sevenDaysAgo
}

/**
 * Table header row shared across all sections
 */
function TableHead() {
  return (
    <thead>
      <tr className='border-b border-border'>
        <th className='text-left text-xs font-semibold text-muted-foreground py-2 pr-3'>Bezeichnung</th>
        <th className='text-left text-xs font-semibold text-muted-foreground py-2 px-3'>Wert</th>
        <th className='text-left text-xs font-semibold text-muted-foreground py-2 px-3'>Angelegt</th>
        <th className='text-left text-xs font-semibold text-muted-foreground py-2 px-3'>Geändert</th>
        <th className='text-left text-xs font-semibold text-muted-foreground py-2 pl-3'>Status</th>
      </tr>
    </thead>
  )
}

/**
 * Single table row for a change entry
 */
function EntryRow({ entry }: { entry: ChangeEntry }) {
  const isRecent = isRecentlyModified(entry.modifiedOn)
  const rowClass = isRecent ? 'text-destructive' : ''

  return (
    <tr className={`border-b border-border/50 last:border-0 ${rowClass}`}>
      <td className='py-2 pr-3 text-sm font-medium'>{entry.label}</td>
      <td className='py-2 px-3 text-sm tabular-nums'>{entry.value ?? '–'}</td>
      <td className='py-2 px-3 text-xs text-muted-foreground whitespace-nowrap'>
        {entry.createdOn ? (
          <>
            {formatDateWithTime(entry.createdOn)}
            {entry.createdBy && <span className='ml-1 text-muted-foreground/70'>({entry.createdBy})</span>}
          </>
        ) : (
          '–'
        )}
      </td>
      <td className={`py-2 px-3 text-xs whitespace-nowrap ${isRecent ? 'text-destructive font-semibold' : 'text-muted-foreground'}`}>
        {entry.modifiedOn ? (
          <>
            {formatDateWithTime(entry.modifiedOn)}
            {entry.modifiedBy && <span className={`ml-1 ${isRecent ? 'text-destructive/70' : 'text-muted-foreground/70'}`}>({entry.modifiedBy})</span>}
          </>
        ) : (
          '–'
        )}
      </td>
      <td className='py-2 pl-3 text-xs text-muted-foreground'>{entry.status ?? '–'}</td>
    </tr>
  )
}

/**
 * Section with title and entries table
 */
function ChangeSection({ title, entries }: { title: string; entries: ChangeEntry[] }) {
  if (entries.length === 0) return null

  return (
    <div>
      <h4 className='text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-2'>{title}</h4>
      <table className='w-full'>
        <TableHead />
        <tbody>
          {entries.map((entry, idx) => (
            <EntryRow key={`${entry.label}-${idx}`} entry={entry} />
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ============================================
// Component
// ============================================

/**
 * Modal to display article change details (Änderungsdetails).
 *
 * Features:
 * - Table layout with column headers (Bezeichnung, Wert, Angelegt, Geändert, Status)
 * - Sections: Artikelstamm, Preise, Artikelgruppen, Rabatte, Zuschläge, Kalkulations-Zuschläge, Zolldaten
 * - Red highlighting for fields modified in the last 7 days
 *
 * This is a presentational component. Data fetching should happen at the Page level.
 *
 * @example
 * ```tsx
 * <ArticleChangeDetailModal
 *   changeDetailData={articleChangeDetails}
 *   isLoading={isLoadingArticleChangeDetails}
 *   size="xs"
 * />
 * ```
 */
function ArticleChangeDetailModal({
  changeDetailData,
  isLoading = false,
  size = 'sm'
}: ArticleChangeDetailModalProps): React.JSX.Element {
  const [isOpen, setIsOpen] = React.useState(false)

  return (
    <>
      <Tooltip content='Änderungsdetails'>
        <Button
          variant='ghost'
          size='icon'
          onClick={() => setIsOpen(true)}
          className={size === 'xs' ? 'h-6 min-w-6 w-6' : ''}
          aria-label='Änderungsdetails anzeigen'
        >
          <ClipboardList className='size-4' />
        </Button>
      </Tooltip>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className='max-w-4xl bg-card max-h-[80vh] overflow-y-auto'>
          <DialogHeader className='border-b border-border pb-4'>
            <DialogTitle className='heading-2'>
              Änderungsdetails
              {changeDetailData?.supplierNumber && (
                <span className='ml-3 text-sm font-normal text-muted-foreground'>
                  Lieferant: {changeDetailData.supplierNumber}
                </span>
              )}
            </DialogTitle>
          </DialogHeader>
          <div className='py-4'>
            {isLoading ? (
              <div className='flex items-center justify-center h-24'>
                <SpiralSpinner size='lg' />
              </div>
            ) : changeDetailData ? (
              <div className='flex flex-col gap-6'>
                {/* Artikelstamm */}
                {changeDetailData.articleMaster && (
                  <ChangeSection title='Artikelstamm' entries={[changeDetailData.articleMaster]} />
                )}

                {/* Preise */}
                <ChangeSection title='Preise' entries={changeDetailData.prices} />

                {/* Artikelgruppen */}
                <ChangeSection title='Artikelgruppen' entries={changeDetailData.articleGroups} />

                {/* Rabatte */}
                <ChangeSection title='Rabatte' entries={changeDetailData.discounts} />

                {/* Zuschläge */}
                <ChangeSection title='Zuschläge' entries={changeDetailData.surcharges} />

                {/* Kalkulations-Zuschläge */}
                <ChangeSection title='Kalkulations-Zuschläge' entries={changeDetailData.calcSurcharges} />

                {/* Zolldaten */}
                <ChangeSection title='Zolldaten' entries={changeDetailData.customs} />
              </div>
            ) : (
              <p className='text-sm text-muted-foreground'>Keine Änderungsdetails verfügbar.</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

ArticleChangeDetailModal.displayName = 'ArticleChangeDetailModal'

export { ArticleChangeDetailModal }
