'use client'

import { useState, useCallback } from 'react'
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { addMonths } from 'date-fns'

import { customerProductFlag } from '@/api/services/customerProductFlag.service'
import {
  CustomerProductFlagOption,
  CustomerProductFlagRequest,
  CustomerProductFlagDto
} from '@/api/dtos/customerFlagDto'
import { QUERY_KEYS } from '@/models/queryKeyTypes'
import { gridService } from '@/api/services/grid.service'
import type { NotSoldGridRow } from '@/components/atomic/organisms/DataGrid/config'

export interface FlagTabConfig {
  id: string
  flag: CustomerProductFlagOption
  title: string
  description: string
  reasons: string[]
  months: number[]
}

export interface UseNotSoldFlagModalParams {
  onSuccess?: () => void
}

export interface UseNotSoldFlagModalReturn {
  // Modal state
  open: boolean
  setOpen: (open: boolean) => void
  selectedRow: NotSoldGridRow | null

  // Form state
  activeTab: string
  setActiveTab: (tab: string) => void
  selectedReason: string
  setSelectedReason: (reason: string) => void
  selectedMonths: number
  setSelectedMonths: (months: number) => void
  comment: string
  setComment: (comment: string) => void

  // Computed
  activeTabConfig: FlagTabConfig | undefined
  endDate: string | undefined
  existingFlag: CustomerProductFlagDto | undefined
  isLoadingFlag: boolean

  // Actions
  openModal: (row: NotSoldGridRow) => void
  closeModal: () => void
  handleTabChange: (tabId: string) => void
  handleSubmit: () => Promise<unknown>
  handleDelete: () => Promise<unknown>
  isSubmitting: boolean
  isDeleting: boolean
}

export const FLAG_TABS: FlagTabConfig[] = [
  {
    id: 'flagged',
    flag: CustomerProductFlagOption.Flagged,
    title: 'Vormerken',
    description:
      'Dieser Artikel soll beim nächsten Besuch besprochen werden. Er wird farblich gekennzeichnet und in der Liste ganz oben angezeigt.',
    reasons: ['Vorgemerkt'],
    months: [6]
  },
  {
    id: 'marked',
    flag: CustomerProductFlagOption.Marked,
    title: 'Besprochen',
    description: 'Der Artikel wird erst wieder nach den ausgewählten Monaten als "Ausstehend" angezeigt.',
    reasons: ['Bestellung folgt', 'Angebot (wird) gemacht', 'Derzeit kein Bedarf'],
    months: [2, 4]
  },
  {
    id: 'ignored',
    flag: CustomerProductFlagOption.Ignored,
    title: 'Ignorieren',
    description: 'Dieser Artikel wird für die nächsten sechs Monate nicht, danach als "Ausstehend" angezeigt.',
    reasons: ['Kein Bedarf mehr', 'Kauft beim Mitbewerber'],
    months: [6]
  }
]

