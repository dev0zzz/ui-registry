'use client'

import { useCallback, useMemo, useState, type JSX } from 'react'
import { useFormContext } from 'react-hook-form'
import { Minus, Plus } from 'lucide-react'

import { Button } from '@/components/atomic/atoms/Button'
import { Input } from '@/components/atomic/atoms/Input'
import type { CatalogsAndServicesFormValues } from '../../config/catalogsAndServicesConfig'

// ============================================
// Constants
// ============================================

const EDITABLE_LABELS = ['Custom1', 'Custom2', 'Custom3']

// ============================================
// Types
// ============================================

export interface CatalogNumberInputProps {
  /** Label text */
  label: string
  /** Form field key for the number value */
  name: keyof CatalogsAndServicesFormValues
}

// ============================================
// Component
// ============================================

/**
 * CatalogNumberInput - Number stepper with optional editable label
 *
 * Used in catalogs edit form for incrementing/decrementing catalog amounts.
 * Custom1-3 also have editable label inputs.
 */
export function CatalogNumberInput({ label, name }: CatalogNumberInputProps): JSX.Element {
  const editableLabel = useMemo(() => EDITABLE_LABELS.includes(name), [name])
  const { register, getValues, setValue } = useFormContext()
  const [count, setCount] = useState<number>(getValues(name) ?? 0)

  const handleIncrement = useCallback(() => {
    const newValue = count + 1
    setCount(newValue)
    setValue(name, newValue)
  }, [count, name, setValue])

  const handleDecrement = useCallback(() => {
    if (count === 0) return
    const newValue = count - 1
    setCount(newValue)
    setValue(name, newValue)
  }, [count, name, setValue])

  return (
    <div className='flex gap-2 items-center'>
      {/* Number Stepper */}
      <div className='flex shrink-0 bg-background rounded border border-border overflow-hidden'>
        <Button variant='ghost' size='icon' className='w-6 h-8 rounded-none' onClick={handleDecrement} type='button'>
          <Minus className='h-4 w-4' />
        </Button>
        <Input
          inputSize='sm'
          variant='ghost'
          className='w-12 text-center'
          type='number'
          value={count.toString()}
          readOnly
        />
        <Button variant='ghost' size='icon' className='w-6 h-8 rounded-none' onClick={handleIncrement} type='button'>
          <Plus className='h-4 w-4' />
        </Button>
      </div>

      {/* Label or Editable Input */}
      {editableLabel ? (
        <Input
          inputSize='sm'
          className='max-w-60 w-full'
          {...register((name + 'Name') as keyof CatalogsAndServicesFormValues)}
          isClearable
          onClear={() => {
            setValue((name + 'Name') as keyof CatalogsAndServicesFormValues, '')
            setValue(name, 0)
            setCount(0)
          }}
        />
      ) : (
        <span>{label}</span>
      )}
    </div>
  )
}
