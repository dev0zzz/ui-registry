import { ZodType, z } from 'zod'

export type AddressFormValues = {
  anspUseCustomAddress: boolean
  anspFirma: string
  anspStrasse: string
  anspPlz: string
  anspOrt: string
}

export const addressFormSchema: ZodType<AddressFormValues> = z.object({
  anspUseCustomAddress: z.boolean(),
  anspFirma: z.string().min(1, 'Bitte geben Sie einen Firmennamen ein'),
  anspStrasse: z.string().min(1, 'Bitte geben Sie eine Straße ein'),
  anspPlz: z.string().min(1, 'Bitte geben Sie gültige PLZ ein'),
  anspOrt: z.string().min(1, 'Bitte geben Sie eine Stadt ein')
})
