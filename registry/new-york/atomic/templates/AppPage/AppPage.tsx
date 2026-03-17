import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { RestrictedContent } from '@/components/atomic/templates/RestrictedContent'

export interface AppPageProps {
  children: ReactNode
  className?: string
  requiresPermission?: boolean
}

function AppPage({ children, className, requiresPermission = true }: AppPageProps): ReactNode {
  return (
    <div className={cn('bg-content2 h-full flex flex-col', className)}>
      {requiresPermission ? <RestrictedContent>{children}</RestrictedContent> : children}
    </div>
  )
}

export { AppPage }
