'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type FC, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'

import type { SpiralOfferPositionGridDto } from '@/api/dtos/gridDtos/spiralOfferPositionGridDto'
import type { ISpiralOfferStatusRequest } from '@/api/request/spiralOfferStatusRequest'
import { spiralOffersService } from '@/api/services/spiralOffers.service'
import { QUERY_KEYS } from '@/models/queryKeyTypes'

// ============================================
// Types
// ============================================

interface SpiralOfferContextType {
  /** Whether edit mode is active (allows position selection) */
  editMode: boolean
  /** Whether refusal modal is open */
  isRefuseModalOpen: boolean
  /** IDs of accepted positions (selected in edit mode) */
  acceptedPositions: string[]
  /** All positions for the current offer */
  positions: SpiralOfferPositionGridDto[]
  /** Calculated offer price based on accepted positions */
  calculatedOfferPrice: number

  /** Toggle edit mode on/off */
  handleToggleEditMode: () => void
  /** Toggle refusal modal visibility */
  handleRefuseModalToggle: () => void
  /** Set accepted position IDs */
  setAcceptedPositions: (positions: string[]) => void
  /** Set all positions data */
  setPositions: (positions: SpiralOfferPositionGridDto[]) => void
  /** Submit status change (accept/refuse) */
  handleSubmit: (request: ISpiralOfferStatusRequest) => Promise<boolean>
  /** Submit acceptance with current selection */
  handleSubmitAccept: (id: string) => Promise<void>
}

const defaultContextValue: SpiralOfferContextType = {
  editMode: false,
  isRefuseModalOpen: false,
  acceptedPositions: [],
  positions: [],
  calculatedOfferPrice: 0,
  handleToggleEditMode: () => {},
  handleRefuseModalToggle: () => {},
  setAcceptedPositions: () => {},
  setPositions: () => {},
  handleSubmit: async () => false,
  handleSubmitAccept: async () => {}
}

// ============================================
// Context
// ============================================

const SpiralOfferContext = createContext<SpiralOfferContextType>(defaultContextValue)

// ============================================
// Hook
// ============================================

export function useSpiralOfferContext(): SpiralOfferContextType {
  const context = useContext(SpiralOfferContext)
  if (!context) {
    throw new Error('useSpiralOfferContext must be used within a SpiralOfferProvider')
  }
  return context
}

// ============================================
// Provider
// ============================================

interface SpiralOfferProviderProps {
  children: ReactNode
}

export const SpiralOfferProvider: FC<SpiralOfferProviderProps> = ({ children }) => {
  const queryClient = useQueryClient()

  // ============================================
  // State
  // ============================================

  const [editMode, setEditMode] = useState(false)
  const [isRefuseModalOpen, setIsRefuseModalOpen] = useState(false)
  const [acceptedPositions, setAcceptedPositions] = useState<string[]>([])
  const [positions, setPositions] = useState<SpiralOfferPositionGridDto[]>([])

  // ============================================
  // Computed Values
  // ============================================

  /** Status to submit: 'Angenommen' or 'Teilweise angenommen' */
  const submitStatus = useMemo(() => {
    // Count valid positions (excluding child positions with '.')
    const validPositions = positions.filter((p) => !p.id.includes('.'))
    return acceptedPositions.length < validPositions.length ? 'Teilweise angenommen' : 'Angenommen'
  }, [acceptedPositions, positions])

  /** Calculate total price of accepted positions */
  const calculatedOfferPrice = useMemo(() => {
    if (!positions.length) return 0
    return positions.reduce((acc, position) => {
      if (acceptedPositions.includes(position.id)) {
        return acc + position.aufpPreis2 * position.aufpMenge
      }
      return acc
    }, 0)
  }, [positions, acceptedPositions])

  // ============================================
  // Effects
  // ============================================

  /** Initialize accepted positions when positions change */
  useEffect(() => {
    // Select all valid positions (excluding child positions with '.')
    const validPositionIds = positions.filter((p) => !p.id.includes('.')).map((p) => p.id)
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing accepted positions from externally provided positions prop
    setAcceptedPositions(validPositionIds)
  }, [positions])

  // ============================================
  // Handlers
  // ============================================

  const handleRefuseModalToggle = useCallback(() => {
    setIsRefuseModalOpen((prev) => !prev)
  }, [])

  const handleToggleEditMode = useCallback(() => {
    setEditMode((prev) => {
      if (!prev) {
        // Entering edit mode - reset to all valid positions selected
        const validPositionIds = positions.filter((p) => !p.id.includes('.')).map((p) => p.id)
        setAcceptedPositions(validPositionIds)
      }
      return !prev
    })
  }, [positions])

  const handleSubmit = useCallback(
    async (params: ISpiralOfferStatusRequest): Promise<boolean> => {
      try {
        const response = await spiralOffersService.changeStatus(params)

        if (response.data.success) {
          toast.success('Angebot wurde erfolgreich geändert')
          // Invalidate queries to refresh data
          queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.OFFERS.ALL] })
          queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.OFFERS.DETAIL] })
          queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.OFFERS.POSITIONS] })
          setEditMode(false)
          setIsRefuseModalOpen(false)
          return true
        }
        return false
      } catch {
        toast.error('Fehler beim Ändern des Angebots')
        return false
      }
    },
    [queryClient]
  )

  const handleSubmitAccept = useCallback(
    async (id: string): Promise<void> => {
      if (acceptedPositions.length === 0) {
        toast.error('Bitte wählen Sie mindestens eine Position aus')
        return
      }

      // Get valid positions (excluding child positions)
      const validPositions = positions.filter((p) => !p.id.includes('.'))
      const validPositionIds = validPositions.map((p) => p.id)

      // Calculate refused IDs (valid positions not in acceptedPositions)
      const refusedIds = validPositionIds.filter((posId) => !acceptedPositions.includes(posId))

      const params: ISpiralOfferStatusRequest = {
        id,
        status: submitStatus,
        offerValue: calculatedOfferPrice,
        acceptedIds: acceptedPositions,
        refusedIds
      }

      await handleSubmit(params)
    },
    [acceptedPositions, calculatedOfferPrice, positions, submitStatus, handleSubmit]
  )

  // ============================================
  // Context Value
  // ============================================

  const contextValue: SpiralOfferContextType = useMemo(
    () => ({
      editMode,
      isRefuseModalOpen,
      acceptedPositions,
      positions,
      calculatedOfferPrice,
      handleToggleEditMode,
      handleRefuseModalToggle,
      setAcceptedPositions,
      setPositions,
      handleSubmit,
      handleSubmitAccept
    }),
    [
      editMode,
      isRefuseModalOpen,
      acceptedPositions,
      positions,
      calculatedOfferPrice,
      handleToggleEditMode,
      handleRefuseModalToggle,
      handleSubmit,
      handleSubmitAccept
    ]
  )

  return <SpiralOfferContext.Provider value={contextValue}>{children}</SpiralOfferContext.Provider>
}
