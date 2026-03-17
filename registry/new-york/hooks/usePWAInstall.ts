'use client'
/* eslint-disable react-compiler/react-compiler */

import { useEffect, useState, useCallback, useRef } from 'react'

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[]
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed'
    platform: string
  }>

  prompt(): Promise<void>
}

// Module-level variable for storing the deferred prompt
let deferredPrompt: BeforeInstallPromptEvent | null = null

// Globaler Event-Handler - wird einmal beim App-Start registriert
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault()
    deferredPrompt = e as BeforeInstallPromptEvent
  })

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null
  })
}

export const usePWAInstall = (): { isInstallable: boolean; handleInstall: () => Promise<void> } => {
  const [isInstallable, setIsInstallable] = useState(() => {
    // Initial state: Prüfe ob Event schon gecached wurde
    return !!deferredPrompt
  })

  // Use ref to track current prompt for callbacks
  const promptRef = useRef(deferredPrompt)

  useEffect(() => {
    // Sync ref with module-level variable
    promptRef.current = deferredPrompt

    // Prüfe beim Mount nochmal ob Event verfügbar
    if (deferredPrompt) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing with browser beforeinstallprompt event (external system)
      setIsInstallable(true)
    }

    // Listener für neue Events (falls noch nicht gefeuert)
    const handleBeforeInstallPrompt = (e: Event): void => {
      e.preventDefault()
      deferredPrompt = e as BeforeInstallPromptEvent
      promptRef.current = deferredPrompt
      setIsInstallable(true)
    }

    const handleAppInstalled = (): void => {
      deferredPrompt = null
      promptRef.current = null
      setIsInstallable(false)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)

    return (): void => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])

  const handleInstall = useCallback(async (): Promise<void> => {
    const prompt = promptRef.current
    if (!prompt) return

    prompt.prompt()
    const { outcome } = await prompt.userChoice

    if (outcome === 'accepted') {
      deferredPrompt = null
      promptRef.current = null
      setIsInstallable(false)
    }
  }, [])

  return {
    isInstallable,
    handleInstall
  }
}
