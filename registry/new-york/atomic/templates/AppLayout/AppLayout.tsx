import type { ReactNode, Ref } from 'react'
import { cn } from '@/lib/utils'
import {
  SidebarProvider,
  SidebarInset,
} from '@/components/ui/sidebar'

export interface AppLayoutProps {
  ref?: Ref<HTMLDivElement>
  /** Sidebar content as a slot (e.g., <AppSidebar />) */
  sidebar: ReactNode
  /** Default sidebar open state */
  defaultOpen?: boolean
  /** Controlled sidebar open state */
  open?: boolean
  /** Callback when sidebar open state changes */
  onOpenChange?: (open: boolean) => void
  /** Additional class name for the layout wrapper */
  className?: string
  /** Additional class name for the inset content area */
  insetClassName?: string
  /** Main content */
  children: ReactNode
}

/**
 * AppLayout - Root application layout with sidebar
 *
 * A template that provides the standard app layout with a sidebar and content area.
 * The sidebar is provided as a slot, allowing consumers to use any sidebar implementation.
 *
 * @example
 * ```tsx
 * <AppLayout
 *   sidebar={<MySidebar navigation={nav} user={user} />}
 *   defaultOpen={true}
 * >
 *   <PageShell breadcrumbs={breadcrumbs}>
 *     {content}
 *   </PageShell>
 * </AppLayout>
 * ```
 */
function AppLayout({
  ref,
  className,
  sidebar,
  defaultOpen = true,
  open,
  onOpenChange,
  insetClassName,
  children,
}: AppLayoutProps): ReactNode {
  return (
    <SidebarProvider
      defaultOpen={defaultOpen}
      open={open}
      onOpenChange={onOpenChange}
      className="h-screen overflow-hidden"
    >
      {sidebar}
      <SidebarInset
        ref={ref}
        className={cn('flex flex-1 flex-col min-h-0 overflow-hidden', insetClassName, className)}
      >
        {children}
      </SidebarInset>
    </SidebarProvider>
  )
}

AppLayout.displayName = 'AppLayout'

export { AppLayout }