export function useNotSoldFlagModal({ onSuccess }: UseNotSoldFlagModalParams = {}): UseNotSoldFlagModalReturn {
  const queryClient = useQueryClient()

  // Modal state
  const [open, setOpen] = useState(false)
  const [selectedRow, setSelectedRow] = useState<NotSoldGridRow | null>(null)

  // Form state
  const [activeTab, setActiveTab] = useState<string>(FLAG_TABS[0].id)
  const [selectedReason, setSelectedReason] = useState<string>(FLAG_TABS[0].reasons[0])
  const [selectedMonths, setSelectedMonths] = useState<number>(FLAG_TABS[0].months[0])
  const [comment, setComment] = useState<string>('')

  // Get active tab config
  const activeTabConfig = FLAG_TABS.find((tab) => tab.id === activeTab)

  // Calculate end date
  const endDate = activeTabConfig?.months ? addMonths(new Date(), selectedMonths).toISOString() : undefined

  // Fetch existing flag data
  const { data: existingFlag, isLoading: isLoadingFlag } = useQuery({
    queryKey: [QUERY_KEYS.CUSTOMER.PRODUCT_FLAG, selectedRow?.flagId],
    queryFn: async () => {
      if (!selectedRow?.flagId) return undefined
      const resp = await customerProductFlag.get(selectedRow.flagId)
      if (!resp.data.success) return undefined
      return resp.data.data
    },
    enabled: !!selectedRow?.flagId && open,
    refetchOnWindowFocus: false,
    retry: false
  })

  // Open modal with row data
  const openModal = useCallback((row: NotSoldGridRow) => {
    setSelectedRow(row)
    setOpen(true)

    // Reset form to defaults
    setActiveTab(FLAG_TABS[0].id)
    setSelectedReason(FLAG_TABS[0].reasons[0])
    setSelectedMonths(FLAG_TABS[0].months[0])
    setComment('')
  }, [])

  // Close modal and reset state
  const closeModal = useCallback(() => {
    setOpen(false)
    setSelectedRow(null)
    setActiveTab(FLAG_TABS[0].id)
    setSelectedReason(FLAG_TABS[0].reasons[0])
    setSelectedMonths(FLAG_TABS[0].months[0])
    setComment('')
  }, [])

  // Submit mutation
  const submitMutation = useMutation({
    mutationFn: async () => {
      if (!selectedRow) throw new Error('No row selected')

      const params: CustomerProductFlagRequest = {
        customerId: selectedRow.id,
        productId: selectedRow.productId,
        flagReason: activeTabConfig?.flag ?? CustomerProductFlagOption.None,
        endDate,
        reason: selectedReason,
        comment: comment || ''
      }

      const resp = selectedRow.flagId
        ? await customerProductFlag.update(selectedRow.flagId, params)
        : await customerProductFlag.create(params)

      if (!resp.data.success) {
        throw new Error('Failed to save flag')
      }

      return resp.data
    },
    onSuccess: async () => {
      // Invalidate queries
      await queryClient.invalidateQueries({
        queryKey: [gridService.productNotSold.name]
      })
      if (selectedRow?.flagId) {
        await queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.CUSTOMER.PRODUCT_FLAG, selectedRow.flagId]
        })
      }

      toast.success('Erfolgreich gespeichert')
      closeModal()
      onSuccess?.()
    },
    onError: () => {
      toast.error('Fehler beim Speichern')
    }
  })

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!selectedRow?.flagId) throw new Error('No flag to delete')

      const resp = await customerProductFlag.delete(selectedRow.flagId)
      if (!resp.data.success) {
        throw new Error('Failed to delete flag')
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: [gridService.productNotSold.name]
      })

      toast.success('Erfolgreich gelöscht')
      closeModal()
      onSuccess?.()
    },
    onError: () => {
      toast.error('Fehler beim Löschen')
    }
  })

  const handleTabChange = useCallback((tabId: string) => {
    const tabConfig = FLAG_TABS.find((t) => t.id === tabId)
    if (tabConfig) {
      setActiveTab(tabId)
      setSelectedReason(tabConfig.reasons[0])
      setSelectedMonths(tabConfig.months[0])
    }
  }, [])

  // Sync form with existing flag data when it loads
  if (existingFlag && open && activeTab === FLAG_TABS[0].id) {
    const matchingTab = FLAG_TABS.find((t) => t.flag === existingFlag.flagReason)
    if (matchingTab && matchingTab.id !== FLAG_TABS[0].id) {
      setActiveTab(matchingTab.id)
      setSelectedReason(existingFlag.reason || matchingTab.reasons[0])
      setComment(existingFlag.comment || '')
    }
  }

  return {
    // Modal state
    open,
    setOpen,
    selectedRow,

    // Form state
    activeTab,
    setActiveTab,
    selectedReason,
    setSelectedReason,
    selectedMonths,
    setSelectedMonths,
    comment,
    setComment,

    // Computed
    activeTabConfig,
    endDate,
    existingFlag,
    isLoadingFlag,

    // Actions
    openModal,
    closeModal,
    handleTabChange,
    handleSubmit: submitMutation.mutateAsync,
    handleDelete: deleteMutation.mutateAsync,
    isSubmitting: submitMutation.isPending,
    isDeleting: deleteMutation.isPending
  }
}
