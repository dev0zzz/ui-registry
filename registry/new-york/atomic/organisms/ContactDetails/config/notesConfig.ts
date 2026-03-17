import { ZodType, z } from 'zod'

export type NoteFormValues = {
  anspComment?: string
}

export const noteFormSchema: ZodType<NoteFormValues> = z.object({
  anspComment: z.string().optional().or(z.literal(''))
})
