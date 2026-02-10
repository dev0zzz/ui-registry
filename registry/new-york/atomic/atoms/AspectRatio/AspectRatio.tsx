'use client'

import * as React from 'react'
import { AspectRatio as BaseAspectRatio } from '@/components/ui/aspect-ratio'

const RATIO_PRESETS = {
  '1:1': 1 / 1,
  '4:3': 4 / 3,
  '3:2': 3 / 2,
  '16:9': 16 / 9,
  '21:9': 21 / 9,
  '2:3': 2 / 3,
  '3:4': 3 / 4,
  '9:16': 9 / 16,
} as const

type RatioPreset = keyof typeof RATIO_PRESETS

interface AspectRatioProps extends React.ComponentProps<typeof BaseAspectRatio> {
  preset?: RatioPreset
  ratio?: number
  ref?: React.Ref<HTMLDivElement>
}

function AspectRatio({ preset, ratio, className, ref, ...props }: AspectRatioProps): React.JSX.Element {
  const computedRatio = ratio ?? (preset ? RATIO_PRESETS[preset] : 16 / 9)

  return (
    <BaseAspectRatio
      ref={ref}
      ratio={computedRatio}
      className={className}
      {...props}
    />
  )
}

export {
  AspectRatio,
  RATIO_PRESETS,
  type AspectRatioProps,
  type RatioPreset,
}
