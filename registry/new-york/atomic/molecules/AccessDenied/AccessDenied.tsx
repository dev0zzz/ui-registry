'use client'

import type { JSX } from 'react'

import { useRouter } from 'next/navigation'
import { Lock } from 'lucide-react'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'
import { Button } from '@/components/atomic/atoms/Button'

const accessDeniedVariants = cva(
  'flex flex-col items-center justify-center text-center',
  {
    variants: {
      size: {
        default: 'gap-4 p-8',
        compact: 'gap-3 p-4',
        fullscreen: 'gap-6 p-8 min-h-[400px]',
      },
    },
    defaultVariants: {
      size: 'default',
    },
  }
)

export interface AccessDeniedProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof accessDeniedVariants> {
  ref?: React.Ref<HTMLDivElement>
  /** Custom title */
  title?: string
  /** Custom description */
  description?: string
  /** Show back button */
  showBackButton?: boolean
  /** Custom back button text */
  backButtonText?: string
  /** Custom action instead of back button */
  action?: React.ReactNode
}

function AccessDenied({
  ref,
  className,
  size,
  title = 'Zugriff verweigert',
  description = 'Sie haben keine Berechtigung für diesen Inhalt.',
  showBackButton = true,
  backButtonText = 'Zurück',
  action,
  ...props
}: AccessDeniedProps): JSX.Element {
  const router = useRouter()

  function renderAction(): React.ReactNode {
    if (action) return action
    if (!showBackButton) return null
    return (
      <Button variant="outline" onClick={() => router.back()} className="mt-2">
        {backButtonText}
      </Button>
    )
  }

  return (
    <div ref={ref} className={cn(accessDeniedVariants({ size, className }))} {...props}>
      <div className="relative">
        <Lock className="size-16 text-destructive/20 animate-pulse" />
      </div>

      <div className="space-y-2">
        <h1 className="heading-1 text-foreground">{title}</h1>
        <p className="text-sm text-muted-foreground max-w-md">{description}</p>
      </div>

      {renderAction()}
    </div>
  )
}

AccessDenied.displayName = 'AccessDenied'

export { AccessDenied, accessDeniedVariants }
