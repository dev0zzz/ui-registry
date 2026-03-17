'use client'

import { useCallback, useEffect, useImperativeHandle, useMemo, useState, type Ref, type JSX } from 'react'
import { toast } from 'react-toastify'
import { AlertCircle, Ban, Calendar, Clock, Medal, UserPlus } from 'lucide-react'

import { formatDateWithTime } from '@/utilities/date'

import { AlertBox } from '@/components/atomic/molecules/AlertBox'
import { FormField } from '@/components/atomic/molecules/FormField'
import { Alert, AlertDescription, AlertTitle } from '@/components/atomic/atoms/Alert'
import { Badge } from '@/components/atomic/atoms/Badge'
import { Button } from '@/components/atomic/atoms/Button'
import { Card, CardContent } from '@/components/atomic/atoms/Card'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/atomic/atoms/Dialog'
import { Input } from '@/components/atomic/atoms/Input'
import { Label } from '@/components/atomic/atoms/Label'
import { RadioGroup, RadioGroupItem } from '@/components/atomic/atoms/RadioGroup'
import { SpiralSpinner } from '@/components/atomic/atoms/SpiralSpinner'
import { Tabs, TabsList, TabsTrigger } from '@/components/atomic/atoms/Tabs'
import { Textarea } from '@/components/atomic/atoms/Textarea'

import { ContactRetryDrawer } from './ContactRetryDrawer'
import {
  type CampaignFlagModalProps,
  type CampaignFlagModalRef,
  type CampaignFlagTab,
  type ContactRetryDto,
  type OpenModalParams,
  CAMPAIGN_MODAL_TABS,
  CampaignFlagOption,
  getCampaignFlagColor
} from './types'

// ============================================
// Constants
// ============================================

const MAX_CONTACT_RETRIES = 5

// ============================================
// Helper: Flag Icon
// ============================================

function FlagIcon({ flag }: { flag: CampaignFlagOption }): JSX.Element {
  const icons: Record<CampaignFlagOption, JSX.Element> = {
    [CampaignFlagOption.Ignored]: <Ban className='h-5 w-5 text-destructive' />,
    [CampaignFlagOption.Converted]: <Medal className='h-5 w-5 text-success' />,
    [CampaignFlagOption.NoResponse]: <AlertCircle className='h-5 w-5 text-warning' />,
    [CampaignFlagOption.AppointmentBooked]: <Clock className='h-5 w-5 text-primary' />,
    [CampaignFlagOption.PendingAppointment]: <Clock className='h-5 w-5 text-primary' />,
    [CampaignFlagOption.Marked]: <Clock className='h-5 w-5 text-primary' />,
    [CampaignFlagOption.None]: <Clock className='h-5 w-5 text-primary' />
  }
  return icons[flag] ?? icons[CampaignFlagOption.AppointmentBooked]
}

// ============================================
// Helper: Get Visible Tabs
// ============================================

function getVisibleTabs(
  flagData: { flagReason?: CampaignFlagOption } | null | undefined,
  contactRetriesCount: number
): CampaignFlagTab[] {
  if (!flagData && contactRetriesCount > 0) {
    return [CAMPAIGN_MODAL_TABS[0], CAMPAIGN_MODAL_TABS[3]]
  }
  if (flagData?.flagReason === CampaignFlagOption.Ignored) {
    return [CAMPAIGN_MODAL_TABS[3]]
  }
  if (flagData?.flagReason === CampaignFlagOption.AppointmentBooked) {
    return [CAMPAIGN_MODAL_TABS[1], CAMPAIGN_MODAL_TABS[3]]
  }
  if (flagData?.flagReason === CampaignFlagOption.PendingAppointment) {
    return [CAMPAIGN_MODAL_TABS[2], CAMPAIGN_MODAL_TABS[3]]
  }
  if (flagData?.flagReason === CampaignFlagOption.Marked) {
    return [CAMPAIGN_MODAL_TABS[0]]
  }
  if (flagData && flagData.flagReason !== CampaignFlagOption.NoResponse && contactRetriesCount > 0) {
    return CAMPAIGN_MODAL_TABS.filter((tab) => tab.id !== '1')
  }
  return [CAMPAIGN_MODAL_TABS[0]]
}

