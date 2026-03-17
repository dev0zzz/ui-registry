'use client'

import * as React from 'react'
import { useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Eye, Flag, Users, Star, Mail, Phone, Smartphone, Loader2, Settings, Plus, Check, X } from 'lucide-react'

import { CampaignDto } from '@/api/dtos/campaignDto'
import { gridService } from '@/api/services/grid.service'
import { useCustomerContacts } from '@/hooks/requests/useCustomerContacts'
import type { ContactServiceType } from '@/api/dtos/contactService'
import type { ContactServiceRequest } from '@/api/services/customerContactsNew.service'

import {
  DataGrid,
  useDataGridQueryFetch,
  useUnifiedSearchGrid,
  createGridAdapter,
  createGridAdapterConfig,
  getPresetDefaultFilters,
  getPresetEntityDetection,
  presetAllowsFreeTextSearch,
  type DataGridColumn,
  type DataGridAction,
  type DataGridFilter,
  type GridFetchFn
} from '@/components/atomic/organisms/DataGrid'
import { Badge } from '@/components/atomic/atoms/Badge'
import { CampaignFlagBadge } from '@/components/atomic/molecules/CampaignFlagBadge'
import { Button } from '@/components/atomic/atoms/Button'
import { Input } from '@/components/atomic/atoms/Input'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/atomic/atoms/Accordion'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/atomic/atoms/Sheet'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/atomic/atoms/Dialog'
import { Switch } from '@/components/atomic/atoms/Switch'
import { Label } from '@/components/atomic/atoms/Label'
import { Select } from '@/components/atomic/atoms/Select'
import {
  CampaignFlagModal,
  type CampaignFlagModalRef,
  type CampaignFlagData,
  type ContactRetryDto,
  type CampaignFlagOption
} from '@/components/atomic/organisms/CampaignFlagModal'

// Contact creation form type
export interface ContactCreateForm {
  salutation: string
  firstname: string
  lastname: string
  department: string
  position: string
  phone: string
  mobile: string
  email: string
  isFavorite: boolean
}

// Flag submit params type
export interface FlagSubmitParams {
  customerId?: string
  campaignId: string
  newCustomerId?: string
  flagReason: CampaignFlagOption
  reason: string
  comment: string
  contactRetries: ContactRetryDto[]
  interestAction: string
  appointmentDate: string
}

export interface CampaignCustomersGridProps {
  campaign: CampaignDto

  // Flag data (required - provided by parent)
  flagData: CampaignFlagData | null
  flagLoading: boolean
  onCurrentFlagIdChange: (id: string | undefined) => void
  onFlagSubmit: (params: FlagSubmitParams) => Promise<boolean>
  onFlagSuccess: () => Promise<void>
  onCancelAppointment: (flagId: string) => Promise<boolean>
  onSendCustomerInquiry: (newCustomerId: string) => Promise<boolean>

  // Services mutation (required - provided by parent)
  onUpdateServices: (contactId: string, services: ContactServiceRequest) => void
  isUpdatingServices: boolean

  // Create contact mutation (required - provided by parent)
  onCreateContact: (customerId: string, isNewCustomer: boolean, data: ContactCreateForm, onSuccess: () => void) => void
  isCreatingContact: boolean
}

/** Maps to CampaignCustomerGridDto from backend */
interface CampaignCustomerRow {
  id: string
  customerName?: string
  customerShortName?: string
  adm?: string
  idm?: string
  region?: string
  salesGroup?: string
  street?: string
  postalCode?: string
  city?: string
  flagReason?: string
  reason?: string
  flagId?: string
  appointmentDate?: string
  contactsCount?: number
  offerCount?: number
  contractCount?: number
  grossIncome?: number
  comment?: string
  updatedByName?: string
  updatedAt?: string
}

