'use client'

import * as React from 'react'
import { useState } from 'react'
import { Calendar } from 'lucide-react'

import { Button } from '@/components/atomic/atoms/Button'
import { Input } from '@/components/atomic/atoms/Input'
import { Label } from '@/components/atomic/atoms/Label'
import { Textarea } from '@/components/atomic/atoms/Textarea'
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerFooter,
  DrawerClose
} from '@/components/atomic/atoms/Drawer'
import { SelectRoot, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/atomic/atoms/Select'

import { type ContactRetryDto, type ContactMethod, CONTACT_METHODS, createEmptyContactRetry } from './types'

// ============================================
// Types
// ============================================

export interface ContactRetryDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (retry: ContactRetryDto) => void
}

// ============================================
// Component
// ============================================

export function ContactRetryDrawer({ open, onOpenChange, onSave }: ContactRetryDrawerProps): React.JSX.Element {
  const [formData, setFormData] = useState<ContactRetryDto>(createEmptyContactRetry())
  const [errors, setErrors] = useState<Record<string, string>>({})

  const resetForm = (): void => {
    setFormData(createEmptyContactRetry())
    setErrors({})
  }

  const handleOpenChange = (isOpen: boolean): void => {
    if (!isOpen) {
      resetForm()
    }
    onOpenChange(isOpen)
  }

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.date) {
      newErrors.date = 'Datum ist erforderlich'
    }
    if (!formData.method) {
      newErrors.method = 'Kontaktmethode ist erforderlich'
    }
    if (!formData.contactName?.trim()) {
      newErrors.contactName = 'Kontaktperson ist erforderlich'
    }
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Ungültige E-Mail-Adresse'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = (): void => {
    if (!validateForm()) return
    onSave(formData)
    resetForm()
    onOpenChange(false)
  }

  const handleFieldChange = <K extends keyof ContactRetryDto>(field: K, value: ContactRetryDto[K]): void => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    // Clear error when field changes
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors[field]
        return newErrors
      })
    }
  }

  return (
    <Drawer open={open} onOpenChange={handleOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Kontaktversuch erstellen</DrawerTitle>
        </DrawerHeader>

        <div className='px-4 py-2 space-y-4'>
          {/* Date */}
          <div className='space-y-2'>
            <Label htmlFor='retry-date' required>
              Datum
            </Label>
            <div className='relative'>
              <Input
                id='retry-date'
                type='datetime-local'
                value={formData.date ? formData.date.slice(0, 16) : ''}
                onChange={(e) => handleFieldChange('date', new Date(e.target.value).toISOString())}
                variant={errors.date ? 'error' : 'default'}
                endIcon={<Calendar className='h-4 w-4' />}
              />
            </div>
            {errors.date && <p className='text-sm text-destructive'>{errors.date}</p>}
          </div>

          {/* Contact Method */}
          <div className='space-y-2'>
            <Label htmlFor='retry-method' required>
              Kontaktmethode
            </Label>
            <SelectRoot
              value={formData.method || ''}
              onValueChange={(value) => handleFieldChange('method', value as ContactMethod)}
            >
              <SelectTrigger id='retry-method' className={errors.method ? 'border-destructive' : ''}>
                <SelectValue placeholder='Kontaktmethode wählen' />
              </SelectTrigger>
              <SelectContent>
                {CONTACT_METHODS.map((method) => (
                  <SelectItem key={method.key} value={method.key}>
                    {method.value}
                  </SelectItem>
                ))}
              </SelectContent>
            </SelectRoot>
            {errors.method && <p className='text-sm text-destructive'>{errors.method}</p>}
          </div>

          {/* Contact Name */}
          <div className='space-y-2'>
            <Label htmlFor='retry-contact-name' required>
              Kontaktperson
            </Label>
            <Input
              id='retry-contact-name'
              value={formData.contactName || ''}
              onChange={(e) => handleFieldChange('contactName', e.target.value)}
              placeholder='Name der Kontaktperson'
              variant={errors.contactName ? 'error' : 'default'}
            />
            {errors.contactName && <p className='text-sm text-destructive'>{errors.contactName}</p>}
          </div>

          {/* Email */}
          <div className='space-y-2'>
            <Label htmlFor='retry-email'>E-Mail (optional)</Label>
            <Input
              id='retry-email'
              type='email'
              value={formData.email || ''}
              onChange={(e) => handleFieldChange('email', e.target.value)}
              placeholder='z.B. max.mustermann@example.com'
              variant={errors.email ? 'error' : 'default'}
            />
            {errors.email && <p className='text-sm text-destructive'>{errors.email}</p>}
          </div>

          {/* Phone */}
          <div className='space-y-2'>
            <Label htmlFor='retry-phone'>Telefon (optional)</Label>
            <Input
              id='retry-phone'
              type='tel'
              value={formData.phone || ''}
              onChange={(e) => handleFieldChange('phone', e.target.value)}
              placeholder='z.B. +43 1234 567890'
            />
          </div>

          {/* Comment */}
          <div className='space-y-2'>
            <Label htmlFor='retry-comment'>Kommentar (optional)</Label>
            <Textarea
              id='retry-comment'
              value={formData.comment || ''}
              onChange={(e) => handleFieldChange('comment', e.target.value)}
              placeholder='Notizen zum Kontaktversuch...'
              rows={3}
            />
          </div>
        </div>

        <DrawerFooter>
          <DrawerClose asChild>
            <Button variant='outline'>Abbrechen</Button>
          </DrawerClose>
          <Button onClick={handleSave}>Speichern</Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

export default ContactRetryDrawer