// ============================================
// Helper: Validate Form
// ============================================

interface ValidationResult {
  isValid: boolean
  error?: string
}

function validateCampaignFlagForm(params: {
  type: 'customer' | 'newCustomer'
  newCustomerId?: string
  reason?: string
  interestAction?: string
  appointmentDate?: string
  needsAppointmentDate: boolean
}): ValidationResult {
  const {
    type,
    newCustomerId,
    reason,
    interestAction,
    appointmentDate,
    needsAppointmentDate: _needsAppointmentDate
  } = params

  if (type === 'newCustomer' && !newCustomerId) {
    return { isValid: false, error: 'Bitte wähle ein Kunde aus' }
  }
  if (!reason) {
    return { isValid: false, error: 'Bitte wähle einen Grund aus' }
  }
  if (reason === 'Interesse' && (!interestAction || interestAction.length === 0)) {
    return { isValid: false, error: 'Bitte wähle eine To-Do aus' }
  }
  if (interestAction === 'Termin gebucht' && !appointmentDate) {
    return { isValid: false, error: 'Bitte wähle ein Datum für den Termin aus' }
  }
  if (appointmentDate) {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    if (new Date(appointmentDate) < today) {
      return { isValid: false, error: 'Das Termindatum darf nicht in der Vergangenheit liegen' }
    }
  }

  return { isValid: true }
}

// ============================================
// Props with Ref
// ============================================

/** Flag data from API */
export interface CampaignFlagData {
  flagReason?: CampaignFlagOption
  reason?: string
  comment?: string
  appointmentDate?: string
  contactRetries?: ContactRetryDto[]
  interestAction?: string
}

/** Extended props for presentational mode */
export interface CampaignFlagModalExtendedProps extends CampaignFlagModalProps {
  ref?: Ref<CampaignFlagModalRef>
  /** Flag data (required - fetching at page level, null = no data yet) */
  flagData: CampaignFlagData | null
  /** Loading state for flag data */
  isLoadingFlag?: boolean
  /** Callback for submit action - parent handles the actual API call */
  onSubmit: (params: {
    customerId?: string
    campaignId: string
    newCustomerId?: string
    flagReason: CampaignFlagOption
    reason: string
    comment: string
    contactRetries: ContactRetryDto[]
    interestAction: string
    appointmentDate: string
  }) => Promise<boolean>
  /** Callback for cancel appointment - parent handles the actual API call */
  onCancelAppointment: (flagId: string) => Promise<boolean>
  /** Callback for customer inquiry - parent handles the actual API call */
  onSendCustomerInquiry: (newCustomerId: string) => Promise<boolean>
  /** Callback to refresh data after success */
  onSuccess?: () => Promise<void>
}

// ============================================
// Main Component
// ============================================

