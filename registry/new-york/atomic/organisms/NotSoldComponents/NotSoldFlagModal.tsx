'use client'

import * as React from 'react'
import { CheckCircle2, XCircle, MessageSquare } from 'lucide-react'

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription
} from '@/components/atomic/atoms/Dialog'
import { Button } from '@/components/atomic/atoms/Button'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/atomic/atoms/Tabs'
import { RadioGroup, RadioGroupItem } from '@/components/atomic/atoms/RadioGroup'
import { Alert, AlertDescription } from '@/components/atomic/atoms/Alert'
import { Textarea } from '@/components/atomic/atoms/Textarea'
import { Label } from '@/components/atomic/atoms/Label'
import { Avatar, AvatarFallback } from '@/components/atomic/atoms/Avatar'
import { SpiralSpinner } from '@/components/atomic/atoms/SpiralSpinner'
import { CustomerProductFlagOption } from '@/api/dtos/customerFlagDto'

import { FLAG_TABS, type FlagTabConfig, type UseNotSoldFlagModalReturn } from './useNotSoldFlagModal'

export interface NotSoldFlagModalProps {
  /** Modal open state */
  open: boolean
  /** Callback when open state changes */
  onOpenChange: (open: boolean) => void
  /** Modal hook return values */
  modalState: UseNotSoldFlagModalReturn
}

function getTabIcon(flag: CustomerProductFlagOption): React.ReactNode {
  switch (flag) {
    case CustomerProductFlagOption.Ignored:
      return <XCircle className='h-4 w-4 text-destructive' />
    case CustomerProductFlagOption.Flagged:
      return <CheckCircle2 className='h-4 w-4 text-success' />
    default:
      return <MessageSquare className='h-4 w-4 text-primary' />
  }
}

function getAlertVariant(flag: CustomerProductFlagOption): 'default' | 'destructive' {
  switch (flag) {
    case CustomerProductFlagOption.Ignored:
      return 'destructive'
    default:
      return 'default'
  }
}

export function NotSoldFlagModal({ open, onOpenChange, modalState }: NotSoldFlagModalProps): React.JSX.Element {
  const {
    selectedRow,
    activeTab,
    selectedReason,
    setSelectedReason,
    selectedMonths,
    setSelectedMonths,
    comment,
    setComment,
    endDate,
    existingFlag,
    isLoadingFlag,
    handleTabChange,
    handleSubmit,
    handleDelete,
    isSubmitting,
    isDeleting
  } = modalState

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      modalState.closeModal()
    }
    onOpenChange(newOpen)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className='sm:max-w-[500px]'>
        <DialogHeader>
          <DialogTitle>Produkt markieren</DialogTitle>
          <DialogDescription>
            {selectedRow ? `${selectedRow.productName} für Kunde ${selectedRow.customerName}` : 'Produkt auswählen'}
          </DialogDescription>
        </DialogHeader>

        <div className='space-y-4 py-4'>
          {/* Flag Type Tabs */}
          <Tabs value={activeTab} onValueChange={handleTabChange}>
            <TabsList className='w-full'>
              {FLAG_TABS.map((tab) => (
                <TabsTrigger key={tab.id} value={tab.id} className='flex-1'>
                  {tab.title}
                </TabsTrigger>
              ))}
            </TabsList>

            {FLAG_TABS.map((tab) => (
              <TabsContent key={tab.id} value={tab.id} className='space-y-4'>
                <FlagTabContent
                  tab={tab}
                  selectedReason={selectedReason}
                  setSelectedReason={setSelectedReason}
                  selectedMonths={selectedMonths}
                  setSelectedMonths={setSelectedMonths}
                  endDate={endDate}
                />
              </TabsContent>
            ))}
          </Tabs>

          {/* Comment */}
          <div className='space-y-2'>
            <Label htmlFor='comment'>Notiz (optional)</Label>
            <Textarea
              id='comment'
              placeholder='Zusätzliche Notizen...'
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
            />
          </div>

          {/* Last edited info */}
          {isLoadingFlag && (
            <div className='flex items-center justify-center h-12'>
              <SpiralSpinner size='default' />
            </div>
          )}

          {existingFlag?.lastUpdatedAt && existingFlag?.updatedBy && (
            <div className='rounded-md bg-muted p-3'>
              <p className='text-sm text-muted-foreground mb-2'>Zuletzt bearbeitet von:</p>
              <div className='flex items-center gap-3'>
                <Avatar className='h-8 w-8'>
                  <AvatarFallback className='text-xs'>{getInitials(existingFlag.updatedBy.fullName)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className='text-sm font-medium'>{existingFlag.updatedBy.fullName}</p>
                  <p className='text-xs text-muted-foreground'>am {existingFlag.lastUpdatedAt.split('T')[0]}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className='gap-2 sm:gap-0'>
          {existingFlag && (
            <Button
              variant='destructive'
              onClick={handleDelete}
              disabled={isDeleting || isSubmitting}
              className='sm:mr-auto'
            >
              {isDeleting ? 'Lösche...' : 'Löschen'}
            </Button>
          )}
          <Button variant='outline' onClick={() => handleOpenChange(false)} disabled={isSubmitting}>
            Abbrechen
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting || isDeleting}>
            {isSubmitting ? 'Speichere...' : 'Speichern'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function getInitials(fullName: string | undefined): string {
  if (!fullName) return ''
  return fullName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
}

interface FlagTabContentProps {
  tab: FlagTabConfig
  selectedReason: string
  setSelectedReason: (reason: string) => void
  selectedMonths: number
  setSelectedMonths: (months: number) => void
  endDate: string | undefined
}

function FlagTabContent({
  tab,
  selectedReason,
  setSelectedReason,
  selectedMonths,
  setSelectedMonths,
  endDate
}: FlagTabContentProps): React.JSX.Element {
  return (
    <>
      {/* Description Alert */}
      <Alert variant={getAlertVariant(tab.flag)}>
        <div className='flex items-start gap-2'>
          {getTabIcon(tab.flag)}
          <AlertDescription>{tab.description}</AlertDescription>
        </div>
      </Alert>

      {/* Months Selection (if multiple options) */}
      {tab.months.length > 1 && (
        <div className='rounded-md bg-muted p-3 space-y-2'>
          <Label>Dauer</Label>
          <RadioGroup value={selectedMonths.toString()} onValueChange={(value) => setSelectedMonths(Number(value))}>
            {tab.months.map((month) => (
              <div key={month} className='flex items-center space-x-2'>
                <RadioGroupItem value={month.toString()} id={`month-${month}`} />
                <Label htmlFor={`month-${month}`} className='font-normal cursor-pointer'>
                  {month} Monate
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>
      )}

      {/* End Date Display */}
      {endDate && (
        <p className='text-sm text-muted-foreground'>
          Markierung bis: <span className='font-medium'>{endDate.split('T')[0]}</span>
        </p>
      )}

      {/* Reason Selection */}
      <div className='rounded-md bg-muted p-3 space-y-2'>
        <Label>Grund</Label>
        <RadioGroup value={selectedReason} onValueChange={setSelectedReason}>
          {tab.reasons.map((reason) => (
            <div key={reason} className='flex items-center space-x-2'>
              <RadioGroupItem value={reason} id={`reason-${reason}`} />
              <Label htmlFor={`reason-${reason}`} className='font-normal cursor-pointer'>
                {reason}
              </Label>
            </div>
          ))}
        </RadioGroup>
      </div>
    </>
  )
}
