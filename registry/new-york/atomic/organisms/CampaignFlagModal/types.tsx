import type { ReactNode } from 'react'
import type { UserDtoSimple } from '@/api/dtos'
import type { TypedKeyValue } from '@/utilities/baseFormValues'

// ============================================
// Re-export base types from campaign.types.ts
// ============================================
import {
  type ContactMethod,
  type ContactRetryDto as BaseContactRetryDto,
  CampaignFlagOption,
  type CampaignFlagOptionString
} from '@/types/campaign.types'

export { CampaignFlagOption }
export type { ContactMethod, CampaignFlagOptionString }

// ============================================
// Contact Retry Types (extended for modal)
// ============================================

export const CONTACT_METHODS: TypedKeyValue<ContactMethod>[] = [
  { key: 'phone', value: 'Telefon' },
  { key: 'email', value: 'E-Mail' },
  { key: 'inPerson', value: 'Persönlich' },
  { key: 'whatsApp', value: 'WhatsApp' },
  { key: 'other', value: 'Sonstiges' }
]

// Extended ContactRetryDto with additional fields for the modal
export interface ContactRetryDto extends BaseContactRetryDto {
  contactName: string
  phone?: string
  email?: string
}

export const createEmptyContactRetry = (): ContactRetryDto => ({
  id: '',
  date: new Date().toISOString(),
  method: undefined,
  comment: '',
  newCustomerId: '',
  campaignId: '',
  updatedBy: {} as UserDtoSimple,
  lastUpdatedAt: new Date().toISOString().split('T')[0],
  contactName: ''
})

// ============================================
// Tab Configuration
// ============================================

export interface CampaignFlagTab {
  id: string
  flag: CampaignFlagOption
  title: string
  body: ReactNode
  reasons: Record<string, string[]>
  months: number[]
  reminderCount?: number
  delayAfterRemindersInDays?: number
  needsDate?: boolean
}

export const CAMPAIGN_MODAL_TABS: CampaignFlagTab[] = [
  {
    id: '0',
    flag: CampaignFlagOption.NoResponse,
    title: 'Offen',
    body: (
      <ul className='list-disc list-inside space-y-1 text-sm'>
        <li>
          <strong>Kunde nicht erreicht?</strong> Mindestens 3 Kontaktversuche dokumentieren, danach 1 Woche Pause,
          anschließend erneut versuchen.
        </li>
        <li>
          <strong>Kunde zeigt Interesse?</strong> → Ziel: Vor-Ort-Termin vereinbaren. Bei Bedarf Infomaterial anbieten.
        </li>
      </ul>
    ),
    reasons: {
      'Nicht erreicht': [],
      Interesse: ['Mail schicken', 'Telefonische Beratung', 'Termininteresse', 'Termin gebucht']
    },
    reminderCount: 3,
    delayAfterRemindersInDays: 7,
    months: [0]
  },
  {
    id: '1',
    flag: CampaignFlagOption.AppointmentBooked,
    title: 'Kundentermin',
    body: 'Der Kundentermin am [date]Uhr wurde fixiert und in den Outlook-Kalender von IDM und ADM eingetragen.',
    reasons: { 'Termin gebucht': [] },
    months: [0],
    needsDate: true
  },
  {
    id: '2',
    flag: CampaignFlagOption.PendingAppointment,
    title: 'Kundentermin',
    body: 'IDM meldet Terminwunsch an ADM, Termin wird gebucht & eingetragen.',
    reasons: { 'Termin gebucht': [] },
    months: [0],
    needsDate: true
  },
  {
    id: '3',
    flag: CampaignFlagOption.Ignored,
    title: 'Kein Potenzial',
    body: 'Absage mit passendem Grund eintragen.',
    months: [6],
    reasons: {
      'Kunde nicht erreicht': [],
      'Kein Interesse': [],
      'Kauft beim Mitbewerber': [],
      'Nutzt anderen Kanal / andere Lösung': [],
      Insolvent: [],
      'Geschäft eingestellt': []
    }
  }
]

// ============================================
// Modal Props
// ============================================

export interface CampaignFlagModalProps {
  /** Type of customer */
  type: 'customer' | 'newCustomer'
  /** Campaign ID */
  campaignId: string
  /** Customer ID (for existing customers) */
  customerId?: string
  /** New customer ID (for new customers) */
  newCustomerId?: string
}

export interface OpenModalParams {
  newCustomerId?: string
  flagId?: string
  customerId?: string
}

export interface CampaignFlagModalRef {
  open: (params: OpenModalParams) => void
  close: () => void
}

// ============================================
// Helper Functions
// ============================================

export const getCampaignFlagOptionName = (option: CampaignFlagOption): string => {
  switch (option) {
    case CampaignFlagOption.Converted:
      return 'Konvertiert'
    case CampaignFlagOption.AppointmentBooked:
      return 'Termin'
    case CampaignFlagOption.PendingAppointment:
      return 'Termin offen'
    case CampaignFlagOption.Marked:
      return 'Markiert'
    case CampaignFlagOption.Ignored:
      return 'Kein Potenzial'
    case CampaignFlagOption.NoResponse:
      return 'Offen'
    default:
      return 'Unbearbeitet'
  }
}

export type FlagColorVariant = 'default' | 'destructive' | 'success' | 'warning' | 'info'

export const getCampaignFlagColor = (flag: CampaignFlagOption): FlagColorVariant => {
  switch (flag) {
    case CampaignFlagOption.Converted:
      return 'success'
    case CampaignFlagOption.Marked:
    case CampaignFlagOption.AppointmentBooked:
      return 'default'
    case CampaignFlagOption.Ignored:
    case CampaignFlagOption.None:
      return 'destructive'
    default:
      return 'warning'
  }
}
