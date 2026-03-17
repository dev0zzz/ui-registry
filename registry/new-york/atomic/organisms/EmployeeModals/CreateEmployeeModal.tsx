'use client'

import * as React from 'react'
import { useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'react-toastify'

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

import { createEmployeeFormSchema, type CreateEmployeeDto } from '@/api/request/createEmployeeRequest'
import { userService } from '@/api/services/employee/users.service'
import { useDepartments } from '@/hooks/requests/useDepartments'
import { QUERY_KEYS } from '@/models/queryKeyTypes'

// ============================================
// Types
// ============================================

export interface CreateEmployeeModalProps {
  isOpen: boolean
  onClose: () => void
}

// ============================================
// Constants
// ============================================

const GENDER_OPTIONS = [
  { value: 'Keine Angabe', label: 'Keine Angabe' },
  { value: 'Weiblich', label: 'Weiblich' },
  { value: 'Männlich', label: 'Männlich' },
  { value: 'Divers', label: 'Divers' }
]

const COUNTRY_CODES = [
  { value: '43', label: '+43 (Österreich)' },
  { value: '49', label: '+49 (Deutschland)' },
  { value: '41', label: '+41 (Schweiz)' }
]

// ============================================
// Component
// ============================================

export function CreateEmployeeModal({ isOpen, onClose }: CreateEmployeeModalProps): React.JSX.Element {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { departments } = useDepartments()

  // Form setup
  const form = useForm<CreateEmployeeDto>({
    resolver: zodResolver(createEmployeeFormSchema),
    defaultValues: {
      code: '43',
      firstName: '',
      lastName: '',
      phoneNumber: '',
      email: '',
      gender: 'Keine Angabe',
      title: '',
      department: ''
    }
  })

  // Form submission
  const onSubmit = useCallback(
    async (data: CreateEmployeeDto) => {
      try {
        const resp = await userService.base.create(data)
        if (!resp.data.success) {
          toast.error('Fehler beim Erstellen des Mitarbeiters')
          return
        }
        toast.success('Mitarbeiter erfolgreich erstellt')
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.USERS.ALL]
        })
        onClose()
        form.reset()
        router.push(`/employees/${resp.data.data.id}`)
      } catch {
        toast.error('Fehler beim Erstellen des Mitarbeiters')
      }
    },
    [queryClient, onClose, form, router]
  )

  // Handle modal close
  const handleClose = useCallback(() => {
    form.reset()
    onClose()
  }, [form, onClose])

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className='max-w-lg'>
        <DialogHeader>
          <DialogTitle>Neuer Mitarbeiter</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4' autoComplete='off'>
            {/* Gender */}
            <FormField
              control={form.control}
              name='gender'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Geschlecht <span className='text-destructive'>*</span>
                  </FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder='Geschlecht auswählen' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {GENDER_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Title */}
            <FormField
              control={form.control}
              name='title'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Titel</FormLabel>
                  <FormControl>
                    <Input placeholder='z.B. Dr., Ing.' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* First Name */}
            <FormField
              control={form.control}
              name='firstName'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Vorname <span className='text-destructive'>*</span>
                  </FormLabel>
                  <FormControl>
                    <Input placeholder='Vorname' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Last Name */}
            <FormField
              control={form.control}
              name='lastName'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Nachname <span className='text-destructive'>*</span>
                  </FormLabel>
                  <FormControl>
                    <Input placeholder='Nachname' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Email */}
            <FormField
              control={form.control}
              name='email'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    E-Mail-Adresse <span className='text-destructive'>*</span>
                  </FormLabel>
                  <FormControl>
                    <Input type='email' placeholder='email@example.com' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Department */}
            <FormField
              control={form.control}
              name='department'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Abteilung <span className='text-destructive'>*</span>
                  </FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder='Abteilung auswählen' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {departments?.map((dept) => (
                        <SelectItem key={dept.key} value={dept.key}>
                          {dept.value}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Phone Number */}
            <div className='flex gap-2'>
              <FormField
                control={form.control}
                name='code'
                render={({ field }) => (
                  <FormItem className='w-32'>
                    <FormLabel>Vorwahl</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {COUNTRY_CODES.map((code) => (
                          <SelectItem key={code.value} value={code.value}>
                            {code.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='phoneNumber'
                render={({ field }) => (
                  <FormItem className='flex-1'>
                    <FormLabel>Rufnummer</FormLabel>
                    <FormControl>
                      <Input type='tel' placeholder='123456789' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter className='pt-4'>
              <Button type='button' variant='outline' onClick={handleClose}>
                Abbrechen
              </Button>
              <Button type='submit' disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? 'Speichern...' : 'Speichern'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
