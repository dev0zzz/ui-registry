'use client'

import * as React from 'react'
import { useState, useCallback, type JSX } from 'react'

import { Switch } from '@/components/atomic/atoms/Switch'
import { Label } from '@/components/atomic/atoms/Label'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
  AlertDialogAction,
} from '@/components/atomic/atoms/AlertDialog'
import { cn } from '@/lib/utils'

// ============================================
// Types
// ============================================

export interface ConfirmableSwitchProps {
  /** Label text displayed next to the switch */
  label: string
  /** Current checked state */
  checked: boolean
  /** Callback when the switch value changes (after confirmation if needed) */
  onCheckedChange: (checked: boolean) => void
  /** Whether to show a confirmation dialog before toggling */
  needConfirmation?: boolean
  /** Only confirm when turning off (default: false = confirm any toggle) */
  confirmOnlyWhenOff?: boolean
  /** Title of the confirmation dialog */
  confirmationTitle?: string
  /** Description text in the confirmation dialog */
  confirmationDescription?: string
  /** Whether the switch is disabled */
  disabled?: boolean
  /** Size variant */
  size?: 'sm' | 'default' | 'lg'
  /** Additional class names for the container */
  className?: string
  /** ID for the switch (used for label association) */
  id?: string
}

// ============================================
// Component
// ============================================

/**
 * ConfirmableSwitch - Switch with optional confirmation dialog
 *
 * A switch component that optionally shows a confirmation dialog before
 * turning OFF (when needConfirmation is true). This is useful for
 * destructive actions that need user confirmation.
 *
 * @example
 * ```tsx
 * <ConfirmableSwitch
 *   label="Aussender firmenweit"
 *   checked={isEnabled}
 *   onCheckedChange={setIsEnabled}
 *   needConfirmation
 *   confirmationTitle="Warnung"
 *   confirmationDescription="Diese Aktion wird den Wert zurücksetzen. Möchten Sie fortfahren?"
 * />
 * ```
 */
export function ConfirmableSwitch({
  label,
  checked,
  onCheckedChange,
  needConfirmation = false,
  confirmOnlyWhenOff = false,
  confirmationTitle = 'Warnung',
  confirmationDescription = 'Die nächste Aktion wird den Wert zurücksetzen. Möchten Sie fortfahren?',
  disabled = false,
  size = 'default',
  className,
  id,
}: ConfirmableSwitchProps): JSX.Element {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [pendingValue, setPendingValue] = useState<boolean>(false)
  const generatedId = React.useId()
  const switchId = id || generatedId

  // Handle switch toggle
  const handleCheckedChange = useCallback(
    (newValue: boolean) => {
      // Check if confirmation is needed
      const needsConfirm = needConfirmation && (
        confirmOnlyWhenOff ? (checked && !newValue) : true
      )

      if (needsConfirm) {
        setPendingValue(newValue)
        setIsDialogOpen(true)
        return
      }

      // Otherwise, change directly
      onCheckedChange(newValue)
    },
    [checked, needConfirmation, confirmOnlyWhenOff, onCheckedChange]
  )

  // Handle confirmation
  const handleConfirm = useCallback(() => {
    onCheckedChange(pendingValue)
    setIsDialogOpen(false)
  }, [onCheckedChange, pendingValue])

  // Handle cancel
  const handleCancel = useCallback(() => {
    setIsDialogOpen(false)
  }, [])

  return (
    <>
      <div className={cn('flex items-center gap-2', className)}>
        <Switch
          id={switchId}
          checked={checked}
          onCheckedChange={handleCheckedChange}
          disabled={disabled}
          size={size}
        />
        <Label
          htmlFor={switchId}
          className={cn(
            'cursor-pointer select-none text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
            disabled && 'cursor-not-allowed opacity-70'
          )}
        >
          {label}
        </Label>
      </div>

      <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{confirmationTitle}</AlertDialogTitle>
            <AlertDialogDescription>{confirmationDescription}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCancel}>Abbrechen</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirm}>Bestätigen</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
