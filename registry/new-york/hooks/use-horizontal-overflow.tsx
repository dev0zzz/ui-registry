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

    updateOverflow()

    const handleScroll = (): void => updateOverflow()
    const handleResize = (): void => updateOverflow()

    element.addEventListener('scroll', handleScroll)
    window.addEventListener('resize', handleResize)

    return () => {
      element.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleResize)
    }
  }, [className, updateOverflow])

  return overflow
}