export function CampaignFlagModal({
  type,
  campaignId,
  ref,
  flagData,
  isLoadingFlag: isLoading,
  onSubmit,
  onCancelAppointment,
  onSendCustomerInquiry,
  onSuccess
}: CampaignFlagModalExtendedProps): JSX.Element {
  // === State ===
  const [isOpen, setIsOpen] = useState(false)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<string>(CAMPAIGN_MODAL_TABS[0].id)
  const [reason, setReason] = useState<string>()
  const [interestAction, setInterestAction] = useState<string>()
  const [comment, setComment] = useState<string>('')
  const [appointmentDate, setAppointmentDate] = useState<string>('')
  const [contactRetries, setContactRetries] = useState<ContactRetryDto[]>([])
  const [flagId, setFlagId] = useState<string | undefined>()
  const [customerId, setCustomerId] = useState<string | undefined>()
  const [newCustomerId, setNewCustomerId] = useState<string | undefined>()

  // === Derived State ===
  const activeTabData = useMemo(() => CAMPAIGN_MODAL_TABS.find((tab) => tab.id === activeTab), [activeTab])

  const minimumRetries = CAMPAIGN_MODAL_TABS.find((tab) => tab.reminderCount)?.reminderCount ?? 0
  const delayAfterRemindersInDays =
    CAMPAIGN_MODAL_TABS.find((tab) => tab.delayAfterRemindersInDays)?.delayAfterRemindersInDays ?? 0

  const subOptions = activeTabData?.reasons[reason ?? ''] ?? []
  const needsAppointmentDate = activeTabData?.needsDate || interestAction === 'Termin gebucht'
  const showIgnoreButton = contactRetries.length >= MAX_CONTACT_RETRIES && reason === 'Keine Rückmeldung'
  const showCustomerCreationButton =
    reason === 'Interesse' &&
    flagData?.reason === 'Interesse' &&
    activeTabData?.flag !== CampaignFlagOption.Converted &&
    activeTabData?.flag !== CampaignFlagOption.Ignored

  const canNotBeUpdated = !!flagData && activeTabData?.flag === CampaignFlagOption.Converted
  const visibleTabs = useMemo(() => getVisibleTabs(flagData, contactRetries.length), [flagData, contactRetries.length])

  // === Handlers ===
  const resetState = useCallback((tabId?: string): void => {
    const newTab = CAMPAIGN_MODAL_TABS.find((tab) => tab.id === tabId) ?? CAMPAIGN_MODAL_TABS[0]
    setComment('')
    setFlagId(undefined)
    setReason(undefined)
    setAppointmentDate('')
    setInterestAction('')
    setActiveTab(newTab.id)
  }, [])

  const handleClose = useCallback(() => {
    resetState()
    setContactRetries([])
    setIsOpen(false)
  }, [resetState])

  const handleReset = useCallback(async (): Promise<void> => {
    resetState()
    // Notify parent to refresh data
    if (onSuccess) {
      await onSuccess()
    }
  }, [resetState, onSuccess])

  useImperativeHandle(
    ref,
    () => ({
      open: ({ customerId: cId, newCustomerId: ncId, flagId: fId }: OpenModalParams): void => {
        handleReset()
        setCustomerId(cId)
        setNewCustomerId(ncId)
        setFlagId(fId)
        setIsOpen(true)
      },
      close: handleClose
    }),
    [handleClose, handleReset]
  )

  const handleSubmit = async (directDeactivateCustomer?: boolean): Promise<void> => {
    const validation = validateCampaignFlagForm({
      type,
      newCustomerId,
      reason,
      interestAction,
      appointmentDate,
      needsAppointmentDate
    })

    if (!validation.isValid) {
      toast.error(validation.error)
      return
    }

    const params = {
      customerId,
      campaignId,
      newCustomerId,
      flagReason: directDeactivateCustomer
        ? CampaignFlagOption.Ignored
        : (activeTabData?.flag ?? CampaignFlagOption.None),
      reason: directDeactivateCustomer ? 'Kunde nicht erreicht' : (reason ?? ''),
      comment: comment || '',
      contactRetries,
      interestAction: activeTabData?.flag === CampaignFlagOption.Ignored ? '' : (interestAction ?? ''),
      appointmentDate: appointmentDate ? new Date(appointmentDate).toISOString() : ''
    }

    // Call parent callback - parent handles the actual API call
    const success = await onSubmit(params)

    if (!success) {
      toast.error('Fehler beim Speichern')
      return
    }

    await handleReset()
    toast.success('Erfolgreich gespeichert')
    handleClose()
  }

  const handleAddRetry = (retry: ContactRetryDto): void => {
    setContactRetries((prev) => [...prev, retry])
  }

  const handleChangeTab = (key: string): void => {
    const selectedTab = CAMPAIGN_MODAL_TABS.find((tab) => tab.id === key)
    if (!selectedTab) return

    setActiveTab(key)

    if (flagData) {
      setComment(flagData.comment || '')
      setReason(flagData.reason)
      setAppointmentDate(flagData.appointmentDate || '')
      setContactRetries(flagData.contactRetries ?? [])
      setInterestAction(flagData.interestAction || '')
    } else {
      resetState(key)
    }
  }

  const handleSendCustomerInquiry = async (): Promise<void> => {
    // Call parent callback - parent handles the actual API call
    const success = await onSendCustomerInquiry(newCustomerId ?? '')

    if (!success) {
      toast.error('Fehler beim Beantragen der Kundenanlage')
      return
    }
    toast.info('Kundenanlage beantragt!')
  }

  const handleDirectIgnoreCustomer = async (): Promise<void> => {
    await handleSubmit(true)
    toast.info('Kunde als Ignoriert markiert!')
  }

  const handleCancelAppointment = async (): Promise<void> => {
    if (!flagId) {
      toast.error('Fehler: Keine Flag-ID vorhanden')
      return
    }

    // Call parent callback - parent handles the actual API call
    const success = await onCancelAppointment(flagId)

    if (!success) {
      toast.error('Fehler beim Absagen des Termins')
      return
    }
    await handleReset()
    setIsOpen(false)
    toast.success('Erfolgreich gespeichert')
  }

  // === Effects ===
  useEffect(() => {
    if (flagData) {
      const tabData = CAMPAIGN_MODAL_TABS.find((tab) => tab.flag === flagData.flagReason)
      // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing form state from externally fetched flag data
      setActiveTab(tabData?.id ?? '0')
      setComment(flagData.comment || '')
      setReason(flagData.reason)
      setAppointmentDate(flagData.appointmentDate || '')
      setContactRetries(flagData.contactRetries ?? [])
      setInterestAction(flagData.interestAction || '')
    }
  }, [flagData])

  // === Render ===
  return (
    <>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className='max-w-lg max-h-[90vh] overflow-y-auto'>
          <DialogHeader>
            <DialogTitle>Kunde markieren</DialogTitle>
          </DialogHeader>

          {isLoading ? (
            <div className='flex items-center justify-center h-64'>
              <SpiralSpinner size='xl' />
            </div>
          ) : (
            <div className='space-y-4'>
              {/* Tabs */}
              {visibleTabs.length >= 2 && (
                <Tabs value={activeTab} onValueChange={handleChangeTab}>
                  <TabsList className='w-full'>
                    {visibleTabs.map((tab) => (
                      <TabsTrigger key={tab.id} value={tab.id} className='flex-1'>
                        {tab.title}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </Tabs>
              )}

              {/* Status Alert */}
              {activeTabData && (
                <Alert variant={getCampaignFlagColor(activeTabData.flag)}>
                  <FlagIcon flag={activeTabData.flag} />
                  <AlertTitle>{activeTabData.title}</AlertTitle>
                  <AlertDescription>
                    {typeof activeTabData.body === 'string'
                      ? activeTabData.body.replace('[date]', appointmentDate ? formatDateWithTime(appointmentDate) : '')
                      : activeTabData.body}
                  </AlertDescription>
                </Alert>
              )}

              {/* Contact Retries Card */}
              <Card>
                <CardContent className='pt-4'>
                  <p className='text-sm font-medium mb-2'>Kontaktversuche</p>
                  <div className='space-y-2'>
                    {contactRetries.map((retry, index) => (
                      <div key={retry.id || index} className='flex items-center gap-2 text-sm p-2 bg-muted rounded'>
                        <span className='font-medium'>{index + 1}.</span>
                        <span>{formatDateWithTime(retry.date)}</span>
                        <Badge variant='secondary' size='sm'>
                          {retry.method}
                        </Badge>
                        <span className='text-muted-foreground'>{retry.contactName}</span>
                        <Button variant='ghost' size='sm' className='ml-auto' title='Kontakt erstellen'>
                          <UserPlus className='h-4 w-4' />
                        </Button>
                      </div>
                    ))}

                    {activeTabData?.flag === CampaignFlagOption.NoResponse && (
                      <Button variant='outline' size='sm' className='mt-2' onClick={() => setIsDrawerOpen(true)}>
                        Kontaktversuch hinzufugen
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Minimum Retries Info */}
              {contactRetries.length >= minimumRetries &&
                !showIgnoreButton &&
                activeTabData?.flag === CampaignFlagOption.NoResponse && (
                  <AlertBox
                    variant='warning'
                    description={`Nach ${minimumRetries} Kontaktversuchen ${delayAfterRemindersInDays} Tage warten, dann erneut kontaktieren.`}
                  />
                )}

              {/* Ignore Customer Alert */}
              {showIgnoreButton && (
                <AlertBox
                  variant='warning'
                  description='Der Kunde nach mehreren Versuchen nicht erreichbar. Du kannst den Kunden nun als "Ignoriert" markieren.'
                  action={
                    <Button variant='destructive' size='sm' onClick={handleDirectIgnoreCustomer}>
                      Ignorieren
                    </Button>
                  }
                />
              )}

              {/* Customer Creation Alert */}
              {showCustomerCreationButton && (
                <AlertBox
                  variant='success'
                  description='Der Kunde hat Interesse gezeigt. Du kannst jetzt die Kundenanlage beantragen.'
                  action={
                    <Button variant='default' size='sm' onClick={handleSendCustomerInquiry}>
                      Neukunde anlegen
                    </Button>
                  }
                />
              )}

              {/* Reason Selection */}
              {contactRetries.length > 0 && activeTabData?.reasons && Object.keys(activeTabData.reasons).length > 1 && (
                <FormField label='Grund' required>
                  <RadioGroup
                    value={reason}
                    onValueChange={setReason}
                    disabled={needsAppointmentDate && canNotBeUpdated}
                    className='bg-muted p-3 rounded space-y-2'
                  >
                    {Object.keys(activeTabData.reasons).map((r) => (
                      <div key={r} className='flex items-center space-x-2'>
                        <RadioGroupItem value={r} id={`reason-${r}`} />
                        <Label htmlFor={`reason-${r}`} className='text-sm font-normal cursor-pointer'>
                          {r}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </FormField>
              )}

              {/* To-Do Selection */}
              {subOptions.length > 0 && (
                <FormField label='To-Dos' required>
                  <RadioGroup
                    value={interestAction}
                    onValueChange={setInterestAction}
                    className='bg-muted p-3 rounded space-y-2'
                  >
                    {subOptions.map((action) => (
                      <div key={action} className='flex items-center space-x-2'>
                        <RadioGroupItem value={action} id={`action-${action}`} />
                        <Label htmlFor={`action-${action}`} className='text-sm font-normal cursor-pointer'>
                          {action}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </FormField>
              )}

              {/* Appointment Date */}
              {needsAppointmentDate && activeTabData?.flag !== CampaignFlagOption.Ignored && (
                <FormField label='Termin am' required>
                  <Input
                    type='datetime-local'
                    value={appointmentDate ? appointmentDate.slice(0, 16) : ''}
                    onChange={(e) => setAppointmentDate(new Date(e.target.value).toISOString())}
                    min={new Date().toISOString().slice(0, 16)}
                    endIcon={<Calendar className='h-4 w-4' />}
                  />
                </FormField>
              )}

              {/* Comment */}
              <FormField label='Notiz' optional>
                <Textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  disabled={canNotBeUpdated}
                  rows={3}
                  placeholder='Zusatzliche Notizen...'
                />
              </FormField>
            </div>
          )}

          <DialogFooter className='gap-2'>
            {flagData?.appointmentDate && activeTabData?.flag === CampaignFlagOption.AppointmentBooked && (
              <Button variant='destructive' onClick={handleCancelAppointment}>
                Termin Absagen
              </Button>
            )}
            <Button variant='outline' onClick={handleClose}>
              Schliessen
            </Button>
            {!canNotBeUpdated && <Button onClick={() => handleSubmit()}>Speichern</Button>}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ContactRetryDrawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen} onSave={handleAddRetry} />
    </>
  )
}

export default CampaignFlagModal
