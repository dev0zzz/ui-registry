import { ZodType, z } from 'zod'
import type { ContactServiceType } from '@/api/dtos/contactService'

export type CatalogsAndServicesFormValues = {
  Softcover: number
  Hardcover: number
  Tophit: number
  Arbeitschutz: number
  Hebezeug: number
  Spanabhebung: number
  Makita: number
  Munk: number
  Rau: number
  Service: number
  Zerspanung: number
  Custom1: number
  Custom2: number
  Custom3: number
  Custom1Name: string
  Custom2Name: string
  Custom3Name: string

  Catalog: boolean
  Flyer: boolean
  HebeTech: boolean
  Kalibrieren: boolean
  Drehmomentprüfung: boolean
  PSA: boolean
  Elektrogeräte: boolean
  CT: boolean
  Automaten: boolean
  WebShop: boolean
}

export const SERVICE_TYPES: ContactServiceType[] = [
  'Catalog',
  'Flyer',
  'HebeTech',
  'Kalibrieren',
  'Drehmomentprüfung',
  'PSA',
  'Elektrogeräte',
  'CT',
  'Automaten',
  'WebShop'
]

export const catalogsAndServicesFormSchema: ZodType<CatalogsAndServicesFormValues> = z.object({
  Softcover: z.number().int().min(0),
  Hardcover: z.number().int().min(0),
  Tophit: z.number().int().min(0),
  Arbeitschutz: z.number().int().min(0),
  Hebezeug: z.number().int().min(0),
  Spanabhebung: z.number().int().min(0),
  Makita: z.number().int().min(0),
  Munk: z.number().int().min(0),
  Rau: z.number().int().min(0),
  Service: z.number().int().min(0),
  Zerspanung: z.number().int().min(0),
  Custom1: z.number().int().min(0),
  Custom2: z.number().int().min(0),
  Custom3: z.number().int().min(0),
  Custom1Name: z.string().min(0),
  Custom2Name: z.string().min(0),
  Custom3Name: z.string().min(0),
  Catalog: z.boolean(),
  Flyer: z.boolean(),
  HebeTech: z.boolean(),
  Kalibrieren: z.boolean(),
  Drehmomentprüfung: z.boolean(),
  PSA: z.boolean(),
  Elektrogeräte: z.boolean(),
  CT: z.boolean(),
  Automaten: z.boolean(),
  WebShop: z.boolean()
})
