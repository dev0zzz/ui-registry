'use client'

import * as React from 'react'
import * as AccordionPrimitive from '@radix-ui/react-accordion'
import { cva, type VariantProps } from 'class-variance-authority'
import {
  Accordion as BaseAccordion,
  AccordionItem as BaseAccordionItem,
  AccordionTrigger as BaseAccordionTrigger,
  AccordionContent as BaseAccordionContent,
} from '@/components/ui/accordion'
import { cn } from '@/lib/utils'

const accordionVariants = cva('', {
  variants: {
    variant: {
      default: '',
      bordered: 'rounded-lg border',
      separated: '[&>div]:border [&>div]:rounded-lg [&>div]:mb-2 [&>div:last-child]:mb-0',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
})

const accordionItemVariants = cva('', {
  variants: {
    variant: {
      default: '',
      bordered: 'border-b-0 px-4',
      separated: 'border-b-0',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
})

const AccordionVariantContext = React.createContext<VariantProps<typeof accordionVariants>>({
  variant: 'default',
})

export type AccordionProps = React.ComponentProps<typeof AccordionPrimitive.Root> &
  VariantProps<typeof accordionVariants>

export interface AccordionItemProps extends React.ComponentProps<typeof BaseAccordionItem> {
  ref?: React.Ref<HTMLDivElement>
}

export interface AccordionTriggerProps extends React.ComponentProps<typeof BaseAccordionTrigger> {
  ref?: React.Ref<HTMLButtonElement>
}

export interface AccordionContentProps extends React.ComponentProps<typeof BaseAccordionContent> {
  ref?: React.Ref<HTMLDivElement>
}

function Accordion({ className, variant = 'default', ...props }: AccordionProps): React.JSX.Element {
  return (
    <AccordionVariantContext.Provider value={{ variant }}>
      <BaseAccordion className={cn(accordionVariants({ variant }), className)} {...props} />
    </AccordionVariantContext.Provider>
  )
}

function AccordionItem({ className, ref, ...props }: AccordionItemProps): React.JSX.Element {
  const { variant } = React.useContext(AccordionVariantContext)
  return (
    <BaseAccordionItem
      ref={ref}
      className={cn(accordionItemVariants({ variant }), className)}
      {...props}
    />
  )
}

function AccordionTrigger({ className, ref, ...props }: AccordionTriggerProps): React.JSX.Element {
  return <BaseAccordionTrigger ref={ref} className={className} {...props} />
}

function AccordionContent({ className, ref, ...props }: AccordionContentProps): React.JSX.Element {
  return <BaseAccordionContent ref={ref} className={className} {...props} />
}

export {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
  accordionVariants,
}
