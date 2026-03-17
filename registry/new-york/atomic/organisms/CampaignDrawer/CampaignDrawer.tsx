'use client'

import { useEffect, useImperativeHandle, useState } from 'react'
import { FormProvider, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { addMonths } from 'date-fns'

import { AUDIENCE_LIST } from '@/api/services/campaign.service'
import { formatDate, formattedRequestDate } from '@/utilities/date'

import { AlertBox } from '@/components/atomic/molecules/AlertBox'
import { FormField } from '@/components/atomic/molecules/FormField'
import { SelectField } from '@/components/atomic/molecules/SelectField'
import { SwitchField } from '@/components/atomic/molecules/SwitchField'
import { Button } from '@/components/atomic/atoms/Button'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle
} from '@/components/atomic/atoms/Drawer'
import { Input } from '@/components/atomic/atoms/Input'
import { Spinner } from '@/components/atomic/atoms/Spinner'
import { Textarea } from '@/components/atomic/atoms/Textarea'

import {
  AUDIENCE_OPTIONS,
  CAMPAIGN_FILTER_OPTIONS,
  campaignFormSchema,
  SERVICE_OPTIONS,
  STATE_OPTIONS,
  type CampaignDrawerProps,
  type CampaignFilterType,
  type CampaignFormData
} from './types'

// ============================================
// Component
// ============================================

/**
 * CampaignDrawer - Form drawer for creating/editing campaigns
 *
 * Presentational component - data fetching belongs in the parent page.
 *
 * @example
 * ```tsx
 * // In page.tsx
 * const { data: branches } = useQuery({ queryKey: ['branches'], queryFn: ... })
 *
 * <CampaignDrawer
 *   open={drawerOpen}
 *   onOpenChange={setDrawerOpen}
 *   campaign={selectedCampaign}
 *   branches={branches}
 *   onSubmit={handleSubmit}
 * />
 * ```
 */