// Service type configuration
const SERVICE_TYPES: { type: ContactServiceType; label: string }[] = [
  { type: 'Catalog', label: 'Katalog' },
  { type: 'Flyer', label: 'Aussender' },
  { type: 'HebeTech', label: 'Hebezeug' },
  { type: 'Kalibrieren', label: 'Kalibrieren' },
  { type: 'Drehmomentprüfung', label: 'Drehmomentprüfung' },
  { type: 'PSA', label: 'PSA' },
  { type: 'Elektrogeräte', label: 'Elektrogeräte' },
  { type: 'CT', label: 'CHECK+TRACK' },
  { type: 'Automaten', label: 'Automaten' },
  { type: 'WebShop', label: 'Webshop' }
]

// Default services state
const getDefaultServicesState = (): ContactServiceRequest => ({
  Catalog: false,
  Flyer: false,
  HebeTech: false,
  Kalibrieren: false,
  Drehmomentprüfung: false,
  PSA: false,
  Elektrogeräte: false,
  CT: false,
  Automaten: false,
  WebShop: false
})

const campaignCustomerFilters: DataGridFilter[] = [
  {
    id: 'flagStatus',
    field: 'flagStatus',
    label: 'Status',
    type: 'select',
    options: [
      { value: 'Alle', label: 'Alle' },
      { value: 'Unbearbeitet', label: 'Unbearbeitet' },
      { value: 'Markiert', label: 'Markiert' },
      { value: 'Konvertiert', label: 'Konvertiert' },
      { value: 'Termin', label: 'Termin' },
      { value: 'Kein Potenzial', label: 'Kein Potenzial' }
    ]
  },
  {
    id: 'showAll',
    field: 'showAll',
    label: 'Alle anzeigen',
    type: 'checkbox'
  }
]

function createCampaignCustomerColumns(options?: {
  actions?: DataGridAction<CampaignCustomerRow>[]
  isNewCustomer?: boolean
  onContactsClick?: (row: CampaignCustomerRow) => void
}): DataGridColumn<CampaignCustomerRow>[] {
  const columns: DataGridColumn<CampaignCustomerRow>[] = [
    {
      field: 'id',
      header: options?.isNewCustomer ? 'Neukunde' : 'Kunden-Nr.',
      type: 'copyable',
      minWidth: 100
    },
    {
      field: 'customerName',
      header: 'Kundenname',
      type: 'text',
      minWidth: 200
    },
    {
      field: 'street',
      header: 'Adresse',
      type: 'text',
      minWidth: 150
    },
    {
      field: 'postalCode',
      header: 'PLZ',
      type: 'text',
      minWidth: 80
    },
    {
      field: 'city',
      header: 'Stadt',
      type: 'text',
      minWidth: 120
    },
    {
      field: 'adm',
      header: 'ADM',
      type: 'employeePopover',
      width: 80
    },
    {
      field: 'idm',
      header: 'IDM',
      type: 'employeePopover',
      width: 80
    },
    {
      field: 'flagReason',
      header: 'Status',
      minWidth: 120,
      render: (_value, row) => <CampaignFlagBadge flag={row.flagReason} />
    },
    {
      field: 'reason',
      header: 'Statusdetail',
      type: 'text',
      minWidth: 150
    },
    {
      field: 'appointmentDate',
      header: 'Termin',
      type: 'date',
      minWidth: 120
    }
  ]

  // Add contacts column with badge button if callback provided
  if (options?.onContactsClick) {
    columns.push({
      field: 'contactsCount',
      header: 'Kontakte',
      minWidth: 100,
      render: (_value, row) => {
        const count = row.contactsCount ?? 0
        return (
          <Button variant='ghost' size='sm' className='gap-1' onClick={() => options.onContactsClick?.(row)}>
            <Users className='h-4 w-4' />
            {count > 0 && (
              <Badge variant='secondary' size='sm'>
                {count}
              </Badge>
            )}
          </Button>
        )
      }
    })
  }

  if (options?.actions?.length) {
    columns.push({
      field: 'actions' as keyof CampaignCustomerRow,
      header: '',
      type: 'actions',
      actions: options.actions,
      minWidth: 80,
      pinned: 'right'
    })
  }

  return columns
}

