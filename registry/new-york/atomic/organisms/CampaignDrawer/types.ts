import { z } from 'zod'
import type { TypedKeyValue } from '@/utilities/baseFormValues'
import type { CampaignDto } from '@/api/dtos/campaignDto'
import type { PrintMediaDto } from '@/api/data-contracts'

// ============================================
// Audience Types
// ============================================

export type AudienceType = 'existing' | 'new' | 'reactivation'

export const AUDIENCE_OPTIONS: TypedKeyValue<AudienceType>[] = [
  { key: 'existing', value: 'Bestandskunden' },
  { key: 'new', value: 'Neukunden' },
  { key: 'reactivation', value: 'Reaktivierung' }
]

// ============================================
// Campaign Filter Types
// ============================================

export type CampaignFilterType = 'productsOrFamilies' | 'services' | 'media' | 'webshop' | 'externalMarketing'

export const CAMPAIGN_FILTER_OPTIONS: TypedKeyValue<CampaignFilterType>[] = [
  { key: 'media', value: 'Medienkampagne' },
  { key: 'productsOrFamilies', value: 'Produkt(e) oder Produktfamilie(n)' },
  { key: 'services', value: 'Dienstleistungen' },
  { key: 'webshop', value: 'Webshop' },
  { key: 'externalMarketing', value: 'Externe Marketingkampagne' }
]

// ============================================
// Services Options
// ============================================

export const SERVICE_OPTIONS: TypedKeyValue<string>[] = [
  { key: 'Wartung', value: 'Wartung' },
  { key: 'Reparatur', value: 'Reparatur' },
  { key: 'Installation', value: 'Installation' },
  { key: 'Beratung', value: 'Beratung' },
  { key: 'Schulung', value: 'Schulung' }
]

// ============================================
// State Options (Bundesländer)
// ============================================

export const STATE_OPTIONS: TypedKeyValue<string>[] = [
  { key: 'Wien', value: 'Wien' },
  { key: 'Niederösterreich', value: 'Niederösterreich' },
  { key: 'Oberösterreich', value: 'Oberösterreich' },
  { key: 'Steiermark', value: 'Steiermark' },
  { key: 'Tirol', value: 'Tirol' },
  { key: 'Kärnten', value: 'Kärnten' },
  { key: 'Salzburg', value: 'Salzburg' },
  { key: 'Vorarlberg', value: 'Vorarlberg' },
  { key: 'Burgenland', value: 'Burgenland' }
]

// ============================================
// Form Schema
// ============================================

export const campaignFormSchema = z.object({
  name: z.string().min(1, 'Titel ist erforderlich'),
  description: z.string().min(1, 'Beschreibung ist erforderlich'),
  startDate: z.string().min(1, 'Startdatum ist erforderlich'),
  endDate: z.string().optional().or(z.literal('')),
  targetAudience: z.string().min(1, 'Zielgruppe ist erforderlich'),
  targetBranches: z.array(z.string()).optional(),
  giftCode: z.string().optional().or(z.literal('')),
  renewable: z.boolean().optional(),
  productsOrFamilies: z.array(z.string()).optional(),
  services: z.array(z.string()).optional(),
  printMedias: z.array(z.string()).optional(),
  inactiveSinceMonths: z.number().optional(),
  includeCompanyGroups: z.boolean().optional(),
  includeUnkownBranches: z.boolean().optional(),
  includeCustomersNoSales: z.boolean().optional(),
  states: z.array(z.string()).optional(),
  externTargetBranches: z.array(z.string()).optional(),
  maxCustomerPerAdmCount: z.number().optional(),
  useEbiNrs: z.boolean().optional(),
  ebiNrs: z.string().optional().or(z.literal(''))
})

export type CampaignFormData = z.infer<typeof campaignFormSchema>

// ============================================
// Props Types
// ============================================

export interface CampaignDrawerProps {
  /** @deprecated Use controlled props instead. Ref for imperative open/close methods */
  ref?: React.Ref<CampaignDrawerRef>
  /** Whether drawer is open */
  open?: boolean
  /** Called when open state changes */
  onOpenChange?: (open: boolean) => void
  /** Campaign to edit (undefined = create mode) */
  campaign?: CampaignDto | null
  /** Is loading campaign data */
  isLoadingCampaign?: boolean

  // === Data Props (from Page) ===
  /** Branches for existing customers */
  branches?: TypedKeyValue<string>[]
  /** Is loading branches */
  isLoadingBranches?: boolean
  /** Branches for new customers */
  newCustomerBranches?: TypedKeyValue<string>[]
  /** Is loading new customer branches */
  isLoadingNewCustomerBranches?: boolean
  /** Gift codes */
  giftCodes?: TypedKeyValue<string>[]
  /** Is loading gift codes */
  isLoadingGiftCodes?: boolean
  /** Print media options */
  printMedia?: PrintMediaDto[]
  /** Is loading print media */
  isLoadingPrintMedia?: boolean

  // === Callbacks ===
  /** Called when form is submitted */
  onSubmit?: (data: CampaignFormData, campaignId?: string) => Promise<void>
  /** Called when drawer is closed */
  onClose?: () => void
}

/** @deprecated Use controlled props instead */
export interface CampaignDrawerRef {
  open: (id?: string) => void
  close: () => void
}
