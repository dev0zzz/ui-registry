import { useEffect, useRef, RefObject } from 'react'

/**
 * useFocusTrap - Traps focus within a container element
 *
 * Essential for modal dialogs and overlays to ensure keyboard users
 * cannot accidentally navigate outside the modal.
 *
 * @param isActive - Whether the focus trap is currently active
 * @param options - Configuration options
 * @returns RefObject to attach to the container element
 *
 * @example
 * ```tsx
 * const MyModal = ({ isOpen }) => {
 *   const containerRef = useFocusTrap(isOpen)
 *   return <div ref={containerRef}>...</div>
 * }
 * ```
 */
interface FocusTrapOptions {
  /** Whether to return focus to the previously focused element on deactivation */
  restoreFocus?: boolean
  /** Initial element to focus when trap activates (selector or element) */
  initialFocus?: string | HTMLElement | null
  /** Whether to automatically focus the first focusable element */
  autoFocus?: boolean
}

const FOCUSABLE_SELECTORS = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
  '[contenteditable="true"]'
].join(', ')

export function useFocusTrap<T extends HTMLElement = HTMLDivElement>(
  isActive: boolean,
  options: FocusTrapOptions = {}
): RefObject<T | null> {
  const { restoreFocus = true, initialFocus = null, autoFocus = true } = options
  const containerRef = useRef<T | null>(null)
  const previouslyFocusedRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!isActive || !containerRef.current) return

    const container = containerRef.current

    // Store the currently focused element
    if (restoreFocus) {
      previouslyFocusedRef.current = document.activeElement as HTMLElement
    }

    // Get all focusable elements
    const getFocusableElements = (): HTMLElement[] => {
      if (!container) return []
      return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTORS)).filter(
        (el) => el.offsetParent !== null
      ) // Filter out hidden elements
    }

    // Focus initial element
    if (autoFocus) {
      const focusableElements = getFocusableElements()
      if (initialFocus) {
        const initialElement =
          typeof initialFocus === 'string' ? container.querySelector<HTMLElement>(initialFocus) : initialFocus
        initialElement?.focus()
      } else if (focusableElements.length > 0) {
        focusableElements[0].focus()
      }
    }

    // Handle Tab key navigation
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== 'Tab') return

      const focusableElements = getFocusableElements()
      if (focusableElements.length === 0) return

      const firstElement = focusableElements[0]
      const lastElement = focusableElements[focusableElements.length - 1]

      if (event.shiftKey) {
        // Shift + Tab
        if (document.activeElement === firstElement) {
          event.preventDefault()
          lastElement.focus()
        }
      } else {
        // Tab
        if (document.activeElement === lastElement) {
          event.preventDefault()
          firstElement.focus()
        }
      }
    }

    container.addEventListener('keydown', handleKeyDown)

    return () => {
      container.removeEventListener('keydown', handleKeyDown)

      // Restore focus to previously focused element
      if (restoreFocus && previouslyFocusedRef.current) {
        previouslyFocusedRef.current.focus()
      }
    }
  }, [isActive, initialFocus, restoreFocus, autoFocus])

  return containerRef
}
