import { COUNTRIES } from '@/utilities/constants/countries'
import { Extension, parsePhoneNumberWithError, parsePhoneNumberFromString } from 'libphonenumber-js'
import { ZodType, z } from 'zod'

export type BaseFormValues = {
  anspAnrede: string
  anspTitel?: string
  anspVorname: string
  anspNachname: string
  anspAbteilung?: string
  anspFunktion?: string
  anspMobilCode?: string
  anspMobil?: string
  anspTelCode?: string
  anspTel?: string
  anspFaxCode?: string
  anspFax?: string
  anspHasEmail: boolean
  anspEmail?: string
}

const getNumberWithExtension = (number: string): string[] => {
  if (number.includes('-')) {
    const parts = number.split('-')
    if (parts.length > 1) {
      return parts
    }
  }
  return [number, '']
}

export const phoneValidation = (code?: string, number?: string): boolean => {
  if (!number || !code) return true
  code = '+' + code
  number = number.replaceAll(' ', '')
  const [numberWithoutExtension, ext] = getNumberWithExtension(number) || [number, '']
  try {
    const phoneNumber = parsePhoneNumberWithError(code + numberWithoutExtension)
    if (ext !== '') {
      const extObject = ext as Extension
      phoneNumber.setExt(extObject)
    }
    return phoneNumber?.isValid() || false
  } catch {
    return false
  }
}

export const baseFormSchema: ZodType<BaseFormValues> = z
  .object({
    anspAnrede: z.string().min(1, { message: 'Anrede ist ein Pflichtfeld' }),
    anspVorname: z.string().or(z.literal('')),
    anspNachname: z.string().or(z.literal('')),
    anspAbteilung: z.string().optional().or(z.literal('')),
    anspTitel: z.string().optional().or(z.literal('')),
    anspMobil: z.string().optional(),
    anspMobilCode: z.string().optional(),
    anspTel: z.string().optional(),
    anspTelCode: z.string().optional(),
    anspFax: z.string().optional(),
    anspFaxCode: z.string().optional(),
    anspHasEmail: z.boolean(),
    anspFunktion: z.string().optional(),
    anspEmail: z
      .optional(z.string().email({ message: 'Ungültige E-Mail-Adresse' }))
      .optional()
      .or(z.literal(''))
  })
  .refine((data) => phoneValidation(data.anspMobilCode, data.anspMobil), {
    message: 'Mobil muss ein gültiges Telefonnummer-Format haben',
    path: ['anspMobil']
  })
  .refine((data) => phoneValidation(data.anspTelCode, data.anspTel), {
    message: 'Telefon muss ein gültiges Telefonnummer-Format haben',
    path: ['anspTel']
  })
  .refine((data) => phoneValidation(data.anspFaxCode, data.anspFax), {
    message: 'Fax muss ein gültiges Telefonnummer-Format haben',
    path: ['anspFax']
  })
  .refine(
    (data) => (data.anspFunktion && data.anspFunktion.length > 0) || (data.anspEmail && data.anspEmail.length > 0),
    {
      message: 'Entweder Funktion oder Email muss angegeben werden',
      path: ['anspFunktion']
    }
  )
  .refine((data) => (data.anspHasEmail ? data.anspEmail && data.anspEmail.length > 0 : true), {
    message: 'Kunde hat Email, aber keine Email-Adresse angegeben',
    path: ['anspEmail']
  })

export const getPhoneNumber = (code?: string, number?: string): string => {
  if (!number || !code) return ''
  code = '+' + code
  const [numberWithoutExtension, ext] = getNumberWithExtension(number) || [number, '']
  const phoneNumber = parsePhoneNumberFromString(code + numberWithoutExtension)
  if (ext !== '' && phoneNumber) {
    const extObject = ext as Extension
    phoneNumber.setExt(extObject)
  }
  return phoneNumber?.formatInternational().replaceAll(' ', '').replaceAll('ext.', '-') ?? ''
}

export const getPhoneNumberObject = (number?: string): { code: string; number: string } => {
  if (!number) return { code: COUNTRIES[0].code, number: '' }
  if (number.startsWith('0')) {
    number = '+43' + number.slice(1)
  }
  const [numberWithoutExtension, ext] = getNumberWithExtension(number) || [number, '']
  const phoneNumber = parsePhoneNumberFromString(numberWithoutExtension)
  if (ext !== '' && phoneNumber) {
    const extObject = ext as Extension
    phoneNumber.setExt(extObject)
  }
  let numberWithExtension = phoneNumber?.nationalNumber as string
  if (ext) {
    numberWithExtension += '-' + ext
  }
  return {
    code: phoneNumber?.countryCallingCode ?? '',
    number: numberWithExtension
  }
}
