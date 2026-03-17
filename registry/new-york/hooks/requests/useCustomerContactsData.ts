'use client'

import { useCallback } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'

import { customerContactsService } from '@/api/services/customerContacts.service'
import { QUERY_KEYS } from '@/models/queryKeyTypes'
import type { SpiAnsprechpartner, SpiAnsprechpartnerShortDto } from '@/api/dtos/spiAnsprechPerson'
import type { ContactsQueryParams } from '@/components/atomic/organisms/ContactsList'

// ============================================
// Types
// ============================================

export interface UseCustomerContactsDataResult {
  // Contacts list
  contacts: SpiAnsprechpartnerShortDto[]
  isContactsLoading: boolean

  // Selected contact detail
  contactDetail: SpiAnsprechpartner | undefined
  isContactDetailLoading: boolean

  // Mutations
  saveContact: (contact: SpiAnsprechpartner) => Promise<boolean>
  createContact: (contact: SpiAnsprechpartner) => Promise<{ success: boolean; id?: string }>
  refreshContacts: () => void
  refreshContactDetail: () => void
}

export interface UseCustomerContactsDataOptions {
  customerId: string
  selectedContactId: number | null
  queryParams: ContactsQueryParams
}

// ============================================
// Hook
// ============================================

/**
 * Hook for customer contacts data fetching and mutations.
 *
 * This hook encapsulates all data fetching logic for customer contacts,
 * allowing the page to orchestrate data while templates remain presentational.
 *
 * @example
 * ```tsx
 * const {
 *   contacts,
 *   contactDetail,
 *   saveContact,
 *   createContact,
 * } = useCustomerContactsData({
 *   customerId: '123456',
 *   selectedContactId: 1,
 *   queryParams: { searchText: '', ... }
 * })
 * ```
 */
export function useCustomerContactsData({
  customerId,
  selectedContactId,
  queryParams
}: UseCustomerContactsDataOptions): UseCustomerContactsDataResult {
  const queryClient = useQueryClient()

  // Data fetching for ContactsList
  const { data: contacts = [], isLoading: isContactsLoading } = useQuery<SpiAnsprechpartnerShortDto[]>({
    queryKey: [QUERY_KEYS.CONTACT.ALL, customerId, queryParams],
    queryFn: async () => {
      const response = await customerContactsService.getAllByCustomerId({
        id: customerId,
        searchText: queryParams.searchText,
        selectedFilter: queryParams.selectedFilter,
        selectedSortBy: queryParams.selectedSortBy,
        sortDirection: queryParams.sortDirection,
        showOnlyFavorites: queryParams.showOnlyFavorites
      })
      if (!response.data.success) {
        toast.error(response.data.message)
        return []
      }
      return response.data.data
    },
    enabled: !!customerId
  })

  // Data fetching for ContactDetails
  const { data: contactDetail, isLoading: isContactDetailLoading } = useQuery<SpiAnsprechpartner>({
    queryKey: [QUERY_KEYS.CONTACT.DETAIL, selectedContactId],
    queryFn: async () => {
      const response = await customerContactsService.get(selectedContactId?.toString() ?? '')
      if (!response.data.success) {
        toast.error(response.data.message)
      }
      return response.data.data
    },
    enabled: !!selectedContactId
  })

  // Mutation: Save contact
  const saveContact = useCallback(async (contact: SpiAnsprechpartner): Promise<boolean> => {
    const result = await customerContactsService.update(contact)
    if (!result.data.success) {
      toast.error(result.data.message || 'Fehler beim Speichern')
      return false
    }
    return true
  }, [])

  // Mutation: Create contact
  const createContact = useCallback(async (contact: SpiAnsprechpartner): Promise<{ success: boolean; id?: string }> => {
    const result = await customerContactsService.create(contact)
    if (!result.data.success) {
      toast.error(result.data.message || 'Fehler beim Erstellen')
      return { success: false }
    }
    // Convert id to string if it's a number
    const id = result.data.data?.id
    return { success: true, id: id != null ? String(id) : undefined }
  }, [])

  // Refresh handlers
  const refreshContacts = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.CONTACT.ALL, customerId] })
  }, [queryClient, customerId])

  const refreshContactDetail = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.CONTACT.DETAIL, selectedContactId] })
  }, [queryClient, selectedContactId])

  return {
    contacts,
    isContactsLoading,
    contactDetail,
    isContactDetailLoading,
    saveContact,
    createContact,
    refreshContacts,
    refreshContactDetail
  }
}
