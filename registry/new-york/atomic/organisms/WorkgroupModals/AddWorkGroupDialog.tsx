'use client'

import * as React from 'react'
import { useCallback, useEffect } from 'react'
import { useForm, FormProvider } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

import { WORKGROUP_TYPES, type WorkgroupType } from '@/api/dtos/workGroupDto'
import type { CreateWorkgroupRequest } from '@/api/services/workGroups.service'
import { useWorkgroupMutations } from '@/hooks/requests/useWorkgroups'
import { useAuthContext } from '@/contexts/AuthContext'

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/atomic/atoms/Dialog'
import { Button } from '@/components/atomic/atoms/Button'
import { Input } from '@/components/atomic/atoms/Input'
import {
  SelectRoot as Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/atomic/atoms/Select'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/atomic/atoms/Form'
import { EmployeeAutocompleteWithData } from '@/components/atomic/organisms/EmployeeAutocompleteWithData'

// ============================================
// Schema
// ============================================

const createWorkGroupSchema = z.object({
  name: z.string().min(1, 'Name ist erforderlich'),
  description: z.string().optional(),
  ownerId: z.string().min(1, 'Eigentümer ist erforderlich'),
  type: z.string().min(1, 'Typ ist erforderlich')
})

type CreateWorkGroupFormData = z.infer<typeof createWorkGroupSchema>

// ============================================
// Component
// ============================================

export interface AddWorkGroupDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AddWorkGroupDialog({ open, onOpenChange }: AddWorkGroupDialogProps): React.JSX.Element {
  const { loggedInNewUser } = useAuthContext()
  const { createWorkgroup, isCreating } = useWorkgroupMutations()

  const form = useForm<CreateWorkGroupFormData>({
    resolver: zodResolver(createWorkGroupSchema),
    defaultValues: {
      name: '',
      description: '',
      ownerId: loggedInNewUser?.id ?? '',
      type: 'Idm'
    }
  })

  // Set default owner when user is loaded
  useEffect(() => {
    if (loggedInNewUser?.id && !form.getValues('ownerId')) {
      form.setValue('ownerId', loggedInNewUser.id)
    }
  }, [loggedInNewUser?.id, form])

  const onSubmit = useCallback(
    (data: CreateWorkGroupFormData) => {
      const request: CreateWorkgroupRequest = {
        name: data.name,
        description: data.description ?? '',
        ownerId: data.ownerId,
        type: data.type as WorkgroupType
      }
      createWorkgroup(request)
      onOpenChange(false)
      form.reset()
    },
    [createWorkgroup, onOpenChange, form]
  )

  const handleClose = useCallback(() => {
    form.reset()
    onOpenChange(false)
  }, [form, onOpenChange])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-lg'>
        <DialogHeader>
          <DialogTitle>Arbeitsgruppe erstellen</DialogTitle>
        </DialogHeader>

        <FormProvider {...form}>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4' autoComplete='off'>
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

              {/* Owner */}
              <EmployeeAutocompleteWithData<CreateWorkGroupFormData> name='ownerId' label='Eigentümer' required />

              <DialogFooter className='pt-4'>
                <Button type='button' variant='outline' onClick={handleClose}>
                  Abbrechen
                </Button>
                <Button type='submit' disabled={isCreating}>
                  {isCreating ? 'Speichern...' : 'Speichern'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  )
}