export function CampaignCustomersGrid({
  campaign,
  // Flag data from parent (required)
  flagData,
  flagLoading,
  onCurrentFlagIdChange,
  onFlagSubmit,
  onFlagSuccess,
  onCancelAppointment,
  onSendCustomerInquiry,
  // Services mutation from parent (required)
  onUpdateServices,
  isUpdatingServices,
  // Create contact mutation from parent (required)
  onCreateContact,
  isCreatingContact
}: CampaignCustomersGridProps): React.JSX.Element {
  const router = useRouter()
  const isNewCustomerCampaign = campaign.targetAudience === 'Neukunde'
  const flagModalRef = useRef<CampaignFlagModalRef>(null)
  const presetName = isNewCustomerCampaign ? 'newCustomers' : 'campaignCustomers'

  // Handle flag modal success - delegate to parent and clear current flag
  const handleFlagSuccess = async () => {
    await onFlagSuccess()
    onCurrentFlagIdChange(undefined)
  }

  // Contact sheet state
  const [contactSheetOpen, setContactSheetOpen] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState<CampaignCustomerRow | null>(null)
  const [contactSearchText, setContactSearchText] = useState('')
  const [isBeforeFirstPaint, setIsBeforeFirstPaint] = useState(true)

  // Services dialog state
  const [servicesDialogOpen, setServicesDialogOpen] = useState(false)
  const [selectedContact, setSelectedContact] = useState<{ id: string; name: string } | null>(null)
  const [servicesState, setServicesState] = useState<ContactServiceRequest>(getDefaultServicesState())

  // Create contact dialog state
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [createForm, setCreateForm] = useState({
    salutation: '',
    firstname: '',
    lastname: '',
    department: '',
    position: '',
    phone: '',
    mobile: '',
    email: '',
    isFavorite: false
  })

  // Fetch contacts when sheet opens
  const customerType = isNewCustomerCampaign ? 'newCustomer' : 'existingCustomer'
  const {
    info: contacts,
    isLoading: contactsLoading,
    error: contactsError
  } = useCustomerContacts(contactSheetOpen ? selectedCustomer?.id : undefined, customerType)

  // Filter contacts by search
  const filteredContacts = contacts?.filter((c) => c.name.toLowerCase().includes(contactSearchText.toLowerCase())) ?? []

  // FIX: Mark first paint as complete after initial render cycle
  // Double RAF garantiert dass mindestens ein Paint-Zyklus abgeschlossen ist
  React.useEffect(() => {
    let cancelled = false
    const frame = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!cancelled) {
          setIsBeforeFirstPaint(false)
        }
      })
    })
    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
    }
  }, [])

  // Handler for updating services - delegates to parent
  const handleUpdateServices = (contactId: string, services: ContactServiceRequest) => {
    onUpdateServices(contactId, services)
    setServicesDialogOpen(false)
  }

  // Reset create contact form
  const resetCreateForm = () => {
    setCreateDialogOpen(false)
    setCreateForm({
      salutation: '',
      firstname: '',
      lastname: '',
      department: '',
      position: '',
      phone: '',
      mobile: '',
      email: '',
      isFavorite: false
    })
  }

  // Handler for creating contact - delegates to parent
  const handleCreateContact = (data: ContactCreateForm) => {
    if (selectedCustomer) {
      onCreateContact(selectedCustomer.id, isNewCustomerCampaign, data, resetCreateForm)
    }
  }

  // Open services dialog with contact data
  const handleEditServices = (contact: {
    id: string
    name: string
    services: Array<{ type: ContactServiceType; enabled: boolean }>
  }) => {
    setSelectedContact({ id: contact.id, name: contact.name })
    const newState = getDefaultServicesState()
    contact.services.forEach((s) => {
      if (s.type in newState) {
        newState[s.type as keyof ContactServiceRequest] = s.enabled
      }
    })
    setServicesState(newState)
    setServicesDialogOpen(true)
  }

  // Helper for contact subtitle
  const getContactSubtitle = (dept?: string, func?: string): string => {
    if (dept && func) return `${dept}, ${func}`
    return dept || func || 'Keine Abteilung'
  }

  // Create fetcher with preset
  const fetcher = useMemo((): GridFetchFn<CampaignCustomerRow> => {
    // Use type assertion since both services return compatible data for our CampaignCustomerRow
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const service = (isNewCustomerCampaign ? gridService.newCustomers : gridService.campaignCustomers) as any
    return createGridAdapter(
      service,
      createGridAdapterConfig(presetName, {
        staticFilters: {
          campaignId: campaign.id,
          status: 'Aktiv', // Backend requires status to return customer data
          ignoreAccessFilter: true, // Required to bypass ADM/IDM access filtering
          searchText: '' // CampaignCustomers backend requires searchText in every request
        },
        defaultFilters: {
          dateFrom: campaign.startDate?.split('T')[0] ?? '',
          dateTo: campaign.endDate?.split('T')[0] ?? ''
        }
      })
    ) as GridFetchFn<CampaignCustomerRow>
  }, [campaign.id, campaign.startDate, campaign.endDate, isNewCustomerCampaign, presetName])

  // Grid actions
  const actions = useMemo<DataGridAction<CampaignCustomerRow>[]>(
    () => [
      {
        icon: Eye,
        label: 'Kunde anzeigen',
        onClick: (row) => {
          if (isNewCustomerCampaign) {
            // TODO: Navigate to new customer detail page when available
          } else {
            router.push(`/info/customer/${row.id}`)
          }
        }
      },
      {
        icon: Flag,
        label: 'Markieren',
        onClick: (row) => {
          // Set flagId to trigger data fetching in parent
          onCurrentFlagIdChange(row.flagId)
          flagModalRef.current?.open({
            customerId: isNewCustomerCampaign ? undefined : row.id,
            newCustomerId: isNewCustomerCampaign ? row.id : undefined,
            flagId: row.flagId
          })
        }
      }
    ],
    [router, isNewCustomerCampaign, onCurrentFlagIdChange]
  )

  // Handle contacts click
  const handleContactsClick = (row: CampaignCustomerRow) => {
    setSelectedCustomer(row)
    setContactSheetOpen(true)
  }

  // Create columns
  /* eslint-disable react-hooks/refs -- actions contain refs only accessed in onClick handlers, not during render */
  const columns = useMemo(
    () =>
      createCampaignCustomerColumns({
        actions,
        isNewCustomer: isNewCustomerCampaign,
        onContactsClick: handleContactsClick
      }),
    [actions, isNewCustomerCampaign]
  )
  /* eslint-enable react-hooks/refs */

  // Fetch hook with preset defaults
  const gridData = useDataGridQueryFetch<CampaignCustomerRow>({
    fetchData: fetcher,
    initialPageSize: 100,
    initialFilters: getPresetDefaultFilters(presetName),
    autoFetch: !!campaign.id,
    gridId: `campaign-customers-${campaign.id}`
  })

  // Entity detection setup for UnifiedSearch
  const entityDetection = getPresetEntityDetection(presetName)
  const allowFreeText = presetAllowsFreeTextSearch(presetName)

  const { searchFilters, handleFiltersChange, handleSearchSubmit, entityDetectionEnabled, lastDetectionResult } =
    useUnifiedSearchGrid({
      filterValues: gridData.filterValues,
      setFilterValues: gridData.setFilterValues,
      searchValue: gridData.searchValue,
      setSearchValue: gridData.setSearchValue,
      filterableEntities: entityDetection.filterableEntities,
      preferredEntity: entityDetection.preferredEntity,
      entityFilterMapping: entityDetection.entityFilterMapping,
      allowFreeTextFallback: allowFreeText
    })

  return (
    <div className='flex flex-col h-full'>
      <DataGrid<CampaignCustomerRow>
        columns={columns}
        data={gridData.data}
        isLoading={gridData.isLoading}
        hasFetchedOnce={gridData.hasFetchedOnce}
        error={gridData.error}
        // Pagination
        paginated
        page={gridData.page}
        pageSize={gridData.pageSize}
        totalItems={gridData.totalItems}
        onPageChange={gridData.setPage}
        onPageSizeChange={gridData.setPageSize}
        // Sorting
        sortable
        sortState={gridData.sortState}
        onSortChange={gridData.setSortState}
        // Filter Sidebar
        filterSidebar={{
          filters: campaignCustomerFilters,
          values: gridData.filterValues,
          onChange: gridData.setFilterValues,
          title: 'Kunden filtern'
        }}
        // UnifiedSearch with Entity Detection
        unifiedSearch={{
          preset: presetName,
          placeholder: isNewCustomerCampaign ? 'Suchen (ADM, IDM, Text)...' : 'Suchen (Kunde, ADM, IDM)...',
          filters: searchFilters,
          onFiltersChange: handleFiltersChange,
          onSearchSubmit: handleSearchSubmit,
          entityDetectionEnabled,
          lastDetectionResult
        }}
        searchValue={gridData.searchValue}
        onSearchChange={gridData.setSearchValue}
        // Features
        columnToggle
        exportable
        // Empty state
        emptyMessage={
          isNewCustomerCampaign
            ? 'Keine Neukunden in dieser Kampagne gefunden'
            : 'Keine Kunden in dieser Kampagne gefunden'
        }
      />

      {/* Flag Modal */}
      <CampaignFlagModal
        ref={flagModalRef}
        type={isNewCustomerCampaign ? 'newCustomer' : 'customer'}
        campaignId={campaign.id}
        flagData={flagData ?? null}
        isLoadingFlag={flagLoading}
        onSubmit={onFlagSubmit}
        onCancelAppointment={onCancelAppointment}
        onSendCustomerInquiry={onSendCustomerInquiry}
        onSuccess={handleFlagSuccess}
      />

      {/* Contacts Sheet */}
      <Sheet
        open={contactSheetOpen}
        onOpenChange={(open) => {
          setContactSheetOpen(open)
          if (!open) setContactSearchText('')
        }}
      >
        <SheetContent side='right' size='default' className='flex flex-col'>
          <SheetHeader>
            <div className='flex items-center justify-between'>
              <SheetTitle>Kundenkontakte</SheetTitle>
              <Button size='sm' onClick={() => setCreateDialogOpen(true)}>
                <Plus className='h-4 w-4 mr-1' />
                Neuer Kontakt
              </Button>
            </div>
            <p className='text-sm text-muted-foreground'>
              {selectedCustomer?.customerName} ({selectedCustomer?.id})
            </p>
          </SheetHeader>

          <div className='flex-1 overflow-y-auto p-4 space-y-4'>
            {/* Search */}
            <Input
              placeholder='Kontakt suchen...'
              value={contactSearchText}
              onChange={(e) => setContactSearchText(e.target.value)}
              isClearable
              onClear={() => setContactSearchText('')}
            />

            {/* Loading */}
            {contactsLoading && (
              <div className='flex items-center justify-center py-8'>
                <Loader2 className='h-6 w-6 animate-spin text-muted-foreground' />
              </div>
            )}

            {/* Error */}
            {contactsError && <p className='text-destructive text-sm'>Fehler beim Laden der Kontakte</p>}

            {/* Contacts List */}
            {!contactsLoading && filteredContacts.length > 0 && (
              <Accordion type='single' collapsible variant='separated'>
                {filteredContacts.map((contact) => (
                  <AccordionItem key={contact.id} value={contact.id}>
                    <AccordionTrigger className='py-2 hover:no-underline'>
                      <div className='flex items-center gap-2 text-left'>
                        {contact.isFavorite && <Star className='h-4 w-4 text-warning fill-warning flex-shrink-0' />}
                        <div>
                          <div className='font-medium'>{contact.name}</div>
                          <div className='text-xs text-muted-foreground'>
                            {getContactSubtitle(contact.department, contact.function)}
                          </div>
                        </div>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className='space-y-3 pl-6 pb-2'>
                        {/* Contact Info */}
                        <div className='space-y-2'>
                          {contact.email && (
                            <a
                              href={`mailto:${contact.email}`}
                              className='flex items-center gap-2 text-sm text-primary hover:underline'
                            >
                              <Mail className='h-4 w-4' />
                              {contact.email}
                            </a>
                          )}
                          {contact.phone && (
                            <a
                              href={`tel:${contact.phone}`}
                              className='flex items-center gap-2 text-sm text-primary hover:underline'
                            >
                              <Phone className='h-4 w-4' />
                              {contact.phone}
                            </a>
                          )}
                          {contact.mobile && (
                            <a
                              href={`tel:${contact.mobile}`}
                              className='flex items-center gap-2 text-sm text-primary hover:underline'
                            >
                              <Smartphone className='h-4 w-4' />
                              {contact.mobile}
                            </a>
                          )}
                          {!contact.email && !contact.phone && !contact.mobile && (
                            <p className='text-sm text-muted-foreground'>Keine Kontaktdaten</p>
                          )}
                        </div>

                        {/* Services/Interests Accordion */}
                        <Accordion type='single' collapsible className='mt-2'>
                          <AccordionItem value='services' className='border rounded-md'>
                            <AccordionTrigger className='py-2 px-3 text-sm hover:no-underline'>
                              Kunde hat Interesse an...
                            </AccordionTrigger>
                            <AccordionContent className='px-3 pb-3'>
                              <div className='space-y-2'>
                                {SERVICE_TYPES.map((service) => {
                                  const contactService = contact.services?.find((s) => s.type === service.type)
                                  const isEnabled = contactService?.enabled ?? false
                                  return (
                                    <div key={service.type} className='flex items-center justify-between text-sm'>
                                      <span>{service.label}</span>
                                      {isEnabled ? (
                                        <Check className='h-4 w-4 text-success' />
                                      ) : (
                                        <X className='h-4 w-4 text-muted-foreground' />
                                      )}
                                    </div>
                                  )
                                })}
                                <Button
                                  variant='outline'
                                  size='sm'
                                  className='w-full mt-2'
                                  onClick={() => handleEditServices(contact)}
                                >
                                  <Settings className='h-4 w-4 mr-1' />
                                  Bearbeiten
                                </Button>
                              </div>
                            </AccordionContent>
                          </AccordionItem>
                        </Accordion>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            )}

            {/* Empty State */}
            {!contactsLoading && !contactsError && filteredContacts.length === 0 && !isBeforeFirstPaint && (
              <p className='text-muted-foreground text-sm py-4'>
                {contactSearchText ? 'Keine Kontakte gefunden' : 'Noch keine Kontakte vorhanden'}
              </p>
            )}
          </div>

          <SheetFooter className='border-t pt-4'>
            <Button variant='outline' onClick={() => setContactSheetOpen(false)}>
              Schließen
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Edit Services Dialog (only for new customers) */}
      <Dialog open={servicesDialogOpen} onOpenChange={setServicesDialogOpen}>
        <DialogContent className='max-w-md'>
          <DialogHeader>
            <DialogTitle>Interessen bearbeiten</DialogTitle>
            <p className='text-sm text-muted-foreground'>{selectedContact?.name}</p>
          </DialogHeader>

          <div className='space-y-4 py-4'>
            {SERVICE_TYPES.map((service) => (
              <div key={service.type} className='flex items-center justify-between'>
                <Label htmlFor={`service-${service.type}`} className='cursor-pointer'>
                  {service.label}
                </Label>
                <Switch
                  id={`service-${service.type}`}
                  checked={servicesState[service.type as keyof ContactServiceRequest]}
                  onCheckedChange={(checked) =>
                    setServicesState((prev) => ({
                      ...prev,
                      [service.type]: checked
                    }))
                  }
                />
              </div>
            ))}
          </div>

          <DialogFooter>
            <Button variant='outline' onClick={() => setServicesDialogOpen(false)}>
              Abbrechen
            </Button>
            <Button
              onClick={() => {
                if (selectedContact) {
                  handleUpdateServices(selectedContact.id, servicesState)
                }
              }}
              disabled={isUpdatingServices}
            >
              {isUpdatingServices ? (
                <Loader2 className='h-4 w-4 animate-spin mr-1' />
              ) : (
                <Check className='h-4 w-4 mr-1' />
              )}
              Speichern
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Contact Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className='max-w-md'>
          <DialogHeader>
            <DialogTitle>Neuer Kontakt</DialogTitle>
            <p className='text-sm text-muted-foreground'>
              {selectedCustomer?.customerName} ({selectedCustomer?.id})
            </p>
          </DialogHeader>

          <div className='space-y-4 py-4'>
            <div className='space-y-2'>
              <Label htmlFor='salutation'>Anrede</Label>
              <Select
                value={createForm.salutation}
                onValueChange={(value) => setCreateForm((prev) => ({ ...prev, salutation: value }))}
                placeholder='Anrede wählen'
                options={[
                  { value: 'Herr', label: 'Herr' },
                  { value: 'Frau', label: 'Frau' }
                ]}
              />
            </div>

            <div className='grid grid-cols-2 gap-4'>
              <div className='space-y-2'>
                <Label htmlFor='firstname'>Vorname</Label>
                <Input
                  id='firstname'
                  value={createForm.firstname}
                  onChange={(e) => setCreateForm((prev) => ({ ...prev, firstname: e.target.value }))}
                />
              </div>
              <div className='space-y-2'>
                <Label htmlFor='lastname'>Nachname *</Label>
                <Input
                  id='lastname'
                  value={createForm.lastname}
                  onChange={(e) => setCreateForm((prev) => ({ ...prev, lastname: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div className='grid grid-cols-2 gap-4'>
              <div className='space-y-2'>
                <Label htmlFor='department'>Abteilung</Label>
                <Input
                  id='department'
                  value={createForm.department}
                  onChange={(e) => setCreateForm((prev) => ({ ...prev, department: e.target.value }))}
                />
              </div>
              <div className='space-y-2'>
                <Label htmlFor='position'>Funktion</Label>
                <Input
                  id='position'
                  value={createForm.position}
                  onChange={(e) => setCreateForm((prev) => ({ ...prev, position: e.target.value }))}
                />
              </div>
            </div>

            <div className='space-y-2'>
              <Label htmlFor='email'>E-Mail</Label>
              <Input
                id='email'
                type='email'
                value={createForm.email}
                onChange={(e) => setCreateForm((prev) => ({ ...prev, email: e.target.value }))}
              />
            </div>

            <div className='grid grid-cols-2 gap-4'>
              <div className='space-y-2'>
                <Label htmlFor='phone'>Telefon</Label>
                <Input
                  id='phone'
                  type='tel'
                  value={createForm.phone}
                  onChange={(e) => setCreateForm((prev) => ({ ...prev, phone: e.target.value }))}
                />
              </div>
              <div className='space-y-2'>
                <Label htmlFor='mobile'>Mobil</Label>
                <Input
                  id='mobile'
                  type='tel'
                  value={createForm.mobile}
                  onChange={(e) => setCreateForm((prev) => ({ ...prev, mobile: e.target.value }))}
                />
              </div>
            </div>

            <div className='flex items-center justify-between'>
              <Label htmlFor='isFavorite' className='cursor-pointer'>
                Als Favorit markieren
              </Label>
              <Switch
                id='isFavorite'
                checked={createForm.isFavorite}
                onCheckedChange={(checked) => setCreateForm((prev) => ({ ...prev, isFavorite: checked }))}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant='outline' onClick={() => setCreateDialogOpen(false)}>
              Abbrechen
            </Button>
            <Button
              onClick={() => handleCreateContact(createForm)}
              disabled={isCreatingContact || !createForm.lastname}
            >
              {isCreatingContact ? (
                <Loader2 className='h-4 w-4 animate-spin mr-1' />
              ) : (
                <Plus className='h-4 w-4 mr-1' />
              )}
              Kontakt erstellen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default CampaignCustomersGrid
