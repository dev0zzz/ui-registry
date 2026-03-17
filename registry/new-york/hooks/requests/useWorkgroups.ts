import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'

import type { WorkGroupDto } from '@/api/dtos/workGroupDto'
import {
  workGroupsService,
  type CreateWorkgroupRequest,
  type UpdateWorkgroupRequest
} from '@/api/services/workGroups.service'
import { QUERY_KEYS } from '@/models/queryKeyTypes'

/**
 * Hook for fetching all workgroups
 */
export function useWorkgroups(): {
  workgroups: WorkGroupDto[] | undefined
  isLoading: boolean
  error: Error | null
  refetch: () => void
} {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [QUERY_KEYS.WORK_GROUPS.ALL],
    queryFn: async () => {
      const resp = await workGroupsService.getAll()
      if (!resp.data.success) {
        throw new Error('Fehler beim Laden der Arbeitsgruppen')
      }
      return resp.data.data
    },
    refetchOnWindowFocus: false
  })

  return {
    workgroups: data,
    isLoading,
    error: error as Error | null,
    refetch
  }
}

/**
 * Hook for workgroup mutations (create, update, delete)
 */
export function useWorkgroupMutations(): {
  createWorkgroup: (data: CreateWorkgroupRequest) => void
  updateWorkgroup: (id: string, data: UpdateWorkgroupRequest) => void
  deleteWorkgroup: (id: string) => void
  isCreating: boolean
  isUpdating: boolean
  isDeleting: boolean
} {
  const queryClient = useQueryClient()

  const invalidateWorkgroups = (): void => {
    queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.WORK_GROUPS.ALL] })
    queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.WORK_GROUPS.OWNED] })
  }

  const createMutation = useMutation({
    mutationFn: async (data: CreateWorkgroupRequest) => {
      const resp = await workGroupsService.create(data)
      if (!resp.data.success) {
        throw new Error('Fehler beim Erstellen der Arbeitsgruppe')
      }
      return resp.data
    },
    onSuccess: () => {
      toast.success('Arbeitsgruppe erfolgreich erstellt')
      invalidateWorkgroups()
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Fehler beim Erstellen der Arbeitsgruppe')
    }
  })

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateWorkgroupRequest }) => {
      const resp = await workGroupsService.update(id, data)
      if (!resp.data.success) {
        throw new Error('Fehler beim Aktualisieren der Arbeitsgruppe')
      }
      return resp.data
    },
    onSuccess: () => {
      toast.success('Arbeitsgruppe erfolgreich aktualisiert')
      invalidateWorkgroups()
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Fehler beim Aktualisieren der Arbeitsgruppe')
    }
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const resp = await workGroupsService.delete(id)
      if (!resp.data.success) {
        throw new Error('Fehler beim Löschen der Arbeitsgruppe')
      }
      return resp.data
    },
    onSuccess: () => {
      toast.success('Arbeitsgruppe erfolgreich gelöscht')
      invalidateWorkgroups()
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Fehler beim Löschen der Arbeitsgruppe')
    }
  })

  return {
    createWorkgroup: createMutation.mutate,
    updateWorkgroup: (id: string, data: UpdateWorkgroupRequest) => updateMutation.mutate({ id, data }),
    deleteWorkgroup: deleteMutation.mutate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending
  }
}
