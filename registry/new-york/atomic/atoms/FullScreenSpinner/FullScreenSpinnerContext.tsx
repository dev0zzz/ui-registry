'use client'

import * as React from 'react'
import { createContext, useContext, useState, useCallback } from 'react'
import { Spinner } from '@/components/atomic/atoms/Spinner'
import { cn } from '@/lib/utils'

// ============================================
// Types
// ============================================

export interface FullScreenSpinnerContextType {
  /** Show the full-screen spinner with optional message */
  show: (message?: string) => void
  /** Hide the full-screen spinner */
  hide: () => void
  /** Current visibility state */
  isVisible: boolean
}

// ============================================
// Context
// ============================================

const FullScreenSpinnerContext = createContext<FullScreenSpinnerContextType | undefined>(undefined)

// ============================================
// Hook
// ============================================

/**
 * Hook to control the full-screen spinner.
 * Must be used within FullScreenSpinnerProvider.
 *
 * @example
 * ```tsx
 * const { show, hide } = useFullScreenSpinner()
 *
 * const handleSave = async () => {
 *   show('Speichern...')
 *   await saveData()
 *   hide()
 * }
 * ```
 */
export function useFullScreenSpinner(): FullScreenSpinnerContextType {
  const context = useContext(FullScreenSpinnerContext)
  if (!context) {
    throw new Error('useFullScreenSpinner must be used within FullScreenSpinnerProvider')
  }
  return context
}

// ============================================
// Provider Props
// ============================================

export interface FullScreenSpinnerProviderProps {
  children: React.ReactNode
  /** Default message when show() is called without argument */
  defaultMessage?: string
}

// ============================================
// Provider Component
// ============================================

/**
 * Provider for full-screen spinner state.
 * Wrap your app with this provider to enable global loading states.
 *
 * @example
 * ```tsx
 * // In providers.tsx or layout.tsx
 * <FullScreenSpinnerProvider>
 *   <App />
 * </FullScreenSpinnerProvider>
 * ```
 */
export function FullScreenSpinnerProvider({
  children,
  defaultMessage = 'Bitte warten...',
}: FullScreenSpinnerProviderProps): React.JSX.Element {
  const [isVisible, setIsVisible] = useState(false)
  const [message, setMessage] = useState<string>(defaultMessage)

  const show = useCallback((text?: string): void => {
    setMessage(text ?? defaultMessage)
    setIsVisible(true)
  }, [defaultMessage])

  const hide = useCallback((): void => {
    setIsVisible(false)
  }, [])

  return (
    <FullScreenSpinnerContext.Provider value={{ show, hide, isVisible }}>
      {children}
      {isVisible && (
        <div
          className={cn(
            'fixed inset-0 z-[9999] flex flex-col items-center justify-center',
            'bg-black/75 backdrop-blur-sm'
          )}
          role="status"
          aria-live="assertive"
          aria-busy="true"
        >
          <Spinner size="xl" variant="primary" className="text-white" />
          {message && (
            <p className="mt-4 text-base font-medium text-white">{message}</p>
          )}
        </div>
      )}
    </FullScreenSpinnerContext.Provider>
  )
}

FullScreenSpinnerProvider.displayName = 'FullScreenSpinnerProvider'
