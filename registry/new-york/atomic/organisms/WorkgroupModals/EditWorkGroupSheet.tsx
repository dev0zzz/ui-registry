'use client'

import * as React from 'react'
import { useCallback, useEffect, useMemo } from 'react'
import { useForm, FormProvider } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { AlertTriangle } from 'lucide-react'

import { WORKGROUP_TYPES, type WorkgroupType } from '@/api/dtos/workGroupDto'
import type { UpdateWorkgroupRequest } from '@/api/services/workGroups.service'
import { useWorkGroupInfo } from '@/hooks/workgroups'
import { useWorkgroups } from '@/hooks/requests/useWorkgroups'

import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/atomic/atoms/Sheet'
import { Button } from '@/components/atomic/atoms/Button'
import { Input } from '@/components/atomic/atoms/Input'
import { Spinner } from '@/components/atomic/atoms/Spinner'
import { Alert, AlertDescription, AlertTitle } from '@/components/atomic/atoms/Alert'
import {
  SelectRoot as Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/atomic/atoms/Select'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/atomic/atoms/Form'
import { Checkbox } from '@/components/atomic/atoms/Checkbox'
import { Label } from '@/components/atomic/atoms/Label'
import {
  EmployeeAutocompleteWithData,
  EmployeeAutocompleteWithRs2IdWithData
} from '@/components/atomic/organisms/EmployeeAutocompleteWithData'

// ============================================
// Schema
// ============================================

const editWorkGroupSchema = z.object({
  name: z.string().min(1, 'Name ist erforderlich'),
  description: z.string().optional(),
  ownerId: z.string().min(1, 'Eigentümer ist erforderlich'),
  type: z.string().min(1, 'Typ ist erforderlich'),
  rs2Ids: z.array(z.string()).optional(),
  groupIds: z.array(z.string()).optional()
})

type EditWorkGroupFormData = z.infer<typeof editWorkGroupSchema>

// ============================================
// Component
// ============================================

export interface EditWorkGroupSheetProps {
  workGroupId: string | null
  onClose: () => void
}

export function EditWorkGroupSheet({ workGroupId, onClose }: EditWorkGroupSheetProps): React.JSX.Element {
  const {
    info: workGroup,
    isLoading,
    updateInfo,
    isUpdating,
    isSuccess,
    reset: resetMutation
  } = useWorkGroupInfo(workGroupId ?? undefined)
  const { workgroups } = useWorkgroups()

  const form = useForm<EditWorkGroupFormData>({
    resolver: zodResolver(editWorkGroupSchema),
    defaultValues: {
      name: '',
      description: '',
      ownerId: '',
      type: 'Idm',
      rs2Ids: [],
      groupIds: []
    }
  })

  // eslint-disable-next-line react-hooks/incompatible-library -- form.watch() is needed to reactively track form field values
  const watchType = form.watch('type')
  const watchGroupIds = form.watch('groupIds')

  // Available workgroups for Idgl type (exclude self and non-Idm types)
  const availableWorkgroups = useMemo(() => {
    return (
      workgroups
        ?.filter((wg) => wg.id !== workGroupId && wg.type === 'Idm')
        .map((wg) => ({ key: wg.id, value: wg.name })) ?? []
    )
  }, [workgroups, workGroupId])

  // Type change alerts
  const typeChangedFromIdgl = useMemo(() => {
    return watchType !== 'Idgl' && workGroup?.type === 'Idgl'
  }, [watchType, workGroup?.type])

  const typeChangedToIdgl = useMemo(() => {
    return watchType === 'Idgl' && workGroup?.type !== 'Idgl'
  }, [watchType, workGroup?.type])

  // Reset form when workGroup data changes
  useEffect(() => {
    if (workGroup) {
      form.reset({
        name: workGroup.name,
        description: workGroup.description ?? '',
        ownerId: workGroup.owner.id,
        type: workGroup.type,
        rs2Ids: workGroup.rs2Identities?.map((r) => r.rs2Id) ?? [],
        groupIds: workGroup.workGroups?.map((g) => g.id) ?? []
      })
    }
  }, [workGroup, form])

  // Handle success - close sheet
  useEffect(() => {
    if (isSuccess) {
      resetMutation()
      onClose()
    }
  }, [isSuccess, resetMutation, onClose])

  const onSubmit = useCallback(
    async (data: EditWorkGroupFormData) => {
      if (!workGroupId) return

      const request: UpdateWorkgroupRequest = {
        id: workGroupId,
        name: data.name,
        description: data.description ?? '',
        ownerId: data.ownerId,
        type: data.type as WorkgroupType,
        rs2Ids: data.rs2Ids ?? [],
        groupIds: data.groupIds ?? []
      }
      await updateInfo(request)
    },
    [workGroupId, updateInfo]
  )

  const handleClose = useCallback(() => {
    form.reset()
    onClose()
  }, [form, onClose])

  return (
    <Sheet open={!!workGroupId} onOpenChange={(open) => !open && handleClose()}>
      <SheetContent side='right' size='lg' className='flex flex-col'>
        <SheetHeader>
          <SheetTitle>Arbeitsgruppe bearbeiten</SheetTitle>
        </SheetHeader>

        {isLoading ? (
          <div className='flex-1 flex items-center justify-center py-4'>
            <Spinner size='lg' />
          </div>
        ) : workGroup ? (
          <FormProvider {...form}>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className='flex-1 flex flex-col overflow-hidden'>
                <div className='flex-1 overflow-y-auto space-y-4 py-4'>
                  {/* Owner */}
                  <EmployeeAutocompleteWithData<EditWorkGroupFormData> name='ownerId' label='Eigentümer' required />

                  {/* Name */}
                  <FormField
                    control={form.control}
                    name='name'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Name <span className='text-destructive'>*</span>
                        </FormLabel>
                        <FormControl>
                          <Input placeholder='Arbeitsgruppenname' {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Description */}
                  <FormField
                    control={form.control}
                    name='description'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Beschreibung</FormLabel>
                        <FormControl>
                          <Input placeholder='Optionale Beschreibung' {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Type */}
                  <FormField
                    control={form.control}
                    name='type'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Typ <span className='text-destructive'>*</span>
                        </FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder='Typ auswählen' />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {WORKGROUP_TYPES.map((type) => (
                              <SelectItem key={type} value={type}>
                                {type}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Conditional: WorkGroups (for Idgl) or RS2 Users (for others) */}
                  {watchType === 'Idgl' ? (
                    <div className='space-y-3'>
                      <Label>Arbeitsgruppen</Label>
                      {availableWorkgroups.length === 0 ? (
                        <p className='text-sm text-muted-foreground'>Keine Arbeitsgruppen verfügbar</p>
                      ) : (
                        <div className='max-h-48 overflow-y-auto space-y-2 rounded-md border border-input p-3'>
                          {availableWorkgroups.map((item) => {
                            const isChecked = watchGroupIds?.includes(item.key) ?? false
                            return (
                              <div key={item.key} className='flex items-center gap-2'>
                                <Checkbox
                                  id={`workgroup-${item.key}`}
                                  checked={isChecked}
                                  onCheckedChange={(checked) => {
                                    const currentIds = watchGroupIds ?? []
                                    if (checked) {
                                      form.setValue('groupIds', [...currentIds, item.key])
                                    } else {
                                      form.setValue(
                                        'groupIds',
                                        currentIds.filter((id) => id !== item.key)
                                      )
                                    }
                                  }}
                                />
                                <Label htmlFor={`workgroup-${item.key}`} className='text-sm font-normal cursor-pointer'>
                                  {item.value}
                                </Label>
                              </div>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  ) : (
                    <EmployeeAutocompleteWithRs2IdWithData label='Mitarbeiter hinzufügen' />
                  )}

                  {/* Type Change Alerts */}
                  {typeChangedFromIdgl && (
                    <Alert variant='destructive'>
                      <AlertTriangle className='h-4 w-4' />
                      <AlertTitle>Typänderung</AlertTitle>
                      <AlertDescription>
                        Eine Änderung des Typs von Idgl zu einem anderen Typ wird die zugewiesenen Arbeitsgruppen
                        löschen und nur die Mitarbeiterzuweisung wird möglich!
                      </AlertDescription>
                    </Alert>
                  )}

                  {typeChangedToIdgl && (
                    <Alert variant='destructive'>
                      <AlertTriangle className='h-4 w-4' />
                      <AlertTitle>Typänderung</AlertTitle>
                      <AlertDescription>
                        Eine Änderung des Typs zum Idgl wird die zugewiesenen Mitarbeiter löschen und nur die
                        Arbeitsgruppenzuweisung wird möglich!
                      </AlertDescription>
                    </Alert>
                  )}
                </div>

                <SheetFooter className='border-t pt-4'>
                  <Button type='button' variant='outline' onClick={handleClose}>
                    Abbrechen
                  </Button>
                  <Button type='submit' disabled={isUpdating || !form.formState.isValid}>
                    {isUpdating ? 'Speichern...' : 'Speichern'}
                  </Button>
                </SheetFooter>
              </form>
            </Form>
          </FormProvider>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}
