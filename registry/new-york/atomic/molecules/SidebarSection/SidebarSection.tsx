'use client'

import type { ReactNode, Ref, HTMLAttributes } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'
import { ScrollArea } from '@/components/atomic/atoms/ScrollArea'
import { Separator } from '@/components/atomic/atoms/Separator'

const sidebarSectionVariants = cva('flex flex-col', {
  variants: {
    padding: {
      none: '',
      sm: 'px-2 py-1',
      default: 'px-3 py-2',
      lg: 'px-4 py-3'
    },
    gap: {
      none: '',
      sm: 'gap-1',
      default: 'gap-2',
      lg: 'gap-3'
    }
  },
  defaultVariants: {
    padding: 'default',
    gap: 'default'
  }
})

export interface SidebarSectionProps
  extends HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof sidebarSectionVariants> {
  ref?: Ref<HTMLDivElement>
  scrollable?: boolean
  showSeparator?: boolean
  maxHeight?: string | number
}

function SidebarSection({
  ref,
  className,
  children,
  padding,
  gap,
  scrollable = false,
  showSeparator = false,
  maxHeight,
  ...props
}: SidebarSectionProps): ReactNode {
  const sectionClasses = cn(sidebarSectionVariants({ padding, gap }), className)
  const maxHeightStyle = maxHeight
    ? { maxHeight: typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight }
    : undefined

  const sectionContent = (
    <div ref={ref} className={sectionClasses} {...props}>
      {children}
    </div>
  )

  return (
    <>
      {showSeparator && <Separator />}
      {scrollable ? (
        <ScrollArea className={cn('flex-1 min-h-0', className)} style={maxHeightStyle}>
          {sectionContent}
        </ScrollArea>
      ) : (
        sectionContent
      )}
    </>
  )
}

SidebarSection.displayName = 'SidebarSection'

export { SidebarSection, sidebarSectionVariants }
