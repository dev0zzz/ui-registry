import type { StatusColor } from '@/types/status.types'

interface RoaColorsHook {
  getRoaColor: (margin: number) => StatusColor
  getRoaChipProps: (margin: number) => { color: StatusColor; className: string }
}

export const useRoaColors = (): RoaColorsHook => {
  const getRoaColor = (margin: number): StatusColor => {
    const roundedMargin = Number(margin.toFixed(1))

    if (roundedMargin > 60) return 'secondary'
    if (roundedMargin >= 40) return 'success'
    if (roundedMargin >= 15) return 'warning'
    return 'danger'
  }

  const getRoaChipProps = (margin: number): { color: StatusColor; className: string } => {
    const roundedMargin = Number(margin.toFixed(1))

    if (roundedMargin > 60) return { color: 'secondary', className: '' }
    if (roundedMargin >= 40) return { color: 'success', className: '' }
    if (roundedMargin >= 15) return { color: 'warning', className: '' }
    return { color: 'danger', className: '' }
  }

  return { getRoaColor, getRoaChipProps }
}
