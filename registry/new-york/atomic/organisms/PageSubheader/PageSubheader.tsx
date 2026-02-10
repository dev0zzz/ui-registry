'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'
import { IconTabs, type IconTabItem } from '@/components/atomic/molecules/IconTabs'

const pageSubheaderVariants = cva(
  'flex items-center gap-2 px-4 bg-background',
  {
    variants: {
      size: {
        default: 'h-10', // 40px
        compact: 'h-8', // 32px
      },
    },
    defaultVariants: {
      size: 'default',
    },
  }
)

export interface PageSubheaderProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof pageSubheaderVariants> {
  ref?: React.Ref<HTMLElement>
  /** Tab items (uses IconTabs) */
  tabs?: IconTabItem[]
  /** Currently active tab ID */
  activeTab?: string
  /** Default tab ID (uncontrolled) */
  defaultTab?: string
  /** Callback when tab changes */
  onTabChange?: (tabId: string) => void
  /** Show entity colors on tabs */
  showEntityColors?: boolean
  /** Icon-only mode for tabs */
  iconOnlyTabs?: boolean
  /** Size of the tabs */
  tabSize?: 'sm' | 'default' | 'lg'
  /** Optional toolbar content (between tabs and actions) */
  toolbar?: React.ReactNode
  /** Action buttons (right side) */
  actions?: React.ReactNode
  /** Hide tabs section */
  hideTabs?: boolean
}

function PageSubheader({
  ref,
  className,
  size,
  tabs,
  activeTab,
  defaultTab,
  onTabChange,
  showEntityColors = true,
  iconOnlyTabs = false,
  tabSize = 'sm',
  toolbar,
  actions,
  hideTabs = false,
  ...props
}: PageSubheaderProps): React.JSX.Element {
  return (
    <header
      ref={ref}
      className={cn(pageSubheaderVariants({ size, className }))}
      {...props}
    >
      {!hideTabs && tabs && tabs.length > 0 && (
        <div className="flex-none">
          <IconTabs
            tabs={tabs}
            value={activeTab}
            defaultValue={defaultTab}
            onValueChange={onTabChange}
            showEntityColors={showEntityColors}
            iconOnly={iconOnlyTabs}
            size={tabSize}
          />
        </div>
      )}

      <div className="flex-1" />

      {toolbar && (
        <div className="flex-none flex items-center gap-2">
          {toolbar}
        </div>
      )}

      {actions && (
        <div className="flex-none flex items-center gap-2">
          {actions}
        </div>
      )}
    </header>
  )
}

export { PageSubheader, pageSubheaderVariants }
