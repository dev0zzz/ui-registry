'use client'

import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import { customerService } from '@/api/services/customer.service'
import { QUERY_KEYS } from '@/models/queryKeyTypes'
import { useSegmentations } from '@/hooks/requests/useSegmentations'
import {
  CustomerSegmentationCard,
  type CustomerSegmentation,
  type SegmentationFormValues
} from '@/components/atomic/molecules/CustomerSegmentationCard'

// ============================================
// Types
// ============================================

export interface CustomerSegmentationCardWithDataProps {
  /** Customer ID for save operations */
  customerId: string
  /** Segmentation data to display */
  segmentation?: CustomerSegmentation | null
  /** Loading state (controlled externally) */
  isLoading?: boolean
  /** Callback when segmentation is updated (for refetching in parent) */
  onUpdate?: () => void
  /** Additional class name */
  className?: string
  /** Compact display mode */
  compact?: boolean
  /** Allow editing (default: true) */
  editable?: boolean
}

// ============================================
// Component
// ============================================

/**
 * CustomerSegmentationCardWithData - Connected segmentation card with data fetching
 *
 * An organism that wraps the presentational CustomerSegmentationCard molecule,
 * handling dropdown options fetching and mutation via useQueryClient.
 *
 * @example
 * ```tsx
 * // In a page that fetches segmentation data:
 * const { data: segmentation, isLoading, refetch } = useCustomerSegmentation(customerId)
 *
 * <CustomerSegmentationCardWithData
 *   customerId={customerId}
 *   segmentation={segmentation}
 *   isLoading={isLoading}
 *   onUpdate={refetch}
 *   editable={canEdit}
 * />
 * ```
 */
function CustomerSegmentationCardWithData({
  customerId,
  segmentation,
  isLoading = false,
  onUpdate,
  className,
  compact = false,
  editable = true
}: CustomerSegmentationCardWithDataProps) {
  const queryClient = useQueryClient()
  // Lazy-loading dropdown options (only fetched when modal opens)
  const { data: segmentationOptions, isLoading: isLoadingOptions } = useSegmentations()

  const handleSave = async (values: SegmentationFormValues) => {
    const response = await customerService.updateSegmentation({
      id: customerId,
      companySize: values.companySize,
      category: values.category,
      interestCategories: values.interestCategories.join(',')
    })

    if (response.data.success) {
      await queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.CUSTOMER.SEGMENTATION]
      })
      toast.success('Segmentierung erfolgreich aktualisiert')
    } else {
      toast.error(response.data.message)
      throw new Error(response.data.message)
    }
  }

  return (
    <CustomerSegmentationCard
      customerId={customerId}
      segmentation={segmentation}
      isLoading={isLoading}
      className={className}
      compact={compact}
      editable={editable}
      onUpdate={onUpdate}
      segmentationOptions={segmentationOptions || null}
      isLoadingOptions={isLoadingOptions}
      onSave={handleSave}
    />
  )
}

CustomerSegmentationCardWithData.displayName = 'CustomerSegmentationCardWithData'

// ============================================
// Exports
// ============================================

export { CustomerSegmentationCardWithData }
