/**
 * @deprecated Use CustomerNotesCardWithData from organisms instead.
 * This molecule contained business logic and has been moved to organisms.
 *
 * Migration:
 * - import { CustomerNotesCardWithData } from '@/components/atomic/organisms/CustomerNotesCardWithData'
 * - Replace <CustomerNotesCard> with <CustomerNotesCardWithData>
 *
 * The API is identical, just the import path changes.
 */

// Re-export from organism for backwards compatibility
export {
  CustomerNotesCardWithData as CustomerNotesCard,
  type CustomerNotesCardWithDataProps as CustomerNotesCardProps,
  type CustomerNoteData
} from '@/components/atomic/organisms/CustomerNotesCardWithData'
