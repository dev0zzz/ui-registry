'use client'

import * as React from 'react'

import { cva, type VariantProps } from 'class-variance-authority'

import {
  Tabs as BaseTabs,
  TabsContent as BaseTabsContent,
  TabsList as BaseTabsList,
  TabsTrigger as BaseTabsTrigger,
} from '@/components/ui/tabs'
import { cn } from '@/lib/utils'

const tabsListVariants = cva('', {
  variants: {
    variant: {
      default: 'inline-flex h-9 items-center justify-center rounded-lg bg-muted p-1 text-muted-foreground',
      pills: 'inline-flex items-center gap-1 !bg-transparent !p-0 !h-auto !rounded-none',
      underline: 'inline-flex items-center gap-4 !bg-transparent !p-0 !h-auto !rounded-none',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
})

const tabsTriggerVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap font-medium transition-colors focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'rounded-md ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow',
        pills: 'rounded-full hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring data-[state=active]:bg-primary data-[state=active]:text-primary-foreground !shadow-none',
        underline: '!rounded-none !shadow-none border-b-2 border-transparent -mb-px hover:text-foreground data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=active]:!bg-transparent',
      },
      size: {
        sm: 'px-2 py-1 text-xs gap-1',
        default: 'px-3 py-1 text-sm gap-1',
        lg: 'px-4 py-2 text-base gap-2',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

interface TabsContextValue {
  variant?: 'default' | 'pills' | 'underline' | null
  size?: 'sm' | 'default' | 'lg' | null
}

const TabsVariantContext = React.createContext<TabsContextValue>({
  variant: 'default',
  size: 'default',
})

export interface TabsProps
  extends React.ComponentProps<typeof BaseTabs>,
    VariantProps<typeof tabsListVariants>,
    VariantProps<typeof tabsTriggerVariants> {
  ref?: React.Ref<HTMLDivElement>
}

function Tabs({ variant = 'default', size = 'default', children, ref, ...props }: TabsProps): React.ReactElement {
  return (
    <TabsVariantContext.Provider value={{ variant, size }}>
      <BaseTabs ref={ref} {...props}>
        {children}
      </BaseTabs>
    </TabsVariantContext.Provider>
  )
}

export interface TabsListProps
  extends React.ComponentProps<typeof BaseTabsList>,
    VariantProps<typeof tabsListVariants> {
  ref?: React.Ref<HTMLDivElement>
}

function TabsList({ className, variant, ref, ...props }: TabsListProps): React.ReactElement {
  const context = React.useContext(TabsVariantContext)
  const effectiveVariant = variant ?? context.variant

  return (
    <BaseTabsList
      ref={ref}
      className={cn('!inline-flex !items-center', tabsListVariants({ variant: effectiveVariant }), className)}
      {...props}
    />
  )
}

export interface TabsTriggerProps
  extends React.ComponentProps<typeof BaseTabsTrigger>,
    VariantProps<typeof tabsTriggerVariants> {
  ref?: React.Ref<HTMLButtonElement>
}

function TabsTrigger({ className, variant, size, ref, ...props }: TabsTriggerProps): React.ReactElement {
  const context = React.useContext(TabsVariantContext)
  const effectiveVariant = variant ?? context.variant
  const effectiveSize = size ?? context.size

  return (
    <BaseTabsTrigger
      ref={ref}
      className={cn(tabsTriggerVariants({ variant: effectiveVariant, size: effectiveSize }), className)}
      {...props}
    />
  )
}

export interface TabsContentProps extends React.ComponentProps<typeof BaseTabsContent> {
  ref?: React.Ref<HTMLDivElement>
}

function TabsContent({ className, ref, ...props }: TabsContentProps): React.ReactElement {
  return <BaseTabsContent ref={ref} className={cn(className)} {...props} />
}

export {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  tabsListVariants,
  tabsTriggerVariants,
}
