import { useCallback, useEffect, useState } from 'react'

interface OverflowState {
  left: boolean
  right: boolean
}

export const useHorizontalOverflow = (className: string): OverflowState => {
  const [overflow, setOverflow] = useState<OverflowState>({ left: false, right: false })

  const updateOverflow = useCallback((): void => {
    const element = document.querySelector(`.${className}`) as HTMLElement | null
    if (!element) return

    const { scrollLeft, scrollWidth, clientWidth } = element

    setOverflow({
      left: scrollLeft > 0,
      right: scrollLeft + clientWidth < scrollWidth
    })
  }, [className])

  useEffect(() => {
    const element = document.querySelector(`.${className}`) as HTMLElement | null
    if (!element) return

    // Initial check — reads DOM scroll dimensions and sets overflow state
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading DOM scroll measurements on mount (external system sync)
    updateOverflow()

    // Add scroll and resize listeners
    const handleScroll = (): void => updateOverflow()
    const handleResize = (): void => updateOverflow()

    element.addEventListener('scroll', handleScroll)
    window.addEventListener('resize', handleResize)

    return () => {
      // Cleanup listeners
      element.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleResize)
    }
  }, [className, updateOverflow])

  return overflow
}
