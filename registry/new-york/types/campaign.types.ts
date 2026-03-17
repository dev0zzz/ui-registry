import { UserDtoSimple } from '@/api/dtos'

export type NewCustmerPrefix = 'Schober' | 'Herold'

export type ContactMethod = 'phone' | 'email' | 'inPerson' | 'whatsApp' | 'other'

export type ContactRetryDto = {
  id: string
  date: string
  method?: ContactMethod
  comment?: string
  newCustomerId: string
  campaignId: string
  updatedBy: UserDtoSimple
  lastUpdatedAt: string
  contactName: string
  phone?: string
  email?: string
}

export enum CampaignFlagOption {
  None = 0,
  Marked = 1,
  Converted = 2,
  AppointmentBooked = 3,
  PendingAppointment = 4,
  NoResponse = 7,
  Ignored = 9
}

export type CampaignFlagOptionString =
  | 'Unbearbeitet'
  | 'Markiert'
  | 'Konvertiert'
  | 'Termin'
  | 'Termin stattgefunden'
  | 'Termin offen'
  | 'Offen'
  | 'Kein Potenzial'