export function CampaignDrawer({
  ref,
  open: controlledOpen,
  onOpenChange,
  campaign,
  isLoadingCampaign,
  branches = [],
  isLoadingBranches,
  newCustomerBranches = [],
  isLoadingNewCustomerBranches,
  giftCodes = [],
  isLoadingGiftCodes,
  printMedia = [],
  isLoadingPrintMedia,
  onSubmit,
  onClose
}: CampaignDrawerProps) {
  // Internal state for uncontrolled mode (backwards compatibility)
  const [internalOpen, setInternalOpen] = useState(false)
  const [internalCampaignId, setInternalCampaignId] = useState<string | undefined>()
  const [selectedCampaignFilter, setSelectedCampaignFilter] = useState<CampaignFilterType>()
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Use controlled or internal state
  const isOpen = controlledOpen ?? internalOpen
  const setIsOpen = onOpenChange ?? setInternalOpen
  const campaignId = campaign?.id ?? internalCampaignId

  // Form setup
  const methods = useForm<CampaignFormData>({
    resolver: zodResolver(campaignFormSchema),
    defaultValues: {
      name: '',
      description: '',
      startDate: new Date().toISOString().split('T')[0],
      endDate: addMonths(new Date(), 1).toISOString().split('T')[0],
      targetAudience: 'existing',
      targetBranches: [],
      giftCode: '',
      renewable: false,
      includeUnkownBranches: false,
      includeCustomersNoSales: false,
      productsOrFamilies: [],
      inactiveSinceMonths: 0,
      includeCompanyGroups: false,
      printMedias: [],
      states: [],
      externTargetBranches: [],
      maxCustomerPerAdmCount: 0,
      useEbiNrs: false,
      ebiNrs: ''
    }
  })

  const watchedFields = useWatch({ control: methods.control })

  // Derived state
  const printMediaOptions = printMedia
    .filter((pm) => pm.id && pm.title && pm.startDate && pm.endDate)
    .map((pm) => ({
      value: pm.id!,
      label: `${pm.title} ${formatDate(pm.startDate!)}-${formatDate(pm.endDate!)}`
    }))

  const isEditMode = !!campaignId
  const isNewCustomer = watchedFields.targetAudience === 'new'
  const isExistingCustomer = watchedFields.targetAudience === 'existing'
  const isReactivation = watchedFields.targetAudience === 'reactivation'
  const showBranchWarning = (watchedFields.targetBranches?.length ?? 0) === 0 && !!selectedCampaignFilter
  const showDirectBranchInfo = (watchedFields.targetBranches?.length ?? 0) > 0 && !!selectedCampaignFilter
  const isGiftCodeRequired = selectedCampaignFilter === 'webshop'
  const includeCustomersTitle =
    (watchedFields.inactiveSinceMonths ?? 0) > 0
      ? 'Inkludiere Kunden die nie gekauft haben'
      : 'Kunden die nie gekauft haben'

  // ============================================
  // Handlers
  // ============================================

  const handleClose = (): void => {
    methods.reset()
    setSelectedCampaignFilter(undefined)
    setInternalCampaignId(undefined)
    setIsOpen(false)
    onClose?.()
  }

  const handleSubmit = async (data: CampaignFormData): Promise<void> => {
    if (isGiftCodeRequired && !data.giftCode) {
      methods.setError('giftCode', { message: 'Gutschein ist erforderlich' })
      return
    }

    setIsSubmitting(true)
    try {
      await onSubmit?.(data, campaignId)
      handleClose()
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCampaignFilterChange = (value: string): void => {
    setSelectedCampaignFilter(value as CampaignFilterType)
    methods.setValue('productsOrFamilies', [])
    methods.setValue('services', [])
    methods.setValue('printMedias', [])
    methods.setValue('inactiveSinceMonths', undefined)
    methods.setValue('includeCustomersNoSales', false)
    methods.clearErrors()
  }

  // ============================================
  // Imperative Handle (backwards compatibility)
  // ============================================

  useImperativeHandle(ref, () => ({
    open: (id?: string): void => {
      setInternalCampaignId(id)
      setInternalOpen(true)
    },
    close: handleClose
  }))

  // ============================================
  // Effects
  // ============================================

  // Sync print media dates
  useEffect(() => {
    if (selectedCampaignFilter === 'media' && (watchedFields.printMedias?.length ?? 0) > 0) {
      const selectedPm = printMedia.find((pm) => pm.id === watchedFields.printMedias?.[0])
      if (selectedPm?.endDate && selectedPm?.startDate) {
        methods.setValue('endDate', formattedRequestDate(new Date(selectedPm.endDate)))
        methods.setValue('startDate', formattedRequestDate(new Date(selectedPm.startDate)))
      }
    }
  }, [selectedCampaignFilter, watchedFields.printMedias, methods, printMedia])

  // Load campaign data for edit mode
  useEffect(() => {
    if (campaign) {
      methods.reset({
        name: campaign.name,
        description: campaign.description || '',
        startDate: formattedRequestDate(new Date(campaign.startDate)),
        endDate: campaign.endDate ? formattedRequestDate(new Date(campaign.endDate)) : '',
        targetAudience: AUDIENCE_LIST.find((a) => a.value === campaign.targetAudience)?.key || 'existing',
        targetBranches: campaign.targetBranches ?? [],
        giftCode: campaign.giftCode ?? '',
        renewable: campaign.renewable ?? false,
        states: campaign.states ?? [],
        productsOrFamilies: campaign.productsOrFamilies ?? [],
        services: campaign.services ?? [],
        printMedias: campaign.printMedias ?? [],
        inactiveSinceMonths: campaign.inactiveSinceMonths ?? 0,
        includeCompanyGroups: campaign.includeCompanyGroups ?? false,
        includeUnkownBranches: campaign.includeUnkownBranches ?? false,
        includeCustomersNoSales: campaign.includeCustomersNoSales ?? false,
        externTargetBranches: campaign.externTargetBranches ?? [],
        maxCustomerPerAdmCount: campaign.maxCustomerPerAdmCount ?? 0,
        ebiNrs: campaign.ebiNrs ?? '',
        useEbiNrs: campaign.useEbiNrs ?? false
      })
    }
  }, [campaign, methods])

  // Auto-set inactiveSinceMonths for reactivation
  useEffect(() => {
    if (watchedFields.targetAudience === 'reactivation' && (watchedFields.inactiveSinceMonths ?? 0) === 0) {
      methods.setValue('inactiveSinceMonths', 6)
    }
  }, [watchedFields.targetAudience, watchedFields.inactiveSinceMonths, methods])

  // ============================================
  // Render
  // ============================================

  return (
    <Drawer open={isOpen} onOpenChange={setIsOpen}>
      <DrawerContent className='max-h-[95vh]'>
        <DrawerHeader>
          <DrawerTitle>Kampagne {isEditMode ? 'bearbeiten' : 'erstellen'}</DrawerTitle>
        </DrawerHeader>

        {isLoadingCampaign ? (
          <div className='flex items-center justify-center py-12 px-4'>
            <Spinner size='lg' />
          </div>
        ) : (
          <FormProvider {...methods}>
            <form onSubmit={methods.handleSubmit(handleSubmit)} className='flex flex-col h-full'>
              <div className='flex-1 overflow-y-auto px-4 py-2 space-y-4'>
                {/* Name */}
                <FormField label='Name' required error={methods.formState.errors.name?.message}>
                  <Input {...methods.register('name')} variant={methods.formState.errors.name ? 'error' : 'default'} />
                </FormField>

                {/* Description */}
                <FormField label='Beschreibung' required error={methods.formState.errors.description?.message}>
                  <Textarea {...methods.register('description')} rows={3} />
                </FormField>

                {/* Date Range */}
                <div className='grid grid-cols-2 gap-4'>
                  <FormField label='Startdatum' required>
                    <Input type='date' {...methods.register('startDate')} />
                  </FormField>
                  <FormField label='Enddatum'>
                    <Input type='date' {...methods.register('endDate')} />
                  </FormField>
                </div>

                {/* Audience & Gift Code */}
                <div className='grid grid-cols-2 gap-4'>
                  {!isEditMode && (
                    <SelectField
                      label='Audience'
                      required
                      value={watchedFields.targetAudience || 'existing'}
                      onValueChange={(value) => methods.setValue('targetAudience', value)}
                      options={AUDIENCE_OPTIONS.map((opt) => ({
                        value: opt.key,
                        label: opt.value
                      }))}
                    />
                  )}
                  <SelectField
                    label='Gutscheine'
                    required={isGiftCodeRequired}
                    loading={isLoadingGiftCodes}
                    placeholder='Gutschein wählen'
                    value={watchedFields.giftCode || ''}
                    onValueChange={(value) => methods.setValue('giftCode', value)}
                    options={giftCodes.map((code) => ({
                      value: code.key,
                      label: code.value
                    }))}
                  />
                </div>

                {/* Conditional Fields for Create Mode */}
                {!isEditMode && (
                  <>
                    {/* New Customer: EBI Option */}
                    {isNewCustomer && (
                      <SwitchField
                        label='Nutze EBI Nummer'
                        checked={watchedFields.useEbiNrs || false}
                        onCheckedChange={(checked) => methods.setValue('useEbiNrs', checked)}
                      />
                    )}

                    {/* Include Company Groups */}
                    {!watchedFields.useEbiNrs && (
                      <SwitchField
                        label='Inkludiere Konzernkunden'
                        checked={watchedFields.includeCompanyGroups || false}
                        onCheckedChange={(checked) => methods.setValue('includeCompanyGroups', checked)}
                      />
                    )}

                    {/* Existing Customer Fields */}
                    {isExistingCustomer && (
                      <>
                        {/* Branches */}
                        <SelectField
                          label='Branche'
                          loading={isLoadingBranches}
                          placeholder='Branche wählen'
                          value={watchedFields.targetBranches?.[0] || ''}
                          onValueChange={(value) => methods.setValue('targetBranches', value ? [value] : [])}
                          options={branches.map((branch) => ({
                            value: branch.key,
                            label: branch.value
                          }))}
                        />

                        {/* Include Unknown Branches */}
                        {(watchedFields.targetBranches?.length ?? 0) >= 1 && (
                          <SwitchField
                            label='Inkludiere unbekannte Branchen'
                            checked={watchedFields.includeUnkownBranches || false}
                            onCheckedChange={(checked) => methods.setValue('includeUnkownBranches', checked)}
                          />
                        )}

                        {/* Campaign Filter */}
                        <SelectField
                          label='Erweiterte Kampagnenfilter'
                          placeholder='Bitte auswählen'
                          value={selectedCampaignFilter || ''}
                          onValueChange={handleCampaignFilterChange}
                          options={CAMPAIGN_FILTER_OPTIONS.map((opt) => ({
                            value: opt.key,
                            label: opt.value
                          }))}
                        />

                        {/* Inactive Since & Include No Sales */}
                        {(selectedCampaignFilter === 'productsOrFamilies' || selectedCampaignFilter === 'media') && (
                          <>
                            <FormField label='Kunde kauft nicht mehr seit (Monate)'>
                              <Input
                                type='number'
                                {...methods.register('inactiveSinceMonths', { valueAsNumber: true })}
                              />
                            </FormField>
                            <SwitchField
                              label={includeCustomersTitle}
                              checked={watchedFields.includeCustomersNoSales || false}
                              onCheckedChange={(checked) => methods.setValue('includeCustomersNoSales', checked)}
                            />
                          </>
                        )}

                        {/* Products/Families */}
                        {selectedCampaignFilter === 'productsOrFamilies' && (
                          <FormField label='Produkt(e) oder Produktfamilie(n)'>
                            <Input
                              placeholder='Kommagetrennt eingeben'
                              onChange={(e) =>
                                methods.setValue(
                                  'productsOrFamilies',
                                  e.target.value.split(',').map((s) => s.trim())
                                )
                              }
                            />
                          </FormField>
                        )}

                        {/* Services */}
                        {selectedCampaignFilter === 'services' && (
                          <SelectField
                            label='Dienstleistungen'
                            placeholder='Dienstleistung wählen'
                            value={watchedFields.services?.[0] || ''}
                            onValueChange={(value) => methods.setValue('services', value ? [value] : [])}
                            options={SERVICE_OPTIONS.map((opt) => ({
                              value: opt.key,
                              label: opt.value
                            }))}
                          />
                        )}

                        {/* Media Campaign */}
                        {selectedCampaignFilter === 'media' && (
                          <SelectField
                            label='Medienkampagne'
                            loading={isLoadingPrintMedia}
                            placeholder='Medienkampagne wählen'
                            value={watchedFields.printMedias?.[0] || ''}
                            onValueChange={(value) => methods.setValue('printMedias', value ? [value] : [])}
                            options={printMediaOptions}
                          />
                        )}
                      </>
                    )}

                    {/* New Customer Fields */}
                    {isNewCustomer && (
                      <>
                        {watchedFields.useEbiNrs ? (
                          <FormField label='EBI Nummern'>
                            <Textarea
                              {...methods.register('ebiNrs')}
                              placeholder='Excel Spalte kopieren und hier einfügen oder mit "," oder ";" trennen'
                              rows={4}
                            />
                          </FormField>
                        ) : (
                          <>
                            {/* External Branches */}
                            <SelectField
                              label='Branche'
                              loading={isLoadingNewCustomerBranches}
                              placeholder='Branche wählen'
                              value={watchedFields.externTargetBranches?.[0] || ''}
                              onValueChange={(value) => methods.setValue('externTargetBranches', value ? [value] : [])}
                              options={newCustomerBranches.map((branch) => ({
                                value: branch.key,
                                label: branch.value
                              }))}
                            />

                            {/* States */}
                            <SelectField
                              label='Bundesländer'
                              placeholder='Bundesland wählen'
                              value={watchedFields.states?.[0] || ''}
                              onValueChange={(value) => methods.setValue('states', value ? [value] : [])}
                              options={STATE_OPTIONS.map((opt) => ({
                                value: opt.key,
                                label: opt.value
                              }))}
                            />

                            {/* Max Customer per ADM */}
                            <FormField label='Maximale Kundenanzahl pro ADM'>
                              <Input
                                type='number'
                                {...methods.register('maxCustomerPerAdmCount', { valueAsNumber: true })}
                              />
                            </FormField>
                          </>
                        )}

                        {/* Print Media for New Customers */}
                        <SelectField
                          label='Versendete Printmedien'
                          loading={isLoadingPrintMedia}
                          placeholder='Printmedien wählen'
                          value={watchedFields.printMedias?.[0] || ''}
                          onValueChange={(value) => methods.setValue('printMedias', value ? [value] : [])}
                          options={printMediaOptions}
                        />
                      </>
                    )}

                    {/* Reactivation Fields */}
                    {isReactivation && (
                      <FormField label='Kunde kauft nicht mehr seit (Monate)'>
                        <Input type='number' {...methods.register('inactiveSinceMonths', { valueAsNumber: true })} />
                      </FormField>
                    )}

                    {/* Info Alerts */}
                    {showDirectBranchInfo && (
                      <AlertBox
                        variant='info'
                        title='Direkte Branchauswahl'
                        description='Fügt automatisch alle Kunden der gewählten Branche zur Kampagne hinzu.'
                      />
                    )}

                    {showBranchWarning && (
                      <AlertBox
                        variant='info'
                        title='Kampagnenfilter'
                        description='Wenn Sie einen Kampagnenfilter auswählen und keine Branche ausgewählt ist, werden nur jene Kunden zur Kampagne hinzugefügt, die den ausgewählten Kriterien entsprechen.'
                      />
                    )}
                  </>
                )}
              </div>

              <DrawerFooter>
                <DrawerClose asChild>
                  <Button variant='outline' onClick={handleClose}>
                    Schließen
                  </Button>
                </DrawerClose>
                <Button type='submit' disabled={isSubmitting}>
                  {isSubmitting ? 'Speichert...' : 'Speichern'}
                </Button>
              </DrawerFooter>
            </form>
          </FormProvider>
        )}
      </DrawerContent>
    </Drawer>
  )
}

CampaignDrawer.displayName = 'CampaignDrawer'

export default CampaignDrawer
