'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const spiralSpinnerVariants = cva('animate-spin text-spiral-brand', {
  variants: {
    size: {
      xs: 'size-3',
      sm: 'size-4',
      default: 'size-5',
      lg: 'size-6',
      xl: 'size-8',
      '2xl': 'size-10'
    }
  },
  defaultVariants: {
    size: 'default'
  }
})

export interface SpiralSpinnerProps
  extends Omit<React.SVGProps<SVGSVGElement>, 'children'>,
    VariantProps<typeof spiralSpinnerVariants> {
  ref?: React.Ref<SVGSVGElement>
  label?: string
}

/**
 * Spiral Logo Spinner - rotierendes Spiral-Logo als Loading-Indicator.
 *
 * @example
 * ```tsx
 * <SpiralSpinner size="lg" />
 * ```
 */
function SpiralSpinner({ className, size, label = 'Laden...', ref, ...props }: SpiralSpinnerProps): React.JSX.Element {
  return (
    <svg
      ref={ref}
      width='42'
      height='42'
      viewBox='0 0 42 42'
      fill='none'
      xmlns='http://www.w3.org/2000/svg'
      aria-label={label}
      role='status'
      className={cn(spiralSpinnerVariants({ size, className }))}
      {...props}
    >
      <path
        d='M14.9005 17.1686C12.8834 20.1675 14.734 24.4013 17.3972 26.1948C21.4117 28.8997 26.9242 28.1255 30.1749 23.2939C33.2494 18.7269 30.7722 12.4154 26.5619 9.57325C21.4508 6.1333 14.078 6.92713 9.70127 13.4052C5.52038 19.6187 7.54718 27.3905 13.5982 31.4772C21.1277 36.5637 30.2043 35.0446 35.5895 27.0474C41.1803 18.7563 37.4792 8.79902 30.4001 4.0164C22.665 -1.20723 10.9448 0.106025 4.43355 9.75946C-1.91122 19.1777 0.8793 30.899 9.90689 36.9949C20.4913 44.1394 33.7683 41.5423 41.0041 30.8108L38.3604 28.8409C32.0548 38.2102 20.8927 40.4054 11.7574 34.241C4.21814 29.1545 1.80947 19.4031 7.0772 11.5921C12.5016 3.51658 22.0579 2.46793 28.481 6.79973C34.1208 10.6121 37.2736 18.6583 32.9458 25.0874C28.6279 31.4968 21.539 32.8199 15.4586 28.7233C10.9056 25.646 9.25087 19.8343 12.3547 15.2379C15.6544 10.3377 20.8634 9.79866 24.6624 12.3664C27.5019 14.2873 29.5091 18.4231 27.2179 21.8336C24.3099 26.1458 18.4939 24.4601 17.7693 20.5105C17.2797 17.786 20.7557 16.6296 21.2159 19.1875C21.6858 21.814 25.3674 20.981 24.8778 18.3055C24.0358 13.758 18.161 12.3272 14.9005 17.1686Z'
        fill='currentColor'
      />
    </svg>
  )
}

export { SpiralSpinner, spiralSpinnerVariants }
