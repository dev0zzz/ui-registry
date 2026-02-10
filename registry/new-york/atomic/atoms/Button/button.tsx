'use client'

import * as React from 'react'
import { Loader2 } from 'lucide-react'
import {
  Button as BaseButton,
  buttonVariants,
  type ButtonProps as BaseButtonProps,
} from '@/components/ui/button'

export interface ButtonProps extends BaseButtonProps {
  ref?: React.Ref<HTMLButtonElement>
  isLoading?: boolean
  asChild?: boolean
}

function Button({ className, children, isLoading, disabled, asChild, ref, ...props }: ButtonProps): React.JSX.Element {
  if (asChild) {
    return (
      <BaseButton
        className={className}
        disabled={disabled || isLoading}
        ref={ref}
        asChild
        {...props}
      >
        {children}
      </BaseButton>
    )
  }

  return (
    <BaseButton
      className={className}
      disabled={disabled || isLoading}
      ref={ref}
      {...props}
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </BaseButton>
  )
}

export { Button, buttonVariants }
