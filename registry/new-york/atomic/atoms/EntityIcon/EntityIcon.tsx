'use client'

import * as React from 'react'

import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'
import {
  entityIcons,
  type SearchEntityType,
} from '@/types/entities'

// ============================================
// Variants
// ============================================

const entityIconVariants = cva('shrink-0', {
  variants: {
    size: {
      xs: 'h-3 w-3',
      sm: 'h-4 w-4',
      default: 'h-4 w-4',
      lg: 'h-5 w-5',
      xl: 'h-6 w-6',
    },
  },
  defaultVariants: {
    size: 'default',
  },
})

// ============================================
// Types
// ============================================

export interface EntityIconProps
  extends Omit<React.SVGAttributes<SVGSVGElement>, 'children'>,
    VariantProps<typeof entityIconVariants> {
  ref?: React.Ref<SVGSVGElement>
  entityType: SearchEntityType
}

// ============================================
// Component
// ============================================

function EntityIcon({
  ref,
  className,
  entityType,
  size,
  ...props
}: EntityIconProps): React.JSX.Element {
  const Icon = entityIcons[entityType]
  return (
    <Icon
      ref={ref}
      className={cn(entityIconVariants({ size, className }))}
      {...props}
    />
  )
}

EntityIcon.displayName = 'EntityIcon'

// ============================================
// Exports
// ============================================

export { EntityIcon, entityIconVariants }

// Re-exports from @/types/entities for backwards compatibility
export {
  entityIcons,
  entityLabels,
  entityPluralLabels,
  entityColors,
  entityColorClasses,
  entityColorClassesFilled,
  allEntityTypes,
  getEntityIcon,
  getEntityLabel,
  getEntityPluralLabel,
  getEntityColorClasses,
  type SearchEntityType,
  type EntityColor,
  type EntityColorClasses,
} from '@/types/entities'
