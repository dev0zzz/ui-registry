'use client'

import * as React from 'react'

import {
  Form as BaseForm,
  FormControl as BaseFormControl,
  FormDescription as BaseFormDescription,
  FormField as BaseFormField,
  FormItem as BaseFormItem,
  FormLabel as BaseFormLabel,
  FormMessage as BaseFormMessage,
  useFormField as baseUseFormField,
} from '@/components/ui/form'
import { cn } from '@/lib/utils'

export type FormProps = React.ComponentProps<typeof BaseForm>

export interface FormItemProps extends React.HTMLAttributes<HTMLDivElement> {
  ref?: React.Ref<HTMLDivElement>
}

export interface FormLabelProps extends React.ComponentPropsWithoutRef<'label'> {
  ref?: React.Ref<HTMLLabelElement>
}

export interface FormControlProps extends React.ComponentPropsWithoutRef<'div'> {
  ref?: React.Ref<HTMLDivElement>
}

export interface FormDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {
  ref?: React.Ref<HTMLParagraphElement>
}

export interface FormMessageProps extends React.HTMLAttributes<HTMLParagraphElement> {
  ref?: React.Ref<HTMLParagraphElement>
}

const useFormField = baseUseFormField
const Form = BaseForm
const FormField = BaseFormField

function FormItem({ className, ref, ...props }: FormItemProps): React.JSX.Element {
  return <BaseFormItem ref={ref} className={cn(className)} {...props} />
}
FormItem.displayName = 'FormItem'

function FormLabel({ className, ref, ...props }: FormLabelProps): React.JSX.Element {
  return <BaseFormLabel ref={ref} className={cn(className)} {...props} />
}
FormLabel.displayName = 'FormLabel'

function FormControl({ ref, ...props }: FormControlProps): React.JSX.Element {
  return <BaseFormControl ref={ref} {...props} />
}
FormControl.displayName = 'FormControl'

function FormDescription({ className, ref, ...props }: FormDescriptionProps): React.JSX.Element {
  return <BaseFormDescription ref={ref} className={cn(className)} {...props} />
}
FormDescription.displayName = 'FormDescription'

function FormMessage({ className, ref, ...props }: FormMessageProps): React.JSX.Element {
  return <BaseFormMessage ref={ref} className={cn(className)} {...props} />
}
FormMessage.displayName = 'FormMessage'

export {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  useFormField,
}
