'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Slider as BaseSlider } from '@/components/ui/slider'
import { cn } from '@/lib/utils'

const sliderVariants = cva('', {
  variants: {
    size: {
      sm: '[&_[data-slot=track]]:h-1 [&_[data-slot=thumb]]:h-3 [&_[data-slot=thumb]]:w-3',
      default: '',
      lg: '[&_[data-slot=track]]:h-2 [&_[data-slot=thumb]]:h-5 [&_[data-slot=thumb]]:w-5',
    },
  },
  defaultVariants: {
    size: 'default',
  },
})

export interface SliderProps
  extends React.ComponentProps<typeof BaseSlider>,
    VariantProps<typeof sliderVariants> {
  ref?: React.Ref<HTMLSpanElement>
  showValue?: boolean
  formatValue?: (value: number) => string
}

function Slider({
  className,
  size,
  showValue = false,
  formatValue = (v) => String(v),
  value,
  defaultValue,
  ref,
  ...props
}: SliderProps): React.JSX.Element {
  const [internalValue, setInternalValue] = React.useState(defaultValue ?? [0])
  const currentValue = value ?? internalValue

  const handleValueChange = (newValue: number[]): void => {
    if (!value) {
      setInternalValue(newValue)
    }
    props.onValueChange?.(newValue)
  }

  if (showValue) {
    return (
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Wert</span>
          <span className="font-medium">
            {currentValue.map(formatValue).join(' - ')}
          </span>
        </div>
        <BaseSlider
          ref={ref}
          value={value}
          defaultValue={defaultValue}
          onValueChange={handleValueChange}
          className={cn(sliderVariants({ size }), className)}
          {...props}
        />
      </div>
    )
  }

  return (
    <BaseSlider
      ref={ref}
      value={value}
      defaultValue={defaultValue}
      className={cn(sliderVariants({ size }), className)}
      {...props}
    />
  )
}

export { Slider, sliderVariants }
